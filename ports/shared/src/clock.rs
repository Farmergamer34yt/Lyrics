// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! One clock for everything: seconds since the program started.
use std::sync::OnceLock;
use std::time::Instant;

static START: OnceLock<Instant> = OnceLock::new();

pub fn now() -> f64 {
    START.get_or_init(Instant::now).elapsed().as_secs_f64()
}
