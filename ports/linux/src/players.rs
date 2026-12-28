// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! What is playing. On Linux nearly every player and every browser tells the session bus about it (MPRIS).
use dbus::arg::{prop_cast, PropMap, RefArg};
use dbus::blocking::stdintf::org_freedesktop_dbus::Properties;
use dbus::blocking::{Connection, Proxy};
use dbus::message::MatchRule;
use lyrics_shared::{log, services, Cover, Do, Players, Seen, Song, Soon, Wish};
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
    /// how the players call themselves, by their name on the bus
    names: HashMap<String, (String, String)>,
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
        name: String::new(),
        browser: false,
        link: Some(text("xesam:url")).filter(|u| u.starts_with("https://")).unwrap_or_default(),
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

    fn look(&mut self, name: &str) -> Option<(Song, String)> {
        let (own, file) = self.called(name);
        let p = Proxy::new(name, "/org/mpris/MediaPlayer2", PATIENCE, self.bus.as_ref()?);
        let all: PropMap = p.get_all(PLAYER).ok()?;
        let (mut s, art) = song(name, &all)?;
        who(&mut s, &own, &file);
        Some((s, art))
    }

    /// What a player calls itself, and the name of its entry in the menu. It is asked once.
    fn called(&mut self, bus: &str) -> (String, String) {
        if let Some(n) = self.names.get(bus) {
            return n.clone();
        }
        let Some(b) = &self.bus else { return Default::default() };
        let p = Proxy::new(bus, "/org/mpris/MediaPlayer2", PATIENCE, b);
        let get = |k: &str| p.get::<String>("org.mpris.MediaPlayer2", k).unwrap_or_default();
        let n = (get("Identity"), get("DesktopEntry"));
        if self.names.len() > 60 {
            self.names.clear();
        }
        self.names.insert(bus.into(), n.clone());
        n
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

/// Which service it is. A browser says what it plays only by the address of the page.
fn who(s: &mut Song, own: &str, file: &str) {
    let browser = services::browser(&s.app).or_else(|| services::browser(file));
    let host = s.link.split('/').nth(2).unwrap_or("");
    let service = [s.app.as_str(), file, own, host].into_iter().find_map(services::service);
    s.browser = browser.is_some();
    s.name = service.and_then(services::label).map(String::from).unwrap_or_else(|| if own.is_empty() { s.app.clone() } else { own.into() });
    if let Some(x) = service {
        s.app = x.into();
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
    fn now(&mut self, wish: &Wish) -> Option<Song> {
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
        // the one that plays; when several do, the linked one, then the one from before, so that two players do not take turns
        names.sort_by_key(|n| *n != self.last);
        let mut best: Option<(u8, String, Song, String)> = None;
        for n in names {
            let Some((s, art)) = self.look(&n) else { continue };
            let Some(r) = wish.rank(&s.app, s.browser, s.playing, n == self.last) else { continue };
            if best.as_ref().is_none_or(|b| r > b.0) {
                best = Some((r, n, s, art));
            }
            // (nothing can be better than this)
            if r >= if wish.linked.is_empty() { 4 } else { 6 } {
                break;
            }
        }
        let (_, n, mut s, art) = best?;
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
            self.now(&Wish::default());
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

    fn all(&mut self) -> Vec<Seen> {
        if !self.connect() {
            return vec![];
        }
        let mut l = vec![];
        for n in self.names() {
            let s = match self.look(&n) {
                Some((s, _)) => s,
                // (open, but it does not play anything)
                None => {
                    let (own, file) = self.called(&n);
                    let mut s = Song { app: short(&n), ..Song::default() };
                    who(&mut s, &own, &file);
                    s
                }
            };
            l.push(Seen { app: s.app, name: s.name, browser: s.browser, playing: s.playing, title: s.title, artist: s.artist });
        }
        l
    }

    /// Listens on a line of its own, because this one waits for questions.
    fn watch(&mut self, soon: Soon) {
        let _ = std::thread::Builder::new().name("news of players".into()).spawn(move || loop {
            let r = (|| -> Result<(), dbus::Error> {
                let c = Connection::new_session()?;
                let changes = MatchRule::new_signal("org.freedesktop.DBus.Properties", "PropertiesChanged").with_path("/org/mpris/MediaPlayer2");
                let jumps = MatchRule::new_signal(PLAYER, "Seeked");
                for m in [changes, jumps] {
                    let soon = soon.clone();
                    c.add_match(m, move |(): (), _, _| {
                        soon();
                        true
                    })?;
                }
                loop {
                    c.process(Duration::from_secs(600))?;
                }
            })();
            if let Err(e) = r {
                log(&format!("news of players: {e}"));
            }
            std::thread::sleep(Duration::from_secs(20));
        });
    }

    /// Spotify plays a link when it is asked on the bus. The system would only open its page.
    fn link(&mut self, link: &str) -> bool {
        if link.starts_with("spotify:search:") || !self.connect() {
            return false;
        }
        let Some(n) = self.names().into_iter().find(|n| short(n) == "spotify") else { return false };
        let Some(b) = &self.bus else { return false };
        let r: Result<(), dbus::Error> = Proxy::new(n, "/org/mpris/MediaPlayer2", PATIENCE, b).method_call(PLAYER, "OpenUri", (link,));
        r.is_ok()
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

    #[test]
    fn services_by_program_and_by_page() {
        let get = |bus: &str, own: &str, file: &str, link: &str| {
            let mut s = Song { app: short(bus), link: link.into(), ..Song::default() };
            who(&mut s, own, file);
            (s.app, s.name, s.browser)
        };
        let is = |a: &str, n: &str, b| (a.to_string(), n.to_string(), b);
        assert_eq!(get("org.mpris.MediaPlayer2.spotify", "Spotify", "spotify", ""), is("spotify", "Spotify", false));
        assert_eq!(get("org.mpris.MediaPlayer2.tidal-hifi", "TIDAL Hi-Fi", "tidal-hifi", ""), is("tidal", "TIDAL", false));
        assert_eq!(
            get("org.mpris.MediaPlayer2.firefox.instance_1_9", "Mozilla Firefox", "firefox", "https://music.youtube.com/watch?v=spotify"),
            is("ytmusic", "YouTube Music", true)
        );
        assert_eq!(get("org.mpris.MediaPlayer2.chromium.instance7", "Chrome", "", ""), is("chromium", "Chrome", true));
        assert_eq!(get("org.mpris.MediaPlayer2.vlc", "VLC media player", "vlc", ""), is("vlc", "VLC media player", false));
    }
}
