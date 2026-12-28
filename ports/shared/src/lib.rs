// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! What the Windows and the Linux port have in common. A port only has to fill in `Platform`: which songs are playing,
//! what the computer sounds like, and a few small things around the window.
mod beat;
mod bridge;
mod clock;
mod door;
mod ears;
mod heard;
mod listen;
mod own;
mod page;
pub mod services;
pub mod stage;
mod store;
mod trial;
pub mod update;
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
    /// the service that plays ("spotify", see `services.rs`), or a short name of the program when it is none of them
    pub app: String,
    /// how people call that player
    pub name: String,
    /// it plays inside of a browser
    pub browser: bool,
    /// where the song lives on the web, if the player says so
    pub link: String,
}

/// One player that runs now, for the page Players.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Seen {
    pub app: String,
    pub name: String,
    pub browser: bool,
    pub playing: bool,
    pub title: String,
    pub artist: String,
}

/// Which players the person has linked. They come first when several play at once, and with `only` no other one counts.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Wish {
    pub linked: Vec<String>,
    pub only: bool,
}

impl Wish {
    pub fn wants(&self, app: &str, browser: bool) -> bool {
        self.linked.iter().any(|l| l == app || (browser && l == "browser"))
    }

    /// The higher, the better. Nothing: this player does not count.
    pub fn rank(&self, app: &str, browser: bool, playing: bool, last: bool) -> Option<u8> {
        let linked = self.wants(app, browser);
        (linked || !self.only).then_some((playing as u8) << 2 | (linked as u8) << 1 | last as u8)
    }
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
    fn now(&mut self, wish: &Wish) -> Option<Song>;
    fn control(&mut self, app: &str, what: Do);
    /// Every player that runs now, also the quiet ones.
    fn all(&mut self) -> Vec<Seen>;
    /// Calls `soon` whenever something begins, ends or changes, so that nobody has to wait for the next question.
    fn watch(&mut self, _soon: Soon) {}
    /// Plays a link to Spotify in the player that runs. No: somebody else has to open it.
    fn link(&mut self, _link: &str) -> bool {
        false
    }
}

pub type Soon = std::sync::Arc<dyn Fn() + Send + Sync>;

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
    /// The music services (`services.rs`) with a program of their own on this computer.
    fn installed(&self) -> Vec<&'static str> {
        vec![]
    }
    /// Opens the program of a service. No: there is none.
    fn start(&self, _service: &str) -> bool {
        false
    }
    /// Puts a text on the clipboard, or takes it from there. Nothing: there is no special way here, so the usual one is taken.
    fn copy(&self, _text: &str) -> Option<()> {
        None
    }
    fn paste(&self) -> Option<String> {
        None
    }
    /// Keeps the screen from going dark, or lets it again. Always called on the thread of the window.
    fn awake(&self, _on: bool) {}
    /// Is the computer plugged in?
    fn power(&self) -> bool;
    fn login(&self) -> bool;
    fn set_login(&self, on: bool) -> Result<(), String>;
    /// Builds the web view inside of the window.
    fn view(&self, b: wry::WebViewBuilder, w: &tao::window::Window) -> wry::Result<wry::WebView>;
    /// Hands news about the sound to the page as data, about thirty times a second. No: it goes as a script, like everything else.
    fn post(&self, _v: &wry::WebView, _json: &str) -> bool {
        false
    }
    /// Somebody can see the window now, or nobody can: it is hidden or small in the task bar.
    fn seen(&self, _v: &wry::WebView, _on: bool) {}
    /// The page is there, and again twice a minute: a chance to look after the programs behind the web view.
    fn tend(&self, _v: &wry::WebView) {}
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
    /// The system has started the program after logging in, and could not say so with `--quiet`.
    fn quiet(&self) -> bool {
        false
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
    /// Starts the program once more, in place of this one. `quiet`: without its window, because that was hidden.
    fn again(&self, _quiet: bool) {}
    /// How this copy was installed (`update.rs`). `home` is the folder with the app.
    fn kind(&self, _home: &Path) -> update::Kind {
        update::Kind { name: "own", file: String::new(), asks: false }
    }
    /// Installs a newer version from a file that was compared with its checksum. Trouble without a text: somebody has changed their mind.
    fn install(&self, _kind: &update::Kind, _file: &Path, _home: &Path, _quiet: bool) -> Result<update::Then, update::Trouble> {
        Err(update::trouble("This copy cannot do that by itself", true))
    }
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
    trial::prepare();
}

pub fn run(p: impl Platform) -> ! {
    window::run(std::sync::Arc::new(p))
}

#[cfg(test)]
mod tests {
    use super::Wish;

    #[test]
    fn linked_players_come_first() {
        let any = Wish { linked: vec!["spotify".into()], only: false };
        let r = |w: &Wish, app, browser, playing, last| w.rank(app, browser, playing, last);
        // a video in the browser does not take the show away from the player that is linked
        assert!(r(&any, "spotify", false, true, false) > r(&any, "chrome", true, true, true));
        // but what plays is worth more than what is linked and quiet
        assert!(r(&any, "chrome", true, true, false) > r(&any, "spotify", false, false, true));
        assert!(r(&any, "vlc", false, true, true) > r(&any, "chrome", true, true, false));
        let only = Wish { linked: vec!["spotify".into(), "browser".into()], only: true };
        assert_eq!(r(&only, "vlc", false, true, true), None);
        assert!(r(&only, "firefox", true, true, false).is_some());
    }
}
