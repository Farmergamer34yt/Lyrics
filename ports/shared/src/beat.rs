// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Finds the beat, the bass, the loudness, the spectrum and the drops in what is playing. The Mac port and the page do it
//! the same way, so the show feels the same everywhere.
use realfft::{num_complex::Complex, RealFftPlanner, RealToComplex};
use std::fmt::Write;
use std::sync::Arc;

const N: usize = 2048;
const HOP: usize = 512;
const BANDS: usize = 28;

pub struct Beat {
    fft: Arc<dyn RealToComplex<f32>>,
    window: Vec<f32>,
    x: Vec<f32>,
    out: Vec<Complex<f32>>,
    scratch: Vec<Complex<f32>>,
    mag: Vec<f32>,
    buf: Vec<f32>,
    before: Vec<f32>,
    env: Vec<f32>,
    hist: Vec<f32>,
    frame: usize,
    rate: f64,
    bpm: f64,
    pending: f64,
    votes: u32,
    last_beat: f64,
    last_onset: f64,
    top: [f32; BANDS],
    spec: [f32; BANDS],
    raw: [f32; BANDS],
    bass_top: f32,
    bass: f32,
    fast: f32,
    slow: f32,
    drops: u32,
    last_drop: f64,
}

/// What the page gets when nothing is listened to.
pub const SILENT: &str = r#"{"on":false,"bpm":0,"bass":0,"level":0,"beatAge":-1,"drop":0,"spec":[]}"#;

impl Default for Beat {
    fn default() -> Self {
        let fft = RealFftPlanner::<f32>::new().plan_fft_forward(N);
        Beat {
            window: (0..N).map(|i| 0.5 - 0.5 * (std::f32::consts::TAU * i as f32 / N as f32).cos()).collect(),
            x: fft.make_input_vec(),
            out: fft.make_output_vec(),
            scratch: fft.make_scratch_vec(),
            fft,
            mag: vec![0.0; N / 2],
            buf: Vec::with_capacity(N * 8),
            before: vec![0.0; N / 2],
            env: vec![],
            hist: vec![],
            frame: 0,
            rate: 48000.0,
            bpm: 0.0,
            pending: 0.0,
            votes: 0,
            last_beat: 0.0,
            last_onset: 0.0,
            top: [0.001; BANDS],
            spec: [0.0; BANDS],
            raw: [0.0; BANDS],
            bass_top: 0.001,
            bass: 0.0,
            fast: 0.0,
            slow: 0.0,
            drops: 0,
            last_drop: 0.0,
        }
    }
}

impl Beat {
    pub fn bpm(&self) -> f64 {
        self.bpm
    }

    /// One channel of sound whose last sample was heard at `end`. Every third step there is news for the page.
    pub fn feed(&mut self, sound: &[f32], rate: f64, end: f64, news: &mut dyn FnMut(&str)) {
        self.rate = rate;
        self.buf.extend_from_slice(sound);
        let mut from = 0;
        while self.buf.len() - from >= N {
            let left = self.buf.len() - from - N;
            self.step(from, end - left as f64 / rate);
            from += HOP;
            if self.frame % 3 == 0 {
                news(&self.news(end));
            }
        }
        self.buf.drain(..from);
    }

    fn step(&mut self, from: usize, now: f64) {
        self.frame += 1;
        let fps = self.rate / HOP as f64;
        let hz = self.rate / N as f64;
        let mut sum = 0.0;
        for i in 0..N {
            let v = self.buf[from + i];
            sum += v * v;
            self.x[i] = v * self.window[i];
        }
        if self.fft.process_with_scratch(&mut self.x, &mut self.out, &mut self.scratch).is_err() {
            return;
        }
        for i in 0..N / 2 {
            self.mag[i] = self.out[i].norm() / N as f32;
        }

        // loudness
        let rms = (sum / N as f32).sqrt();
        self.fast = self.fast * 0.9 + rms * 0.1;
        self.slow = self.slow * 0.998 + rms * 0.002;

        // bass
        let low = ((160.0 / hz) as usize).max(3);
        let b: f32 = self.mag[1..low].iter().sum();
        self.bass_top = (self.bass_top * 0.999).max(b);
        self.bass = self.bass * 0.5 + (b / self.bass_top).min(1.0) * 0.5;

        // how much is new in this moment, mostly in the lows and the middle
        let mut flux = 0.0;
        for i in 1..(N / 2).min((5000.0 / hz) as usize) {
            let l = (self.mag[i] * 1000.0).ln_1p();
            let d = l - self.before[i];
            if d > 0.0 {
                flux += if i < low { d * 2.0 } else { d };
            }
            self.before[i] = l;
        }
        self.env.push(flux);
        let most = (fps * 8.0) as usize;
        if self.env.len() > most {
            self.env.drain(..self.env.len() - most);
        }
        self.hist.push(flux);
        if self.hist.len() > fps as usize {
            self.hist.remove(0);
        }
        let n = self.hist.len() as f32;
        let mean = self.hist.iter().sum::<f32>() / n;
        let sd = (self.hist.iter().map(|v| (v - mean) * (v - mean)).sum::<f32>() / n).sqrt();
        let onset = flux > mean + sd * 1.4 && now - self.last_onset > 0.18 && rms > 0.002;
        if onset {
            self.last_onset = now;
        }

        if self.frame % ((fps / 2.0) as usize).max(1) == 0 && self.env.len() > (fps * 4.0) as usize {
            self.tempo(fps);
        }

        // the beat: it snaps to what is heard near the grid, and otherwise keeps going by itself
        if self.bpm > 0.0 {
            let period = 60.0 / self.bpm;
            let next = self.last_beat + period;
            if onset && ((now - next).abs() < period * 0.18 || now - self.last_beat > period * 1.6) {
                self.last_beat = now;
            } else if now > next + period * 0.12 {
                self.last_beat = next;
            }
        } else if onset {
            self.last_beat = now;
        }

        // a drop: suddenly loud after it was quiet
        if self.fast > self.slow * 1.9 && self.fast > 0.03 && now - self.last_drop > 10.0 {
            self.drops += 1;
            self.last_drop = now;
        }

        let (lo, hi) = (40.0f64, 14000.0f64.min(self.rate / 2.0 - 100.0));
        for k in 0..BANDS {
            let edge = |k: usize| lo * (hi / lo).powf(k as f64 / BANDS as f64);
            let i0 = ((edge(k) / hz) as usize).max(1);
            let i1 = ((edge(k + 1) / hz) as usize).min(N / 2).max(i0 + 1);
            let s: f32 = self.mag[i0..i1].iter().sum();
            let v = (s / (i1 - i0) as f32 * 4000.0).ln_1p();
            self.raw[k] = v;
            self.top[k] = (self.top[k] * 0.997).max(v);
            self.spec[k] = self.spec[k] * 0.4 + (v / self.top[k].max(0.001)).min(1.0) * 0.6;
        }
    }

    fn news(&self, now: f64) -> String {
        let mut s = String::with_capacity(420);
        let age = if self.last_beat > 0.0 { ((now - self.last_beat) * 1000.0) as i64 } else { -1 };
        let _ = write!(
            s,
            r#"{{"on":{},"bpm":{:.2},"bass":{:.3},"level":{:.4},"beatAge":{},"drop":{},"spec":["#,
            self.slow > 0.001 && self.bpm > 0.0,
            self.bpm,
            self.bass,
            self.fast,
            age,
            self.drops
        );
        for (i, v) in self.spec.iter().enumerate() {
            let _ = write!(s, "{}{v:.2}", if i > 0 { "," } else { "" });
        }
        s.push_str(r#"],"raw":["#);
        for (i, v) in self.raw.iter().enumerate() {
            let _ = write!(s, "{}{v:.2}", if i > 0 { "," } else { "" });
        }
        s.push_str("]}");
        s
    }

    fn tempo(&mut self, fps: f64) {
        let n = self.env.len();
        let mean = self.env.iter().sum::<f32>() / n as f32;
        let e: Vec<f32> = self.env.iter().map(|v| (v - mean).max(0.0)).collect();
        let (mut best, mut at) = (0.0f64, 0usize);
        for lag in (fps * 60.0 / 185.0) as usize..=(fps * 60.0 / 68.0) as usize {
            let s: f32 = e[lag..].iter().zip(&e).map(|(a, b)| a * b).sum();
            let bpm = 60.0 * fps / lag as f64;
            let score = s as f64 / (n - lag) as f64 * (-(bpm / 120.0).log2().powi(2) / 0.6).exp();
            if score > best {
                (best, at) = (score, lag);
            }
        }
        if at == 0 {
            return;
        }
        let bpm = 60.0 * fps / at as f64;
        if self.bpm == 0.0 {
            self.bpm = bpm;
        } else if (bpm - self.bpm).abs() / self.bpm < 0.06 {
            self.bpm = self.bpm * 0.8 + bpm * 0.2;
            self.votes = 0;
        } else {
            if (bpm - self.pending).abs() / self.pending.max(1.0) < 0.06 {
                self.votes += 1;
            } else {
                self.pending = bpm;
                self.votes = 1;
            }
            if self.votes >= 4 {
                self.bpm = self.pending;
                self.votes = 0;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A click every half second is 120 beats per minute, and the beat has to be where the clicks are.
    #[test]
    fn hears_a_metronome() {
        let rate = 48000.0;
        let mut b = Beat::default();
        let mut last = String::new();
        let total = 14 * 48000;
        let x: Vec<f32> = (0..total)
            .map(|i| {
                let t = i as f64 / rate;
                let p = t % 0.5;
                ((-p * 40.0).exp() * (t * 90.0 * std::f64::consts::TAU).sin() * 0.7) as f32
            })
            .collect();
        for (i, c) in x.chunks(480).enumerate() {
            let end = 100.0 + (i + 1) as f64 * 0.01;
            b.feed(c, rate, end, &mut |s| last = s.to_string());
        }
        assert!((b.bpm() - 120.0).abs() < 3.0, "{}", b.bpm());
        let phase = (b.last_beat - 100.0) % 0.5;
        assert!(phase < 0.08 || phase > 0.42, "the beat is {phase} off");
        let v: serde_json::Value = serde_json::from_str(&last).unwrap();
        assert_eq!(v["spec"].as_array().unwrap().len(), 28);
        assert_eq!(v["on"], true);
    }

    #[test]
    fn silence_has_no_beat() {
        let mut b = Beat::default();
        let mut on = false;
        for i in 0..600 {
            b.feed(&[0.0; 480], 48000.0, i as f64 * 0.01, &mut |s| on |= s.contains("\"on\":true"));
        }
        assert!(!on);
    }
}
