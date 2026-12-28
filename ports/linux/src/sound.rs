// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! What the computer plays, taken from the monitor of the speakers. PipeWire answers to the same interface.
use libpulse_binding as pulse;
use libpulse_simple_binding::Simple;
use lyrics_shared::{clock_now, log, Sink};
use pulse::callbacks::ListResult;
use pulse::context::{Context, FlagSet, State};
use pulse::mainloop::standard::{IterateResult, Mainloop};
use pulse::operation::State as Op;
use pulse::sample::{Format, Spec};
use pulse::stream::Direction;
use std::cell::RefCell;
use std::rc::Rc;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering::Relaxed};
use std::sync::{Arc, Mutex};
use std::time::Duration;

const RATE: u32 = 48000;

/// Where the sound goes right now, and how long it takes to get there.
#[derive(Default)]
pub struct Speakers {
    monitor: Mutex<String>,
    latency: AtomicU64,
}

impl Speakers {
    pub fn latency(&self) -> f64 {
        f64::from_bits(self.latency.load(Relaxed))
    }
}

fn wait<T: ?Sized>(m: &mut Mainloop, op: &pulse::operation::Operation<T>) -> Option<()> {
    while op.get_state() == Op::Running {
        match m.iterate(true) {
            IterateResult::Success(_) => {}
            _ => return None,
        }
    }
    Some(())
}

/// Asks the sound server where the sound goes. Runs as long as somebody listens.
fn watch(s: &Speakers, go: &AtomicBool) -> Option<()> {
    let mut m = Mainloop::new()?;
    let mut c = Context::new(&m, "Lyrics")?;
    c.connect(None, FlagSet::NOAUTOSPAWN, None).ok()?;
    loop {
        match m.iterate(true) {
            IterateResult::Success(_) => {}
            _ => return None,
        }
        match c.get_state() {
            State::Ready => break,
            State::Failed | State::Terminated => return None,
            _ => {}
        }
    }
    let mut n = 0;
    while go.load(Relaxed) {
        if n % 8 == 0 {
            let name = Rc::new(RefCell::new(String::new()));
            let to = name.clone();
            let op = c.introspect().get_server_info(move |i| *to.borrow_mut() = i.default_sink_name.as_deref().unwrap_or("").to_string());
            wait(&mut m, &op)?;
            let sink = name.borrow().clone();
            let got = Rc::new(RefCell::new((String::new(), 0u64)));
            let to = got.clone();
            let op = c.introspect().get_sink_info_by_name(&sink, move |l| {
                if let ListResult::Item(i) = l {
                    *to.borrow_mut() = (
                        i.monitor_source_name.as_deref().unwrap_or("").to_string(),
                        i.latency.0.max(if i.configured_latency.0 < 2_000_000 { i.configured_latency.0 } else { 0 }),
                    );
                }
            });
            wait(&mut m, &op)?;
            let (monitor, us) = got.borrow().clone();
            if !monitor.is_empty() {
                *s.monitor.lock().unwrap() = monitor;
            }
            s.latency.store((us as f64 / 1e6).clamp(0.0, 0.6).to_bits(), Relaxed);
        }
        n += 1;
        std::thread::sleep(Duration::from_millis(250));
        while let IterateResult::Success(k) = m.iterate(false) {
            if k == 0 {
                break;
            }
        }
    }
    c.disconnect();
    Some(())
}

pub fn hear(s: &Arc<Speakers>, sink: Sink, go: &dyn Fn() -> bool) -> Result<(), String> {
    let on = Arc::new(AtomicBool::new(true));
    let (s2, on2) = (s.clone(), on.clone());
    let watcher = std::thread::spawn(move || {
        while on2.load(Relaxed) {
            watch(&s2, &on2);
            std::thread::sleep(Duration::from_millis(500));
        }
    });
    let r = record(s, sink, go);
    on.store(false, Relaxed);
    let _ = watcher.join();
    r
}

fn record(s: &Speakers, sink: Sink, go: &dyn Fn() -> bool) -> Result<(), String> {
    let spec = Spec { format: Format::F32le, channels: 2, rate: RATE };
    const FRAMES: usize = 512;
    let attr = pulse::def::BufferAttr { maxlength: u32::MAX, tlength: u32::MAX, prebuf: u32::MAX, minreq: u32::MAX, fragsize: (FRAMES * 8) as u32 };
    let mut bytes = vec![0u8; FRAMES * 8];
    let mut x = vec![0f32; FRAMES * 2];
    while go() {
        // the first time the name may not be known yet, and then the server picks the right one
        let from = s.monitor.lock().unwrap().clone();
        let device = if from.is_empty() { "@DEFAULT_MONITOR@".to_string() } else { from.clone() };
        let r = Simple::new(None, "Lyrics", Direction::Record, Some(&device), "The beat of the show", &spec, None, Some(&attr))
            .map_err(|e| format!("The sound of this computer cannot be heard: {}", e.to_string().unwrap_or_default()))?;
        log(&format!("hears {device}"));
        let mut end = 0.0;
        while go() {
            r.read(&mut bytes).map_err(|e| format!("The sound stopped: {}", e.to_string().unwrap_or_default()))?;
            for (v, b) in x.iter_mut().zip(bytes.chunks_exact(4)) {
                *v = f32::from_le_bytes([b[0], b[1], b[2], b[3]]);
            }
            // what is still waiting in the buffer came later than what was just read
            let late = r.get_latency().map(|l| l.0 as f64 / 1e6).unwrap_or(0.0).clamp(0.0, 1.0);
            let seen = clock_now() - late;
            // one clock tick after the other; only a real gap moves the time
            let step = end + FRAMES as f64 / RATE as f64;
            end = if (seen - step).abs() > 0.05 { seen } else { step + (seen - step) * 0.02 };
            sink(&x, RATE as f64, end);
            let now = s.monitor.lock().unwrap();
            if !now.is_empty() && *now != device && (!from.is_empty() || device != "@DEFAULT_MONITOR@") {
                break; // somebody switched to other speakers
            }
        }
    }
    Ok(())
}
