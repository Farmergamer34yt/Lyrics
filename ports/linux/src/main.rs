// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Lyrics for Linux.
#[cfg(target_os = "linux")]
mod browser;
#[cfg(target_os = "linux")]
mod desktop;
#[cfg(target_os = "linux")]
mod graphics;
#[cfg(target_os = "linux")]
mod players;
#[cfg(target_os = "linux")]
mod sound;
#[cfg(target_os = "linux")]
mod storage;

#[cfg(target_os = "linux")]
fn main() {
    lyrics_shared::before_anything_else();
    let mut args = std::env::args_os().skip(1);
    if args.next().is_some_and(|a| a == "--carry") {
        storage::carry(std::path::Path::new(&args.next().unwrap_or_default()));
    }
    desktop::prepare();
    lyrics_shared::run(desktop::Linux::new())
}

#[cfg(not(target_os = "linux"))]
fn main() {
    eprintln!("This is the Linux port. For Windows build lyrics-windows, for a Mac see ports/macos.");
}
