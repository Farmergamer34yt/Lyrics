// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The thread that hears what the computer plays, as long as somebody wants it to.
use crate::beat::{Beat, SILENT};
use crate::{clock, heard::Heard, Platform};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering::Relaxed};
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[derive(Default)]
pub struct Ears {
    pub heard: Heard,
    wanted: AtomicBool,
    bpm: AtomicU64,
    trouble: Mutex<String>,
}

/// One block of stereo sound (left, right, left, right ...), its rate, and when its last sample was heard.
pub type Sink<'a> = &'a mut dyn FnMut(&[f32], f64, f64);

impl Ears {
    pub fn want(&self, on: bool) {
        self.wanted.store(on, Relaxed);
    }
    pub fn bpm(&self) -> f64 {
        f64::from_bits(self.bpm.load(Relaxed))
    }
    pub fn trouble(&self) -> String {
        self.trouble.lock().unwrap().clone()
    }

    /// `news` gets what the page should know about the beat, `changed` is called when listening begins to work or stops to.
    pub fn start(self: &Arc<Self>, platform: Arc<dyn Platform>, news: impl Fn(&str) + Send + 'static, changed: impl Fn() + Send + 'static) {
        let me = self.clone();
        let _ = std::thread::Builder::new().name("ears".into()).spawn(move || loop {
            if !me.wanted.load(Relaxed) {
                std::thread::sleep(Duration::from_millis(120));
                continue;
            }
            let mut beat = Beat::default();
            let (mut mono, mut both) = (vec![], vec![]);
            let r = platform.hear(
                &mut |x, rate, end| {
                    if !me.heard.live() {
                        me.heard.set_live(true);
                        let had = !std::mem::take(&mut *me.trouble.lock().unwrap()).is_empty();
                        had.then(&changed);
                    }
                    mono.clear();
                    both.clear();
                    mono.extend(x.chunks_exact(2).map(|c| (c[0] + c[1]) * 0.5));
                    both.extend(x.iter().map(|v| (v.clamp(-1.0, 1.0) * 32767.0) as i16));
                    me.heard.add(&both, rate, end - mono.len() as f64 / rate);
                    beat.feed(&mono, rate, end, &mut |s| news(s));
                    me.bpm.store(beat.bpm().to_bits(), Relaxed);
                },
                &|| me.wanted.load(Relaxed),
            );
            me.heard.set_live(false);
            me.bpm.store(0, Relaxed);
            news(SILENT);
            if let Err(e) = r {
                log(&format!("ears: {e}"));
                *me.trouble.lock().unwrap() = e;
                changed();
                std::thread::sleep(Duration::from_secs(3));
            }
        });
    }

    /// What the page asks as "clock".
    pub fn clock(&self, latency: f64) -> serde_json::Value {
        serde_json::json!({ "t": clock::now(), "lat": latency, "on": self.heard.live(), "from": self.heard.from() })
    }
}

pub fn log(s: &str) {
    if std::env::var_os("LYRICS_LOG").is_some() {
        eprintln!("[{:9.3}] {s}", clock::now());
    }
}
