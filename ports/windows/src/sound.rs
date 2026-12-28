// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! What the computer plays, taken straight from the speakers (WASAPI loopback). No microphone and no extra driver.
use lyrics_shared::{clock_now, log, Sink};
use std::sync::atomic::{AtomicU64, Ordering::Relaxed};
use std::time::Duration;
use windows::core::GUID;
use windows::Win32::Media::Audio::{
    eCapture, eConsole, eRender, IAudioCaptureClient, IAudioClient, IMMDevice, IMMDeviceEnumerator, MMDeviceEnumerator, AUDCLNT_BUFFERFLAGS_SILENT,
    AUDCLNT_SHAREMODE_SHARED, AUDCLNT_STREAMFLAGS_LOOPBACK, WAVEFORMATEX, WAVEFORMATEXTENSIBLE,
};
use windows::Win32::Media::Multimedia::{KSDATAFORMAT_SUBTYPE_IEEE_FLOAT, WAVE_FORMAT_IEEE_FLOAT};
use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CoTaskMemFree, CLSCTX_ALL, COINIT_MULTITHREADED};
use windows::Win32::System::Performance::{QueryPerformanceCounter, QueryPerformanceFrequency};

const EXTENSIBLE: u16 = 0xfffe;

#[derive(Default)]
pub struct Speakers {
    latency: AtomicU64,
}

impl Speakers {
    pub fn latency(&self) -> f64 {
        f64::from_bits(self.latency.load(Relaxed))
    }
}

/// Usually the speakers. LYRICS_SOUND=input takes the default input instead: for a line in, a virtual cable, or a player that
/// keeps the speakers to itself.
fn input() -> bool {
    std::env::var("LYRICS_SOUND").is_ok_and(|v| v == "input")
}

fn speakers(e: &IMMDeviceEnumerator) -> Option<(IMMDevice, String)> {
    // SAFETY: plain calls; the name belongs to us and is given back
    unsafe {
        let d = e.GetDefaultAudioEndpoint(if input() { eCapture } else { eRender }, eConsole).ok()?;
        let id = d.GetId().ok()?;
        let s = id.to_string().unwrap_or_default();
        CoTaskMemFree(Some(id.0 as *const _));
        Some((d, s))
    }
}

/// The time of the clock of the sound card, in tenths of a microsecond.
fn ticks() -> f64 {
    let (mut n, mut f) = (0i64, 1i64);
    // SAFETY: both only write one number
    unsafe {
        let _ = QueryPerformanceCounter(&mut n);
        let _ = QueryPerformanceFrequency(&mut f);
    }
    n as f64 * 1e7 / f as f64
}

pub fn hear(s: &Speakers, sink: Sink, go: &dyn Fn() -> bool) -> Result<(), String> {
    // SAFETY: this thread belongs to us
    unsafe {
        let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
    }
    let mut failed = 0;
    while go() {
        match listen(s, sink, go) {
            Ok(()) => failed = 0, // other speakers: go on with those
            Err(e) => {
                log(&format!("sound: {e}"));
                failed += 1;
                if failed > 3 {
                    return Err(format!(
                        "The sound of this computer cannot be heard ({})",
                        if e.message().is_empty() { e.code().to_string() } else { e.message() }
                    ));
                }
                std::thread::sleep(Duration::from_millis(400));
            }
        }
    }
    Ok(())
}

fn listen(s: &Speakers, sink: Sink, go: &dyn Fn() -> bool) -> windows::core::Result<()> {
    // SAFETY: every pointer comes from the call right before and is only used until it is given back
    unsafe {
        let e: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)?;
        let Some((device, id)) = speakers(&e) else {
            std::thread::sleep(Duration::from_millis(800)); // no speakers at all, maybe later
            return Ok(());
        };
        let client: IAudioClient = device.Activate(CLSCTX_ALL, None)?;
        let form = client.GetMixFormat()?;
        let f: WAVEFORMATEX = std::ptr::read_unaligned(form);
        let sub: GUID =
            if f.wFormatTag == EXTENSIBLE { std::ptr::read_unaligned(form as *const WAVEFORMATEXTENSIBLE).SubFormat } else { GUID::zeroed() };
        let float = f.wFormatTag as u32 == WAVE_FORMAT_IEEE_FLOAT || sub == KSDATAFORMAT_SUBTYPE_IEEE_FLOAT;
        let r = client.Initialize(AUDCLNT_SHAREMODE_SHARED, if input() { 0 } else { AUDCLNT_STREAMFLAGS_LOOPBACK }, 2_000_000, 0, form, None);
        CoTaskMemFree(Some(form as *const _));
        r?;
        let (rate, ch, bits) = (f.nSamplesPerSec as f64, f.nChannels as usize, f.wBitsPerSample as usize);
        let capture: IAudioCaptureClient = client.GetService()?;
        let mut period = 0i64;
        let _ = client.GetDevicePeriod(Some(&mut period), None);
        let late = client.GetStreamLatency().unwrap_or(0) + period;
        s.latency.store((late as f64 / 1e7).clamp(0.0, 0.6).to_bits(), Relaxed);
        client.Start()?;
        log(&format!("hears {id}: {rate} Hz, {ch} channels, {bits} bits"));

        let block = (rate / 100.0) as usize;
        let mut x: Vec<f32> = vec![];
        let (mut end, mut checked, mut heard) = (clock_now(), clock_now(), clock_now());
        while go() {
            std::thread::sleep(Duration::from_millis(7));
            while capture.GetNextPacketSize()? > 0 {
                let (mut data, mut n, mut flags, mut at) = (std::ptr::null_mut::<u8>(), 0u32, 0u32, 0u64);
                capture.GetBuffer(&mut data, &mut n, &mut flags, None, Some(&mut at))?;
                x.clear();
                let quiet = flags & AUDCLNT_BUFFERFLAGS_SILENT.0 as u32 != 0;
                if quiet || data.is_null() {
                    x.resize(n as usize * 2, 0.0);
                } else {
                    let step = f.nBlockAlign as usize;
                    let one = |p: *const u8| -> f32 {
                        match (float, bits) {
                            (true, 32) => std::ptr::read_unaligned(p as *const f32),
                            (true, 64) => std::ptr::read_unaligned(p as *const f64) as f32,
                            (_, 16) => std::ptr::read_unaligned(p as *const i16) as f32 / 32768.0,
                            (_, 24) => (i32::from_le_bytes([0, *p, *p.add(1), *p.add(2)]) >> 8) as f32 / 8_388_608.0,
                            (_, 32) => std::ptr::read_unaligned(p as *const i32) as f32 / 2_147_483_648.0,
                            _ => 0.0,
                        }
                    };
                    for i in 0..n as usize {
                        let p = data.add(i * step);
                        let l = one(p);
                        x.push(l);
                        x.push(if ch > 1 { one(p.add(bits / 8)) } else { l });
                    }
                }
                capture.ReleaseBuffer(n)?;
                let now = clock_now();
                let len = n as f64 / rate;
                // `at` is when the first sample was handed over. A driver that does not know says nonsense
                let age = (ticks() - at as f64) / 1e7;
                let seen = if at > 0 && (-0.05..0.5).contains(&age) { now - age + len } else { now };
                let next = end + len;
                end = if (seen - next).abs() > 0.05 { seen } else { next + (seen - next) * 0.02 };
                heard = now;
                sink(&x, rate, end);
            }
            let now = clock_now();
            // when nobody plays anything Windows says nothing at all, but the show has to know that it is quiet
            if now - heard > 0.08 {
                x.clear();
                x.resize(block * 2, 0.0);
                while end < now - 0.03 {
                    end = if now - end > 0.3 { now - 0.03 } else { end + 0.01 };
                    sink(&x, rate, end);
                }
            }
            if now - checked > 1.0 {
                checked = now;
                if speakers(&e).map(|d| d.1) != Some(id.clone()) {
                    break;
                }
            }
        }
        client.Stop()
    }
}
