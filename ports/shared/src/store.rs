// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Folders and files: the settings of the window, mods and songs, packs that were opened, pictures of the show.
use crate::page::inside;
use base64::{engine::general_purpose::STANDARD, Engine};
use serde_json::{json, Map, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

pub struct Folders {
    /// the page
    pub web: PathBuf,
    /// what the listeners have learned
    pub sync: PathBuf,
    /// settings, mods and the storage of the page
    pub data: PathBuf,
    /// sound while it is worked on, and notes about songs
    pub cache: PathBuf,
}

/// A folder from the environment. An empty name is no name.
fn given(name: &str) -> Option<PathBuf> {
    std::env::var_os(name).filter(|v| !v.is_empty()).map(PathBuf::from)
}

impl Folders {
    pub fn find() -> Result<Folders, String> {
        let exe = std::env::current_exe().and_then(|p| p.canonicalize()).map_err(|e| e.to_string())?;
        let near = exe.parent().unwrap_or(Path::new(".")).to_path_buf();
        let mut places = vec![];
        if let Some(p) = given("LYRICS_HOME") {
            places.push(p);
        }
        places.extend([near.clone(), near.join("../lib/lyrics"), near.join("../share/lyrics")]);
        // started from the source code: the project is some folders up
        places.extend(near.ancestors().skip(1).take(7).map(Path::to_path_buf));
        let home = places
            .iter()
            .find(|p| p.join("web/app.js").is_file())
            .ok_or_else(|| "The files of the app are missing. If this is the source code, run python3 build.py first.".to_string())?;
        let home = home.canonicalize().unwrap_or(home.clone());
        // (Windows writes such a path as \\?\C:\..., which some programs do not understand)
        let home = PathBuf::from(home.to_string_lossy().trim_start_matches(r"\\?\").to_string());
        let base = |d: Option<PathBuf>| d.unwrap_or_else(std::env::temp_dir).join(if cfg!(windows) { "Lyrics" } else { "lyrics" });
        let f = Folders {
            web: home.join("web"),
            sync: home.join("sync"),
            data: given("LYRICS_DATA").unwrap_or_else(|| base(dirs::data_local_dir())),
            cache: given("LYRICS_DATA").map(|p| p.join("cache")).unwrap_or_else(|| {
                let c = base(dirs::cache_dir());
                if cfg!(windows) {
                    c.join("Cache")
                } else {
                    c
                }
            }),
        };
        for d in [f.mods(), f.inbox(), f.sound()] {
            fs::create_dir_all(&d).map_err(|e| format!("{} cannot be made: {e}", d.display()))?;
        }
        Ok(f)
    }
    pub fn mods(&self) -> PathBuf {
        self.data.join("Mods")
    }
    pub fn inbox(&self) -> PathBuf {
        self.data.join("Inbox")
    }
    pub fn sound(&self) -> PathBuf {
        self.cache.join("sound")
    }
    pub fn clips(&self) -> PathBuf {
        dirs::picture_dir().or_else(dirs::home_dir).unwrap_or_else(std::env::temp_dir).join("Lyrics")
    }
    pub fn downloads(&self) -> PathBuf {
        dirs::download_dir().or_else(dirs::home_dir).unwrap_or_else(std::env::temp_dir)
    }

    /// The file with what a listener has learned. In the source code it is still packed for browsers, so it is unpacked once.
    pub fn model(&self, tool: &str) -> Result<PathBuf, String> {
        let (name, packed) = if tool == "ears" { ("ears.bin", "ears-model.js") } else { ("model.bin", "sync-model.js") };
        let ready = self.sync.join(name);
        if ready.is_file() {
            return Ok(ready);
        }
        let from = self.web.join("listen").join(packed);
        let to = self.cache.join(name);
        let age = |p: &Path| fs::metadata(p).and_then(|m| m.modified()).ok();
        if to.is_file() && age(&to) >= age(&from) {
            return Ok(to);
        }
        let text = fs::read_to_string(&from).map_err(|e| format!("{name} is missing: {e}"))?;
        let a = text.find("\"]=\"").ok_or("the file with what the listener has learned looks different")? + 4;
        let b = text.rfind("\";").filter(|b| *b > a).ok_or("the file with what the listener has learned is cut off")?;
        let d = STANDARD.decode(&text[a..b]).map_err(|e| e.to_string())?;
        put(&to, &d)?;
        Ok(to)
    }
}

/// Writes a file next to its place first, so that a full disk never leaves half a file behind.
pub fn put(to: &Path, data: &[u8]) -> Result<(), String> {
    let e = |e: std::io::Error| format!("The file could not be saved. Is the disk full? ({e})");
    if let Some(d) = to.parent() {
        fs::create_dir_all(d).map_err(e)?;
    }
    let mut part = to.as_os_str().to_owned();
    part.push(".part");
    fs::write(&part, data).map_err(e)?;
    fs::rename(&part, to).map_err(e)
}

// ----- the settings of the window
pub struct Settings {
    file: PathBuf,
    v: Mutex<Map<String, Value>>,
}

impl Settings {
    pub fn load(file: PathBuf) -> Settings {
        let v = fs::read_to_string(&file).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
        Settings { file, v: Mutex::new(v) }
    }
    pub fn get(&self, k: &str) -> Value {
        self.v.lock().unwrap().get(k).cloned().unwrap_or(Value::Null)
    }
    pub fn on(&self, k: &str, other: bool) -> bool {
        self.get(k).as_bool().unwrap_or(other)
    }
    pub fn set(&self, k: &str, x: impl Into<Value>) {
        let mut v = self.v.lock().unwrap();
        let x = x.into();
        if v.get(k) == Some(&x) {
            return;
        }
        v.insert(k.into(), x);
        let _ = put(&self.file, serde_json::to_string_pretty(&*v).unwrap_or_default().as_bytes());
    }
}

// ----- mods and songs
const KINDS: &[&str] = &[
    "json", "js", "css", "glsl", "txt", "lrc", "md", "png", "jpg", "jpeg", "webp", "gif", "svg", "mp4", "webm", "mov", "mp3", "m4a", "wav", "ogg",
    "flac", "woff2", "woff", "ttf", "otf",
];

fn mod_path(folder: &Path, p: &str, whole: bool) -> Result<PathBuf, String> {
    let bad = || format!("{p} is not a file that a mod can have");
    let to = inside(folder, p).ok_or_else(bad)?;
    let parts: Vec<&str> = p.split('/').collect();
    if parts
        .iter()
        .any(|x| x.is_empty() || x.starts_with('.') || x.ends_with([' ', '.']) || x.chars().any(|c| c.is_control() || r#"<>:"|?*"#.contains(c)))
    {
        return Err(bad());
    }
    let kind = to.extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase();
    if KINDS.contains(&kind.as_str()) || (whole && parts.len() == 1 && kind.is_empty()) {
        Ok(to)
    } else {
        Err(bad())
    }
}

fn walk(base: &Path, at: &Path, out: &mut Vec<Value>, deep: u32) {
    let Ok(l) = fs::read_dir(at) else { return };
    for e in l.flatten() {
        let (p, Ok(m)) = (e.path(), e.metadata()) else { continue };
        if e.file_name().to_string_lossy().starts_with('.') {
            continue;
        }
        if m.is_dir() && deep < 8 {
            walk(base, &p, out, deep + 1);
        } else if m.is_file() {
            let name = p.strip_prefix(base).unwrap_or(&p).to_string_lossy().replace('\\', "/");
            if mod_path(base, &name, false).is_ok() {
                let at = m.modified().ok().and_then(|t| t.duration_since(UNIX_EPOCH).ok()).map_or(0, |d| d.as_secs()) * 1000;
                out.push(json!({ "path": name, "size": m.len(), "at": at }));
            }
        }
    }
}

/// do: "list", "read", "write", "remove". ("reveal" belongs to the window.)
pub fn files(folder: &Path, d: &Value) -> Result<Value, String> {
    let s = |k: &str| d.get(k).and_then(Value::as_str).unwrap_or("");
    match s("do") {
        "list" => {
            let mut out = vec![];
            walk(folder, folder, &mut out, 0);
            Ok(out.into())
        }
        "read" => {
            let p = mod_path(folder, s("path"), false)?;
            Ok(fs::read(p).map(|d| STANDARD.encode(d).into()).unwrap_or(Value::Null))
        }
        "write" => {
            let p = mod_path(folder, s("path"), false)?;
            put(&p, &STANDARD.decode(s("data")).map_err(|e| e.to_string())?)?;
            Ok(Value::Null)
        }
        "remove" => {
            let p = mod_path(folder, s("path"), true)?;
            let r = if p.is_dir() { fs::remove_dir_all(&p) } else { fs::remove_file(&p) };
            match r {
                Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(e.to_string()),
                _ => Ok(Value::Null),
            }
        }
        x => Err(format!("files cannot do {x}")),
    }
}

/// The folder of one mod, or of all of them, to be shown to the person.
pub fn mod_folder(folder: &Path, p: &str) -> PathBuf {
    mod_path(folder, p, true).ok().filter(|p| p.is_dir()).unwrap_or(folder.to_path_buf())
}

// ----- packs
fn pack_name(n: &str) -> bool {
    n.to_lowercase().ends_with(".lyrpack") && !n.starts_with('.') && !n.chars().any(|c| c.is_control() || r#"/\<>:"|?*"#.contains(c))
}

/// A pack that was opened with a double click waits here until the page asks for it.
pub fn receive(f: &Folders, file: &Path) -> bool {
    let name = file.file_name().map(|n| n.to_string_lossy().to_string()).unwrap_or_default();
    let ok = pack_name(&name) && fs::metadata(file).is_ok_and(|m| m.is_file() && m.len() < 600 << 20);
    let stamp = SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_millis());
    ok && fs::copy(file, f.inbox().join(format!("{stamp}-{name}"))).is_ok()
}

pub fn inbox(f: &Folders) -> Value {
    let mut l: Vec<_> = fs::read_dir(f.inbox()).into_iter().flatten().flatten().map(|e| e.path()).collect();
    l.sort();
    let mut out = vec![];
    for p in l.into_iter().take(20) {
        let n = p.file_name().unwrap_or_default().to_string_lossy().to_string();
        if pack_name(&n) {
            if let Ok(d) = fs::read(&p) {
                out.push(json!({ "name": n.split_once('-').map_or(n.as_str(), |x| x.1), "data": STANDARD.encode(d) }));
            }
        }
        let _ = fs::remove_file(&p);
    }
    out.into()
}

/// A finished pack goes to the Downloads folder. Gives the file.
/// A picture of a line that somebody wants to keep.
fn picture_name(n: &str) -> bool {
    n.strip_suffix(".png").is_some_and(|n| pack_name(&format!("{n}.lyrpack")))
}

pub fn give(f: &Folders, name: &str, data: &str) -> Result<PathBuf, String> {
    if !pack_name(name) && !picture_name(name) {
        return Err("That is not a name for a pack or a picture".into());
    }
    let to = f.downloads().join(name);
    put(&to, &STANDARD.decode(data).map_err(|e| e.to_string())?)?;
    Ok(to)
}

pub fn drop_files(folder: &Path, l: &Value) {
    for n in l.as_array().into_iter().flatten().filter_map(Value::as_str) {
        if crate::listen::plain(n, false) {
            let _ = fs::remove_file(folder.join(n));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mods_stay_in_their_folder() {
        let f = Path::new("/m");
        for bad in ["../x.js", "a/../../x.js", "/etc/passwd", "a/.git/config.txt", "x.exe", "a/x.sh", "C:\\x.js", "a//b.js", "a/b.js ", "nul:.js", ""]
        {
            assert!(mod_path(f, bad, true).is_err(), "{bad}");
        }
        for good in ["my-mod/mod.json", "my-mod/pictures/Sun 2.png"] {
            assert!(mod_path(f, good, false).is_ok(), "{good}");
        }
        assert!(mod_path(f, "my-mod", true).is_ok() && mod_path(f, "my-mod", false).is_err());
    }

    #[test]
    fn files_go_around() {
        let d = std::env::temp_dir().join(format!("lyrics-store-{}", std::process::id()));
        let go = |v: Value| files(&d, &v);
        go(json!({ "do": "write", "path": "a/mod.json", "data": STANDARD.encode("{}") })).unwrap();
        assert_eq!(go(json!({ "do": "list" })).unwrap()[0]["path"], "a/mod.json");
        assert_eq!(go(json!({ "do": "read", "path": "a/mod.json" })).unwrap(), STANDARD.encode("{}"));
        go(json!({ "do": "remove", "path": "a" })).unwrap();
        assert_eq!(go(json!({ "do": "list" })).unwrap().as_array().unwrap().len(), 0);
        let _ = fs::remove_dir_all(d);
    }

    #[test]
    fn packs_have_sane_names() {
        assert!(picture_name("Lyrics Paper Lanterns.png") && !picture_name("../x.png") && !picture_name("x.sh") && !picture_name(".png"));
        assert!(pack_name("Paper Rocket.lyrpack") && !pack_name("../x.lyrpack") && !pack_name("x.exe") && !pack_name("a\\b.lyrpack"));
    }
}
