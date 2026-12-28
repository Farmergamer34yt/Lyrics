// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The window with the page in it. There are two kinds: our own window with the web view of the system (`own.rs`), and on
//! Linux a window of a browser that is installed anyway (`ports/linux/src/browser.rs`). The rest of the app does not care.
use serde_json::Value;
use std::path::PathBuf;
use std::sync::Arc;
use wry::http::Response;

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Mode {
    Window,
    Full,
    Mini,
}

/// How the window should look now.
pub struct Want {
    pub mode: Mode,
    pub on_top: bool,
    /// x, y, width and height from the last time
    pub place: Option<[f64; 4]>,
    /// the screen for the whole picture, by name
    pub display: Option<String>,
}

/// What happens to the window and in the page.
pub enum Heard {
    /// the page sent something
    Message(String),
    /// the page has loaded
    Ready,
    /// somebody closed the window
    Closed,
    Moved,
    /// the window filled the screen, or stopped to, without being asked by us
    Full(bool),
    /// a link that belongs into the browser
    Link(String),
    /// something in `about` has changed
    About,
    /// this kind of window does not work here, and why
    Failed(String),
}

/// Everything that a window needs to show the page.
#[derive(Clone)]
pub struct Page {
    /// runs before the page does. It only does something on the host that is given here
    pub script: Arc<dyn Fn(&str) -> String + Send + Sync>,
    /// the files of the page, by their path
    pub files: Arc<dyn Fn(&str) -> Response<Vec<u8>> + Send + Sync>,
    /// where the storage of the page may live
    pub data: PathBuf,
    pub downloads: PathBuf,
    pub say: Arc<dyn Fn(Heard) + Send + Sync>,
}

/// `done` gets the file, or nothing when it did not work.
pub type Done = Box<dyn FnOnce(Option<PathBuf>) + Send>;

pub trait Stage {
    fn js(&self, s: &str);
    /// News about the sound, as JSON. It comes often, so a window that can hand over data does better than this.
    fn news(&self, json: &str) {
        self.js(&format!("window.__audioIn&&window.__audioIn({json})"));
    }
    /// The page is there, and again twice a minute.
    fn tend(&self) {}
    /// Something about the window has changed. Is it still seen?
    fn look(&mut self) {}
    /// Opens the window, or brings it to the front and puts it where it should be.
    fn show(&mut self, w: &Want);
    fn hide(&mut self);
    /// Where the window is, as long as it is an ordinary one.
    fn place(&self) -> Option<[f64; 4]>;
    fn on_top(&mut self, on: bool);
    /// The mouse holds the window and moves it.
    fn drag(&self) {}
    fn reload(&mut self);
    /// The tools for people who write mods.
    fn tools(&mut self);
    fn picture(&self, to: PathBuf, done: Done);
    fn displays(&self) -> usize;
    /// Goes to the next screen and gives its name.
    fn next_display(&mut self, full: bool) -> Option<String>;
    /// What draws the page, for the page about graphics in the settings.
    fn about(&self) -> Value {
        Value::Null
    }
    /// The program ends.
    fn end(&mut self) {}
}
