//! What is playing. On Linux nearly every player and every browser tells the session bus about it (MPRIS).
use dbus::arg::{prop_cast, PropMap, RefArg};
use dbus::blocking::stdintf::org_freedesktop_dbus::Properties;
use dbus::blocking::{Connection, Proxy};
use lyrics_shared::{log, Cover, Do, Players, Song};
use std::collections::HashMap;
use std::time::Duration;

const PLAYER: &str = "org.mpris.MediaPlayer2.Player";
const PREFIX: &str = "org.mpris.MediaPlayer2.";
const PATIENCE: Duration = Duration::from_millis(700);

#[derive(Default)]
pub struct Mpris {
    bus: Option<Connection>,
    /// the one that played last
    last: String,
    /// covers that lie on this computer, by their address
    covers: HashMap<String, Vec<u8>>,
}

fn short(bus: &str) -> String {
    // org.mpris.MediaPlayer2.chromium.instance1234 is just "chromium"
    bus.trim_start_matches(PREFIX).split('.').next().unwrap_or("app").to_lowercase()
}

/// Everything a player says about itself, as our song.
fn song(bus: &str, all: &PropMap) -> Option<(Song, String)> {
    let status = prop_cast::<String>(all, "PlaybackStatus")?;
    if status == "Stopped" {
        return None;
    }
    let meta = all.get("Metadata")?;
    let mut fields: HashMap<String, &dyn RefArg> = HashMap::new();
    let mut i = meta.0.as_iter()?;
    while let (Some(k), Some(v)) = (i.next(), i.next()) {
        fields.insert(k.as_str()?.to_string(), v);
    }
    let text = |k: &str| fields.get(k).and_then(|v| v.as_str().or_else(|| v.as_iter()?.next()?.as_str())).unwrap_or("").to_string();
    let list = |k: &str| -> String {
        let Some(v) = fields.get(k) else { return String::new() };
        // (a list of names, wrapped once or twice depending on the player)
        let mut out = vec![];
        fn dig<'a>(v: &'a dyn RefArg, out: &mut Vec<String>) {
            if let Some(s) = v.as_str() {
                out.push(s.to_string());
            } else if let Some(i) = v.as_iter() {
                i.for_each(|x| dig(x, out));
            }
        }
        dig(*v, &mut out);
        out.retain(|s| !s.is_empty());
        out.join(", ")
    };
    let number = |k: &str| {
        fields.get(k).and_then(|v| {
            v.as_i64().or_else(|| v.as_u64().map(|x| x as i64)).or_else(|| v.as_f64().map(|x| x as i64)).or_else(|| v.as_iter()?.next()?.as_i64())
        })
    };
    let title = text("xesam:title");
    if title.is_empty() {
        return None;
    }
    let artist = Some(list("xesam:artist")).filter(|a| !a.is_empty()).unwrap_or_else(|| list("xesam:albumArtist"));
    let art = text("mpris:artUrl");
    let pos = all.get("Position").and_then(|v| v.0.as_i64()).unwrap_or(0) as f64 / 1e6;
    let s = Song {
        playing: status == "Playing",
        title,
        artist,
        cover: if art.starts_with("https://") || art.starts_with("http://") { Cover::Address(art.clone()) } else { Cover::None },
        pos: pos.max(0.0),
        dur: number("mpris:length").unwrap_or(0).max(0) as f64 / 1e6,
        app: short(bus),
    };
    Some((s, art))
}

impl Mpris {
    fn connect(&mut self) -> bool {
        if self.bus.is_none() {
            self.bus = Connection::new_session().map_err(|e| log(&format!("session bus: {e}"))).ok();
        }
        self.bus.is_some()
    }

    fn names(&self) -> Vec<String> {
        let Some(b) = &self.bus else { return vec![] };
        let p = Proxy::new("org.freedesktop.DBus", "/org/freedesktop/DBus", PATIENCE, b);
        let r: Result<(Vec<String>,), _> = p.method_call("org.freedesktop.DBus", "ListNames", ());
        r.map(|l| l.0.into_iter().filter(|n| n.starts_with(PREFIX) && ours(n)).collect()).unwrap_or_default()
    }

    fn look(&self, name: &str) -> Option<(Song, String)> {
        let p = Proxy::new(name, "/org/mpris/MediaPlayer2", PATIENCE, self.bus.as_ref()?);
        let all: PropMap = p.get_all(PLAYER).ok()?;
        song(name, &all)
    }

    /// A cover on this computer: the page cannot read it by itself.
    fn cover(&mut self, address: &str) -> Cover {
        let Some(path) = address.strip_prefix("file://") else { return Cover::None };
        if let Some(d) = self.covers.get(address) {
            return Cover::Picture(d.clone());
        }
        let path = percent(path);
        let small = std::fs::metadata(&path).is_ok_and(|m| m.is_file() && m.len() < 12 << 20);
        match small.then(|| std::fs::read(&path).ok()).flatten() {
            Some(d) => {
                if self.covers.len() > 20 {
                    self.covers.clear();
                }
                self.covers.insert(address.into(), d.clone());
                Cover::Picture(d)
            }
            None => Cover::None,
        }
    }
}

/// Not the show itself, and not the helper that only repeats what others play.
fn ours(n: &str) -> bool {
    let s = short(n);
    s != "playerctld" && s != "lyrics" && !n.contains("WebKitWebProcess")
}

fn percent(s: &str) -> String {
    let b = s.as_bytes();
    let (mut out, mut i) = (vec![], 0);
    while i < b.len() {
        let hex = (b[i] == b'%').then(|| s.get(i + 1..i + 3).and_then(|h| u8::from_str_radix(h, 16).ok())).flatten();
        out.push(hex.unwrap_or(b[i]));
        i += if hex.is_some() { 3 } else { 1 };
    }
    String::from_utf8_lossy(&out).to_string()
}

impl Players for Mpris {
    fn now(&mut self) -> Option<Song> {
        if !self.connect() {
            return None;
        }
        let mut names = self.names();
        if names.is_empty() {
            // (the bus may have gone away and come back)
            let alive = self.bus.as_ref().is_some_and(|b| {
                let r: Result<(String,), _> = Proxy::new("org.freedesktop.DBus", "/", PATIENCE, b).method_call("org.freedesktop.DBus", "GetId", ());
                r.is_ok()
            });
            if !alive {
                self.bus = None;
            }
            return None;
        }
        // the one from before comes first, so that two players do not take turns
        names.sort_by_key(|n| *n != self.last);
        let mut best: Option<(String, Song, String)> = None;
        for n in names {
            let Some((s, art)) = self.look(&n) else { continue };
            let playing = s.playing;
            if best.as_ref().is_none_or(|b| playing && !b.1.playing) {
                best = Some((n, s, art));
            }
            if playing {
                break;
            }
        }
        let (n, mut s, art) = best?;
        self.last = n;
        if s.cover == Cover::None {
            s.cover = self.cover(&art);
        }
        Some(s)
    }

    fn control(&mut self, _: &str, what: Do) {
        if !self.connect() {
            return;
        }
        if self.last.is_empty() {
            self.now();
        }
        let Some(b) = &self.bus else { return };
        let p = Proxy::new(self.last.as_str(), "/org/mpris/MediaPlayer2", PATIENCE, b);
        let go = |m: &str| -> Result<(), dbus::Error> { p.method_call(PLAYER, m, ()) };
        let r = match what {
            Do::PlayPause => go("PlayPause"),
            Do::Next => go("Next"),
            Do::Previous => go("Previous"),
            Do::Seek(to) => {
                let all: PropMap = p.get_all(PLAYER).unwrap_or_default();
                let mut id = None;
                if let Some(mut i) = all.get("Metadata").and_then(|m| m.0.as_iter()) {
                    while let (Some(k), Some(v)) = (i.next(), i.next()) {
                        if k.as_str() == Some("mpris:trackid") {
                            id = v.as_str().or_else(|| v.as_iter()?.next()?.as_str()).map(str::to_string);
                        }
                    }
                }
                let us = (to * 1e6) as i64;
                match id.and_then(|i| dbus::Path::new(i).ok()) {
                    Some(track) => p.method_call(PLAYER, "SetPosition", (track, us)),
                    None => {
                        // without a name for the track only steps are possible
                        let pos = all.get("Position").and_then(|v| v.0.as_i64()).unwrap_or(0);
                        p.method_call(PLAYER, "Seek", (us - pos,))
                    }
                }
            }
        };
        if let Err(e) = r {
            log(&format!("{} {what:?}: {e}", self.last));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names() {
        assert_eq!(short("org.mpris.MediaPlayer2.chromium.instance99"), "chromium");
        assert!(!ours("org.mpris.MediaPlayer2.playerctld") && ours("org.mpris.MediaPlayer2.spotify"));
        assert_eq!(percent("/tmp/a%20b%C3%A9.png"), "/tmp/a bé.png");
    }
}
