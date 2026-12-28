// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Lyrics for Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
#[cfg(windows)]
mod apps;
#[cfg(windows)]
mod desktop;
#[cfg(windows)]
mod players;
#[cfg(windows)]
mod sound;
#[cfg(windows)]
mod store;

#[cfg(windows)]
fn main() {
    lyrics_shared::before_anything_else();
    desktop::prepare();
    lyrics_shared::run(desktop::Windows::default())
}

#[cfg(not(windows))]
fn main() {
    eprintln!("This is the Windows port. For Linux build lyrics, for a Mac see ports/macos.");
}
