// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The last minutes of sound, in memory only. Auto sync asks for the part it needs, works it out on this computer and
//! deletes it again.
use std::collections::VecDeque;
use std::io::Write;
use std::path::Path;
use std::sync::Mutex;

/// Eight minutes are enough for nearly every song.
const MOST: f64 = 8.0 * 60.0;

#[derive(Default)]
struct Memory {
    pcm: VecDeque<i16>,     // left, right, left, right ...
    base: i64,              // frames that were dropped from the front
    marks: Vec<(i64, f64)>, // when a frame was heard; a new one whenever the sound was interrupted
    rate: f64,
    live: bool,
}

#[derive(Default)]
pub struct Heard(Mutex<Memory>);

pub struct Piece {
    pub rate: f64,
    pub frames: i64,
    pub marks: Vec<(i64, f64)>,
}

impl Memory {
    fn end(&self) -> i64 {
        self.base + self.pcm.len() as i64 / 2
    }
    fn time(&self, f: i64) -> f64 {
        match self.marks.iter().rev().find(|m| m.0 <= f).or(self.marks.first()) {
            Some(m) => m.1 + (f - m.0) as f64 / self.rate,
            None => 0.0,
        }
    }
    fn frame(&self, t: f64) -> i64 {
        let Some(i) = self.marks.iter().rposition(|m| m.1 <= t) else { return self.base };
        let stop = self.marks.get(i + 1).map_or(self.end(), |m| m.0);
        (self.marks[i].0 + ((t - self.marks[i].1) * self.rate) as i64).min(stop).max(self.base)
    }
    fn drop_to(&mut self, f: i64) {
        let n = (f - self.base).clamp(0, self.pcm.len() as i64 / 2);
        if n == 0 {
            return;
        }
        let at = self.base + n;
        let t = self.time(at);
        self.pcm.drain(..n as usize * 2);
        self.base = at;
        self.marks.retain(|m| m.0 > at);
        self.marks.insert(0, (at, t));
    }
}

impl Heard {
    /// Stereo sound whose first frame was heard at the time `at`.
    pub fn add(&self, sound: &[i16], rate: f64, at: f64) {
        let mut m = self.0.lock().unwrap();
        if m.rate != rate {
            *m = Memory { rate, live: m.live, ..Memory::default() };
        }
        let f = m.end();
        if m.marks.is_empty() || (m.time(f) - at).abs() > 0.03 {
            m.marks.push((f, at));
        }
        m.pcm.extend(sound);
        if m.pcm.len() as f64 / 2.0 > MOST * rate {
            let to = m.base + (60.0 * rate) as i64;
            m.drop_to(to);
        }
    }
    pub fn set_live(&self, on: bool) {
        self.0.lock().unwrap().live = on;
    }
    pub fn live(&self) -> bool {
        self.0.lock().unwrap().live
    }
    /// The time of the oldest sound that is still here.
    pub fn from(&self) -> f64 {
        let m = self.0.lock().unwrap();
        if m.marks.is_empty() {
            0.0
        } else {
            m.time(m.base)
        }
    }
    pub fn forget(&self, before: f64) {
        let mut m = self.0.lock().unwrap();
        if !m.marks.is_empty() {
            let f = m.frame(before);
            m.drop_to(f);
        }
    }
    /// Writes a piece as plain 16-bit sound.
    pub fn save(&self, from: f64, to: f64, file: &Path) -> std::io::Result<Piece> {
        let (bytes, piece) = {
            let m = self.0.lock().unwrap();
            let f0 = m.frame(from);
            let f1 = m.frame(to).max(f0);
            let (a, b) = ((f0 - m.base) as usize * 2, (f1 - m.base) as usize * 2);
            let mut bytes = Vec::with_capacity((b - a) * 2);
            m.pcm.range(a..b).for_each(|s| bytes.extend_from_slice(&s.to_le_bytes()));
            let mut marks = if f1 > f0 { vec![(0, m.time(f0))] } else { vec![] };
            marks.extend(m.marks.iter().filter(|k| k.0 > f0 && k.0 < f1).map(|k| (k.0 - f0, k.1)));
            (bytes, Piece { rate: m.rate, frames: f1 - f0, marks })
        };
        std::fs::File::create(file)?.write_all(&bytes)?;
        Ok(piece)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_piece_comes_back_with_its_times() {
        let h = Heard::default();
        let rate = 1000.0;
        // two seconds from 10.0 on, a gap, and two seconds from 20.0 on
        h.add(&(0..4000).map(|i| (i / 2) as i16).collect::<Vec<_>>(), rate, 10.0);
        h.add(&(0..4000).map(|i| (i / 2 + 5000) as i16).collect::<Vec<_>>(), rate, 20.0);
        let f = std::env::temp_dir().join("lyrics-heard-test.pcm");
        let p = h.save(11.0, 21.0, &f).unwrap();
        assert_eq!(p.frames, 2000);
        assert_eq!(p.marks.len(), 2);
        assert_eq!(p.marks[1].0, 1000);
        assert!((p.marks[0].1 - 11.0).abs() < 1e-6 && (p.marks[1].1 - 20.0).abs() < 1e-6);
        let d = std::fs::read(&f).unwrap();
        assert_eq!(i16::from_le_bytes([d[0], d[1]]), 1000);
        h.forget(20.5);
        assert!((h.from() - 20.5).abs() < 1e-3);
        let _ = std::fs::remove_file(f);
    }

    #[test]
    fn the_memory_does_not_grow_forever() {
        let h = Heard::default();
        for i in 0..600 {
            h.add(&[0; 2000], 1000.0, i as f64);
        }
        assert!(h.from() > 60.0 && h.0.lock().unwrap().pcm.len() < 1_000_000);
    }
}
