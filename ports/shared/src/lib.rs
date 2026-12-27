//! What the Windows and the Linux port have in common. A port only has to fill in `Platform`: which songs are playing,
//! what the computer sounds like, and a few small things around the window.
mod beat;
mod bridge;
mod clock;
mod ears;
mod heard;
mod listen;
mod own;
mod page;
pub mod stage;
mod store;
mod window;

pub use bridge::Extra;
pub use clock::now as clock_now;
pub use ears::{log, Sink};
use std::path::{Path, PathBuf};
pub use store::{put, Folders, Settings};
pub use {serde_json, tao, wry};

pub const VERSION: &str = env!("LYRICS_VERSION");

#[derive(Clone, Debug, Default, PartialEq)]
pub enum Cover {
    #[default]
    None,
    /// an address on the web
    Address(String),
    /// a picture that the player handed over
    Picture(Vec<u8>),
}

#[derive(Clone, Debug, Default)]
pub struct Song {
    pub playing: bool,
    pub title: String,
    pub artist: String,
    pub cover: Cover,
    /// seconds, right now
    pub pos: f64,
    pub dur: f64,
    /// a short name of the player. It comes back with `Do`
    pub app: String,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Do {
    PlayPause,
    Next,
    Previous,
    Seek(f64),
}

/// All players of this computer. Lives on a thread of its own, so it may take its time.
pub trait Players {
    fn now(&mut self) -> Option<Song>;
    fn control(&mut self, app: &str, what: Do);
}

pub trait Platform: Send + Sync + 'static {
    /// "windows" or "linux"
    fn name(&self) -> &'static str;
    fn players(&self) -> Box<dyn Players>;
    /// Listens to what the computer plays until `go` says no.
    fn hear(&self, sink: Sink, go: &dyn Fn() -> bool) -> Result<(), String>;
    /// Seconds that a sound still takes until it is heard: a lot with wireless headphones, next to nothing otherwise.
    fn latency(&self) -> f64;
    /// Opens an address or a folder with the program that is meant for it.
    fn open(&self, what: &str);
    /// Shows a file in its folder.
    fn reveal(&self, file: &Path);
    /// Puts a text on the clipboard, or takes it from there. Nothing: there is no special way here, so the usual one is taken.
    fn copy(&self, _text: &str) -> Option<()> {
        None
    }
    fn paste(&self) -> Option<String> {
        None
    }
    /// Is the computer plugged in?
    fn power(&self) -> bool;
    fn login(&self) -> bool;
    fn set_login(&self, on: bool) -> Result<(), String>;
    /// Builds the web view inside of the window.
    fn view(&self, b: wry::WebViewBuilder, w: &tao::window::Window) -> wry::Result<wry::WebView>;
    /// A picture of what the page shows. `done` gets the file, or nothing when it did not work.
    fn picture(&self, v: &wry::WebView, to: PathBuf, done: stage::Done);
    fn has(&self, what: Can) -> bool;
    /// The graphics cards of this computer and how often its screen changes: `{ cards: [[name, megabytes]], hz }`.
    /// The page shows it next to the card that is really used. Nothing, when the system does not say.
    fn graphics(&self) -> serde_json::Value {
        serde_json::Value::Null
    }
    /// Lines for `--check` that only make sense here.
    fn more(&self) -> Vec<String> {
        vec![]
    }
    /// Another kind of window, if this computer has a better one than our own.
    fn stage(&self, _: &stage::Page, _: &std::sync::Arc<Settings>) -> Option<Box<dyn stage::Stage>> {
        None
    }
    /// What else the page should get and do before it starts.
    fn extra(&self, _data: &Path) -> Extra {
        Extra::default()
    }
    /// What draws our own window: `{ name, used, ... }`, see docs/PORTING.md.
    fn drawing(&self) -> serde_json::Value {
        serde_json::Value::Null
    }
    /// Our own window was opened, and it draws, and everything has ended as it should.
    fn shown(&self) {}
    fn alive(&self) {}
    fn ended(&self) {}
    /// Keeps a copy of what the page has stored.
    fn keep(&self, _data: &Path, _all: &serde_json::Value) -> Result<(), String> {
        Ok(())
    }
    /// Somebody picked an engine by hand, so what went wrong before does not count any more.
    fn forget_trouble(&self, _: &Settings) {}
    /// Starts the program once more, in place of this one.
    fn again(&self) {}
    /// A message without the window, for when it cannot be opened.
    fn tell(&self, title: &str, text: &str, link: &str);
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Can {
    /// a small symbol next to the clock
    Tray,
    /// keys that work while another window is in front
    Keys,
    /// a window that stays in front of all others
    OnTop,
}

/// Has to be the first thing in `main`: this program runs its own listeners in a second process.
pub fn before_anything_else() {
    clock::now();
    listen::child();
}

pub fn run(p: impl Platform) -> ! {
    window::run(std::sync::Arc::new(p))
}
