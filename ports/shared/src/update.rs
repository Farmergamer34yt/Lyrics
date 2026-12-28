// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! A newer version from inside of the app, without a browser and without a terminal. It gets the file for this computer from the
//! releases of the project, compares it with the published checksum, and hands it to whatever installs programs here.
//!
//! The page only says which version it wants, and that has to be a newer one. From where it comes, which file it is and
//! whether it is the right one is decided here, so nothing that runs in the page can have something else installed.
use crate::store::Folders;
use crate::{ears::log, Platform, VERSION};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex};
use std::time::Duration;

/// How this copy came onto the computer. That says which file brings a new version, and who installs it.
#[derive(Clone, Debug, PartialEq)]
pub struct Kind {
    pub name: &'static str,
    /// the file in a release. Empty: this kind cannot do it by itself
    pub file: String,
    /// the system asks for a password
    pub asks: bool,
}

/// What happens when a new version has been handed over.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Then {
    /// it is in its place, and this program only has to start again
    Again,
    /// the installer ends this program, and starts the new one when it is done
    Wait,
}

/// Why it did not work. `line`: the line for the terminal on the page can do it all the same.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Trouble {
    pub why: String,
    pub line: bool,
}

pub fn trouble(why: impl Into<String>, line: bool) -> Trouble {
    Trouble { why: why.into(), line }
}

#[derive(Default)]
struct Now {
    /// "", "getting", "checking", "ready", "installing", "failed"
    step: &'static str,
    v: String,
    trouble: Trouble,
    sum: String,
    /// goes up when it is stopped or begins again, so that what is still under way knows that nobody waits for it
    turn: u64,
}

pub struct Updater {
    /// everything that is loaded lies here, and it is gone after the next start
    dir: PathBuf,
    /// the folder with the app
    pub home: PathBuf,
    repo: String,
    now: Mutex<Now>,
}

/// Is `a` a later version than `b`? 7.10 comes after 7.9.
pub fn later(a: &str, b: &str) -> bool {
    let n = |v: &str| v.split('.').map(|x| x.parse::<u32>().unwrap_or(0)).chain(std::iter::repeat(0)).take(6).collect::<Vec<_>>();
    n(a) > n(b)
}

fn is_version(v: &str) -> bool {
    !v.is_empty() && v.len() < 24 && v.split('.').all(|p| !p.is_empty() && p.bytes().all(|b| b.is_ascii_digit()))
}

/// "owner/name" of a project on GitHub, or nothing.
fn project(t: &str) -> Option<String> {
    let t = t.trim();
    let good = |p: &str| !p.is_empty() && p.len() < 101 && !p.starts_with('.') && p.bytes().all(|b| b.is_ascii_alphanumeric() || b"-_.".contains(&b));
    let (a, b) = t.split_once('/')?;
    (good(a) && good(b)).then(|| t.to_string())
}

/// The project that the app was built from. build.py writes it into the page. A copy that was packed before it was on GitHub
/// does not know it, but then the installer from the website has left a note.
fn repo(web: &Path, data: &Path) -> String {
    let mut head = vec![];
    if let Ok(f) = fs::File::open(web.join("app.js")) {
        let _ = f.take(1 << 16).read_to_end(&mut head);
    }
    let head = String::from_utf8_lossy(&head);
    let built = head.split_once(r#" REPO = ""#).and_then(|(_, t)| t.split_once('"')).and_then(|(r, _)| project(r));
    built.or_else(|| fs::read_to_string(data.join("origin")).ok().and_then(|t| project(&t))).unwrap_or_default()
}

/// The checksum of one file in a list as `sha256sum` writes it.
fn sum_of(list: &str, file: &str) -> Option<String> {
    list.lines().find_map(|l| {
        let (sum, name) = l.split_once(char::is_whitespace)?;
        let same = name.trim().trim_start_matches('*') == file;
        (same && sum.len() == 64 && sum.bytes().all(|b| b.is_ascii_hexdigit())).then(|| sum.to_ascii_lowercase())
    })
}

fn sum(file: &Path) -> std::io::Result<String> {
    let mut f = fs::File::open(file)?;
    let mut h = Sha256::new();
    let mut b = vec![0; 1 << 18];
    loop {
        let n = f.read(&mut b)?;
        if n == 0 {
            return Ok(h.finalize().iter().map(|x| format!("{x:02x}")).collect());
        }
        h.update(&b[..n]);
    }
}

/// A program that works in the background: no window, nothing to read, nothing to say.
pub fn silent(program: impl AsRef<std::ffi::OsStr>) -> Command {
    let mut c = Command::new(program);
    c.stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    c
}

#[derive(Debug, PartialEq)]
enum Miss {
    /// the page is there, the file is not
    None,
    /// nobody answers
    Quiet,
    /// neither curl nor wget is here
    Tool,
    Stopped,
}

/// Loads one file. curl is a part of Windows and of nearly every Linux; wget does it as well.
fn fetch(from: &str, to: &Path, go: &dyn Fn() -> bool) -> Result<(), Miss> {
    // (only for trying it out: a folder, or a server on this computer)
    let near = from.starts_with("file://") || from.starts_with("http://127.0.0.1:");
    let proto = if near { "=https,http,file" } else { "=https" };
    let curl = if cfg!(windows) {
        PathBuf::from(std::env::var_os("SystemRoot").unwrap_or("C:\\Windows".into())).join("System32").join("curl.exe")
    } else {
        "curl".into()
    };
    let mut a = silent(curl);
    a.args(["-fsSL", "--retry", "2", "--connect-timeout", "20", "--speed-limit", "1000", "--speed-time", "45", "--max-filesize", "600000000"])
        .args(["--proto", proto, "--proto-redir", proto, "-A", "Lyrics", "-o"])
        .arg(to)
        .arg(from);
    let mut b = silent("wget");
    b.args(["-q", "--tries=3", "--timeout=30", "--https-only", "-O"]).arg(to).arg(from);
    for (c, missing) in [(&mut a, 22), (&mut b, 8)] {
        let Ok(mut p) = c.spawn() else { continue };
        let end = loop {
            if !go() {
                let _ = p.kill();
                let _ = p.wait();
                return Err(Miss::Stopped);
            }
            match p.try_wait() {
                Ok(Some(s)) => break s,
                Ok(None) => std::thread::sleep(Duration::from_millis(60)),
                Err(_) => return Err(Miss::Quiet),
            }
        };
        return match end.code() {
            Some(0) => Ok(()),
            // (37: a file:// that is not there)
            Some(n) if n == missing || n == 37 => Err(Miss::None),
            n => {
                log(&format!("update: {from}: {n:?}"));
                Err(Miss::Quiet)
            }
        };
    }
    Err(Miss::Tool)
}

impl Updater {
    pub fn new(f: &Folders) -> Arc<Updater> {
        let home = f.web.parent().unwrap_or(Path::new(".")).to_path_buf();
        let me = Arc::new(Updater { dir: f.data.join("Update"), home, repo: repo(&f.web, &f.data), now: Mutex::default() });
        // what the last one has left behind
        let d = me.dir.clone();
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_secs(20));
            if d.is_dir() && fs::metadata(&d).and_then(|m| m.modified()).is_ok_and(|t| t.elapsed().is_ok_and(|e| e.as_secs() > 60)) {
                let _ = fs::remove_dir_all(d);
            }
        });
        me
    }

    /// What the page wants to know before it offers anything.
    pub fn how(&self, p: &dyn Platform) -> Value {
        let k = p.kind(&self.home);
        json!({ "repo": self.repo, "kind": k.name, "file": k.file, "asks": k.asks, "can": !k.file.is_empty() })
    }

    pub fn state(&self, p: &dyn Platform) -> Value {
        let n = self.now.lock().unwrap();
        let got = if n.step == "getting" { fs::metadata(self.dir.join(p.kind(&self.home).file)).map_or(0, |m| m.len()) } else { 0 };
        json!({ "step": n.step, "v": n.v, "got": got, "why": n.trouble.why, "line": n.trouble.line })
    }

    pub fn stop(&self) {
        let mut n = self.now.lock().unwrap();
        if n.step != "installing" {
            *n = Now { turn: n.turn + 1, ..Now::default() };
        }
    }

    /// Begins to load a version. It works at the side, and `state` says how far it is.
    pub fn get(self: &Arc<Self>, p: &dyn Platform, v: &str) -> Result<(), String> {
        let kind = p.kind(&self.home);
        if !is_version(v) || !later(v, VERSION) {
            return Err("That is not a newer version".into());
        }
        if self.repo.is_empty() || kind.file.is_empty() {
            return Err("This copy cannot do that by itself".into());
        }
        let turn = {
            let mut n = self.now.lock().unwrap();
            if ["getting", "checking", "installing"].contains(&n.step) {
                return Ok(());
            }
            *n = Now { step: "getting", v: v.into(), turn: n.turn + 1, ..Now::default() };
            n.turn
        };
        let from = match std::env::var("LYRICS_FROM") {
            Ok(f) if f.starts_with("file://") || f.starts_with("http://127.0.0.1:") => f.trim_end_matches('/').to_string(),
            _ => format!("https://github.com/{}/releases/download/v{v}", self.repo),
        };
        let me = self.clone();
        std::thread::spawn(move || {
            let r = me.load(&from, &kind.file, turn);
            let mut n = me.now.lock().unwrap();
            if n.turn != turn {
                return;
            }
            match r {
                Ok(sum) => (n.step, n.sum) = ("ready", sum),
                Err(t) => {
                    log(&format!("update: {}", t.why));
                    (n.step, n.trouble) = ("failed", t);
                    let _ = fs::remove_dir_all(&me.dir);
                }
            }
        });
        Ok(())
    }

    fn load(&self, from: &str, file: &str, turn: u64) -> Result<String, Trouble> {
        let go = || self.now.lock().unwrap().turn == turn;
        let full = |e: std::io::Error| trouble(format!("The file could not be saved. Is the disk full? ({e})"), false);
        let said = |m| match m {
            Miss::None => trouble("This version is still being put together. Try again in half an hour.", false),
            Miss::Tool => trouble("This needs curl or wget, and neither of them is here.", false),
            _ => trouble("GitHub does not answer. Is this computer online?", false),
        };
        let _ = fs::remove_dir_all(&self.dir);
        fs::create_dir_all(&self.dir).map_err(full)?;
        let list = self.dir.join("SHA256SUMS.txt");
        fetch(&format!("{from}/SHA256SUMS.txt"), &list, &go).map_err(said)?;
        let want = fs::read_to_string(&list).ok().and_then(|t| sum_of(&t, file)).ok_or_else(|| said(Miss::None))?;
        let to = self.dir.join(file);
        fetch(&format!("{from}/{file}"), &to, &go).map_err(said)?;
        if go() {
            self.now.lock().unwrap().step = "checking";
        }
        if sum(&to).map_err(full)? != want {
            return Err(trouble("The file is not the one that was published, so nothing was installed. Try again later.", false));
        }
        Ok(want)
    }

    /// Hands the file over. Takes as long as the installer does, or as somebody needs to type a password.
    pub fn install(&self, p: &dyn Platform, quiet: bool) -> Result<Then, String> {
        let want = {
            let mut n = self.now.lock().unwrap();
            if n.step != "ready" {
                return Err("There is nothing to install yet".into());
            }
            n.step = "installing";
            n.sum.clone()
        };
        let kind = p.kind(&self.home);
        let file = self.dir.join(&kind.file);
        // (it may have waited here for a while)
        let r = if sum(&file).is_ok_and(|s| s == want) {
            p.install(&kind, &file, &self.home, quiet)
        } else {
            Err(trouble("The file has changed since it was loaded, so nothing was installed. Try again.", false))
        };
        r.map_err(|t| {
            let mut n = self.now.lock().unwrap();
            log(&format!("update: {}", if t.why.is_empty() { "somebody has changed their mind" } else { &t.why }));
            let why = t.why.clone();
            // (somebody has closed the question for the password. The file is still good)
            (n.step, n.trouble) = (if t == Trouble::default() { "ready" } else { "failed" }, t);
            why
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn versions() {
        assert!(later("7.10", "7.9"));
        assert!(later("8", "7.9.9"));
        assert!(!later("7.6", "7.6"));
        assert!(!later("7.6.0", "7.6"));
        assert!(!later("7.5", "7.6"));
        for v in ["7.6", "10", "7.6.1"] {
            assert!(is_version(v), "{v}");
        }
        for v in ["", "7.", ".7", "7.6/../../x", "7.6 ", "v7.6", "7.6-beta", "7..6"] {
            assert!(!is_version(v), "{v}");
        }
    }

    #[test]
    fn projects() {
        assert_eq!(project("some-one/Lyrics\n").as_deref(), Some("some-one/Lyrics"));
        for t in ["", "a", "a/b/c", "a/..", "../b", "a b/c", "a/b?x", "https://x/y", "a/"] {
            assert_eq!(project(t), None, "{t}");
        }
    }

    #[test]
    fn lists() {
        let (a, b) = ("a".repeat(64), "B".repeat(64));
        let l = format!("{a}  Lyrics-Linux-x86_64.deb\r\n{b} *Lyrics-macOS.dmg\nshort  Lyrics-Windows-setup.exe\n");
        assert_eq!(sum_of(&l, "Lyrics-Linux-x86_64.deb"), Some(a));
        assert_eq!(sum_of(&l, "Lyrics-macOS.dmg"), Some("b".repeat(64)));
        assert_eq!(sum_of(&l, "Lyrics-Windows-setup.exe"), None);
        assert_eq!(sum_of(&l, "Lyrics-Linux-x86_64"), None);
    }

    #[test]
    fn sums() {
        let f = std::env::temp_dir().join(format!("lyrics-sum-{}", std::process::id()));
        fs::write(&f, "abc").unwrap();
        assert_eq!(sum(&f).unwrap(), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        fs::remove_file(f).unwrap();
    }
}
