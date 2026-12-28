// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Gets the web view of the system onto the graphics card, and finds out what this computer has.
//!
//! WebKitGTK hands its pictures to the desktop inside of the memory of the card. With the closed NVIDIA driver that breaks
//! on some versions: the window stays empty, stands still, or the program ends with "Error 71". The usual advice switches
//! this way off, and then the processor draws everything, which is hopeless for a show like this. So we try the fast way
//! first and watch. A second process looks after the first one until it has drawn for a while. If it does not, the next
//! way gets its turn, and what works is remembered until a driver or WebKitGTK changes.
use lyrics_shared::{log, put, serde_json, wry};
use serde_json::{json, Value};
use std::fs;
use std::io::{BufRead, BufReader};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering::Relaxed};
use std::sync::{Arc, OnceLock};
use std::time::Duration;

/// what the first process gives back when it has drawn nothing
const NOTHING_DRAWN: i32 = 87;

static ALIVE: AtomicBool = AtomicBool::new(false);
static WAY: OnceLock<(PathBuf, String)> = OnceLock::new();

/// The version of the closed NVIDIA driver, if that is what is running. (The one with open kernel parts counts too.)
pub fn nvidia() -> Option<String> {
    fs::read_to_string("/sys/module/nvidia/version")
        .ok()
        .map(|v| v.trim().to_string())
        .or_else(|| Path::new("/proc/driver/nvidia/version").exists().then(|| "nvidia".into()))
}

/// The ways in the order in which they are tried.
fn ways(wayland: bool, x: bool) -> Vec<&'static str> {
    let mut l = vec!["card"];
    if wayland && x {
        l.push("x11");
    }
    l.push("safe");
    l
}

fn switches(way: &str, wayland: bool, nvidia: bool) -> Vec<(&'static str, &'static str)> {
    let mut l = vec![];
    if way == "safe" {
        l.push(("WEBKIT_DISABLE_DMABUF_RENDERER", "1"));
    }
    if way == "x11" {
        l.push(("GDK_BACKEND", "x11"));
    }
    // WebKitGTK does not say when a picture is finished in the way this driver wants to hear it. Then the desktop throws the
    // program out ("Error 71"). Without the new way both take the old one, which works and costs nothing
    if nvidia && wayland && way != "safe" {
        l.push(("__NV_DISABLE_EXPLICIT_SYNC", "1"));
    }
    l
}

fn read(f: &Path) -> Value {
    fs::read_to_string(f).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or(Value::Null)
}

fn write(f: &Path, v: Value) {
    let _ = put(f, v.to_string().as_bytes());
}

/// Lines that say that the window will stay empty.
fn hopeless(line: &str) -> bool {
    ["Error 71 (Protocol error)", "unable to construct a complete framebuffer", "Failed to create GBM buffer", "Could not create default EGL display"]
        .iter()
        .any(|b| line.contains(b))
}

/// Decides how WebKitGTK draws. Has to run before anything of GTK does. When the way is not proven yet, this process only
/// looks after the real one and never comes back.
pub fn prepare(data: &Path, wayland: bool) {
    let f = data.join("graphics.json");
    if let Ok(w) = std::env::var("LYRICS_TRY") {
        let _ = WAY.set((f, w));
        return;
    }
    // somebody knows better
    if ["WEBKIT_DISABLE_DMABUF_RENDERER", "WEBKIT_DISABLE_COMPOSITING_MODE", "LIBGL_ALWAYS_SOFTWARE"].iter().any(|n| std::env::var_os(n).is_some()) {
        let _ = WAY.set((PathBuf::new(), "given".into()));
        return;
    }
    let nv = nvidia();
    let x = std::env::var_os("DISPLAY").is_some();
    let list = ways(wayland, x);
    let key = format!("{} {} {}", wry::webview_version().unwrap_or_default(), nv.as_deref().unwrap_or("-"), if wayland { "wayland" } else { "x11" });
    let old = read(&f);
    let known = old["key"] == key.as_str();
    let mut i = if known { list.iter().position(|w| old["way"] == *w).unwrap_or(0) } else { 0 };
    let open = if known { old["open"].as_u64().unwrap_or(0) } else { 0 };
    if known && old["good"] == true {
        if open < 3 {
            write(&f, json!({ "key": key, "way": list[i], "good": true, "open": open + 1 }));
            for (k, v) in switches(list[i], wayland, nv.is_some()) {
                // SAFETY: nothing else runs yet
                unsafe { std::env::set_var(k, v) };
            }
            let _ = WAY.set((f, list[i].into()));
            return;
        }
        // it was good once, but the last three times it did not end the way it should
        i = (i + 1).min(list.len() - 1);
    }
    let me = std::env::current_exe().unwrap_or_else(|_| "lyrics".into());
    loop {
        let last = i + 1 == list.len();
        write(&f, json!({ "key": key, "way": list[i], "good": false, "open": 0 }));
        let mut c = Command::new(&me);
        c.args(std::env::args_os().skip(1)).env("LYRICS_TRY", list[i]).stderr(Stdio::piped());
        for (k, v) in switches(list[i], wayland, nv.is_some()) {
            c.env(k, v);
        }
        log(&format!("graphics: tries {}", list[i]));
        let Ok(mut c) = c.spawn() else { std::process::exit(1) };
        let bad = Arc::new(AtomicBool::new(false));
        let (b, pid) = (bad.clone(), c.id() as i32);
        let err = c.stderr.take();
        std::thread::spawn(move || {
            for l in err.into_iter().flat_map(|e| BufReader::new(e).lines()).map_while(Result::ok) {
                eprintln!("{l}");
                if !last && hopeless(&l) && !b.swap(true, Relaxed) {
                    std::thread::sleep(Duration::from_millis(300));
                    // SAFETY: our own child, and it has not been waited for as long as this pipe is open
                    unsafe { libc::kill(pid, libc::SIGTERM) };
                }
            }
        });
        let end = c.wait().ok();
        let good = read(&f)["good"] == true;
        if last || (end.is_some_and(|e| e.success()) && !bad.load(Relaxed)) || (good && !bad.load(Relaxed)) {
            std::process::exit(end.and_then(|e| e.code()).unwrap_or(0));
        }
        log(&format!("graphics: {} does not work here", list[i]));
        i += 1;
    }
}

/// The window is open. If nothing has been drawn after a while, this way does not work.
pub fn shown() {
    static ONCE: AtomicBool = AtomicBool::new(false);
    if std::env::var_os("LYRICS_TRY").is_none() || ONCE.swap(true, Relaxed) {
        return;
    }
    let wait = std::env::var("LYRICS_PATIENCE").ok().and_then(|v| v.parse().ok()).unwrap_or(14);
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_secs(wait));
        if !ALIVE.load(Relaxed) && !way().is_some_and(|w| w == "safe") {
            log("graphics: nothing was drawn");
            // (the thread that draws may stand still, so nobody is asked to clean up)
            // SAFETY: ends the process
            unsafe { libc::_exit(NOTHING_DRAWN) };
        }
    });
}

pub fn alive() {
    ALIVE.store(true, Relaxed);
    if let Some((f, w)) = WAY.get().filter(|w| !w.0.as_os_str().is_empty()) {
        let old = read(f);
        if old["good"] != true {
            write(f, json!({ "key": old["key"], "way": w, "good": true, "open": 1 }));
        }
    }
}

pub fn ended() {
    if let Some((f, w)) = WAY.get().filter(|w| !w.0.as_os_str().is_empty()) {
        let old = read(f);
        write(f, json!({ "key": old["key"], "way": w, "good": old["good"], "open": 0 }));
    }
}

pub fn forget(data: &Path) {
    let _ = fs::remove_file(data.join("graphics.json"));
}

pub fn way() -> Option<String> {
    WAY.get().map(|w| w.1.clone())
}

/// Has the process that draws the page opened a graphics card?
pub fn card_open() -> Option<bool> {
    let me = std::process::id().to_string();
    let mut found = None;
    for p in fs::read_dir("/proc").ok()?.flatten() {
        let d = p.path();
        // name (in brackets), state, parent
        let Ok(stat) = fs::read_to_string(d.join("stat")) else { continue };
        let Some((name, rest)) = stat.split_once('(').and_then(|x| x.1.rsplit_once(')')) else { continue };
        if !name.starts_with("WebKitWebP") || rest.split_whitespace().nth(1) != Some(&me) {
            continue;
        }
        let open = fs::read_dir(d.join("fd")).ok()?.flatten().filter_map(|f| fs::read_link(f.path()).ok()).any(|l| {
            let l = l.to_string_lossy().to_string();
            l.starts_with("/dev/dri/renderD") || (l.starts_with("/dev/nvidia") && l[11..].starts_with(|c: char| c.is_ascii_digit()))
        });
        found = Some(found.unwrap_or(false) || open);
    }
    found
}

/// The cards of this computer: name, memory in megabytes (0 when nobody says it) and driver.
pub fn cards() -> Vec<(String, u64, String)> {
    let mut l = vec![];
    let ids = ["/usr/share/hwdata/pci.ids", "/usr/share/misc/pci.ids"]
        .iter()
        .find_map(|f| fs::read(f).ok())
        .map(|b| String::from_utf8_lossy(&b).to_string())
        .unwrap_or_default();
    let mut dirs: Vec<PathBuf> = fs::read_dir("/sys/class/drm")
        .into_iter()
        .flatten()
        .flatten()
        .filter(|e| e.file_name().to_string_lossy().strip_prefix("card").is_some_and(|n| n.parse::<u32>().is_ok()))
        .map(|e| e.path().join("device"))
        .collect();
    dirs.sort();
    for d in dirs {
        let text = |n: &str| fs::read_to_string(d.join(n)).unwrap_or_default().trim().to_string();
        let driver = fs::read_link(d.join("driver")).ok().and_then(|p| p.file_name().map(|n| n.to_string_lossy().to_string())).unwrap_or_default();
        let (vendor, device) = (text("vendor"), text("device"));
        let place = d.canonicalize().ok().and_then(|p| p.file_name().map(|n| n.to_string_lossy().to_string())).unwrap_or_default();
        let name = fs::read_to_string(format!("/proc/driver/nvidia/gpus/{place}/information"))
            .ok()
            .and_then(|t| t.lines().find_map(|l| l.strip_prefix("Model:").map(|m| m.trim().to_string())))
            .or_else(|| name_of(&ids, vendor.trim_start_matches("0x"), device.trim_start_matches("0x")))
            .unwrap_or_else(|| format!("{vendor} {device}"));
        l.push((name, text("mem_info_vram_total").parse::<u64>().unwrap_or(0) >> 20, driver));
    }
    l
}

/// Looks a card up in the list that comes with every Linux: a line for the maker, and below it, one tab in, its things.
fn name_of(ids: &str, vendor: &str, device: &str) -> Option<String> {
    if vendor.is_empty() || device.is_empty() {
        return None;
    }
    let mut lines = ids.lines().skip_while(|l| !l.starts_with(vendor));
    let maker = lines.next()?.get(4..)?.trim();
    let short = match vendor {
        "10de" => "NVIDIA",
        "1002" => "AMD",
        "8086" => "Intel",
        _ => maker,
    };
    let thing = lines.take_while(|l| l.starts_with('\t') || l.starts_with('#')).find_map(|l| l.strip_prefix('\t')?.strip_prefix(device))?.trim();
    // "Navi 22 [Radeon RX 6700/6700 XT]": the name for people is in the brackets
    let nice = thing.rsplit_once('[').and_then(|(_, b)| b.strip_suffix(']')).unwrap_or(thing);
    Some(format!("{short} {nice}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_fast_way_comes_first() {
        assert_eq!(ways(true, true), ["card", "x11", "safe"]);
        assert_eq!(ways(true, false), ["card", "safe"]);
        assert_eq!(ways(false, true), ["card", "safe"]);
        // the switch that makes the processor draw is only for the last one
        for w in ["card", "x11"] {
            for nv in [true, false] {
                assert!(switches(w, true, nv).iter().all(|s| s.0 != "WEBKIT_DISABLE_DMABUF_RENDERER"));
                assert_eq!(switches(w, true, nv).iter().any(|s| s.0 == "__NV_DISABLE_EXPLICIT_SYNC"), nv);
            }
        }
        assert_eq!(switches("card", false, true), []);
        assert!(hopeless("Gdk-Message: 10:22:33.123: Error 71 (Protocol error) dispatching to Wayland display."));
        assert!(!hopeless("Gtk-WARNING: Theme parsing error"));
    }

    #[test]
    fn cards_have_names() {
        let ids = "# list\n1002  Advanced Micro Devices, Inc. [AMD/ATI]\n\t73df  Navi 22 [Radeon RX 6700/6700 XT]\n10de  NVIDIA Corporation\n\t2484  GA104 [GeForce RTX 3070]\n\t\t1043 8000  Some board\n\t2488  GA104 [GeForce RTX 3070 Lite Hash Rate]\n";
        assert_eq!(name_of(ids, "10de", "2484").unwrap(), "NVIDIA GeForce RTX 3070");
        assert_eq!(name_of(ids, "10de", "2488").unwrap(), "NVIDIA GeForce RTX 3070 Lite Hash Rate");
        assert_eq!(name_of(ids, "1002", "73df").unwrap(), "AMD Radeon RX 6700/6700 XT");
        assert!(name_of(ids, "10de", "ffff").is_none() && name_of(ids, "", "").is_none());
    }
}
