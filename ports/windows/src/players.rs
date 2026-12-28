// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! What is playing. Windows knows it for every player and every browser that shows up in its media controls.
//!
//! Windows calls us when something changes, so between two changes nothing has to be asked and nothing has to be read again.
use crate::apps;
use lyrics_shared::{log, services, Cover, Do, Players, Seen, Song, Soon, Wish};
use std::sync::atomic::{AtomicBool, Ordering::Relaxed};
use std::sync::Arc;
use std::time::{Duration, Instant};
use windows::core::RuntimeType;
use windows::Foundation::TypedEventHandler;
use windows::Media::Control::{
    GlobalSystemMediaTransportControlsSession as Session, GlobalSystemMediaTransportControlsSessionManager as Manager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
};
use windows::Storage::Streams::{DataReader, IRandomAccessStreamReference, InputStreamOptions};
use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};
use windows::Win32::System::SystemInformation::GetSystemTimePreciseAsFileTime;
use windows_future::{AsyncStatus, IAsyncOperation};

const SECOND: f64 = 1e7; // Windows counts in tenths of a microsecond
/// Everything is read again after this time, for the case that a player forgets to say what has changed.
const TRUST: Duration = Duration::from_secs(5);

#[derive(Default)]
pub struct Controls {
    manager: Option<Manager>,
    list: Vec<One>,
    /// a player has come or gone
    moved: Arc<AtomicBool>,
    /// does Windows tell us about that?
    told: bool,
    seen: Option<Instant>,
    soon: Option<Soon>,
    /// the one that played last
    last: String,
}

/// One player.
struct One {
    id: String,
    app: String,
    name: String,
    browser: bool,
    s: Session,
    /// another song, and: play, pause or another place in the song
    song: Flag,
    state: Flag,
    tokens: [Option<i64>; 3],
    info: Option<Info>,
    time: Option<Time>,
    cover: Picture,
}

/// Something that Windows tells us about. Without that it has to be read again every time.
struct Flag {
    changed: Arc<AtomicBool>,
    told: bool,
    at: Option<Instant>,
}

#[derive(Clone)]
struct Info {
    title: String,
    artist: String,
    thumb: Option<IRandomAccessStreamReference>,
}

#[derive(Clone, Copy)]
struct Time {
    status: Status,
    pos: f64,
    dur: f64,
    rate: f64,
    seen: i64,
}

#[derive(Default)]
struct Picture {
    song: String,
    since: Option<Instant>,
    tries: u32,
    data: Option<Vec<u8>>,
}

/// Waits for an answer, but not forever: one player that hangs must not stop the show.
fn wait<T: RuntimeType + 'static>(op: windows::core::Result<IAsyncOperation<T>>, most: u64) -> Option<T> {
    let op = op.ok()?;
    let until = Instant::now() + Duration::from_millis(most);
    loop {
        match op.Status().ok()? {
            AsyncStatus::Completed => return op.GetResults().ok(),
            AsyncStatus::Started if Instant::now() < until => std::thread::sleep(Duration::from_millis(2)),
            AsyncStatus::Started => {
                let _ = op.Cancel();
                return None;
            }
            _ => return None,
        }
    }
}

/// A short name for a program that is none of the known services: "Microsoft.ZuneMusic_8wekyb3d8bbwe!Microsoft.ZuneMusic" is "zunemusic".
fn short(id: &str) -> String {
    let id = id.split('!').next().unwrap_or(id).split('_').next().unwrap_or(id).to_lowercase();
    id.trim_end_matches(".exe").rsplit(['\\', '.']).next().filter(|s| !s.is_empty()).unwrap_or("app").to_string()
}

/// Apple Music for Windows writes the artist and the album into one field, and it calls silence "Not Playing".
fn apple(title: &str, artist: &str) -> Option<(String, String)> {
    let artist = artist.split(" \u{2014} ").next().unwrap_or("").trim();
    if artist.is_empty() && matches!(title, "Not Playing" | "Connecting\u{2026}" | "Connecting...") {
        return None;
    }
    Some((title.to_string(), artist.to_string()))
}

/// Windows only says where the song was when something changed last. From there it is counted on.
fn where_now(pos: f64, seen: i64, now: i64, rate: f64, playing: bool, dur: f64) -> f64 {
    let gone = if playing && seen > 0 && now > seen { (now - seen) as f64 / SECOND * rate } else { 0.0 };
    // (a player that never says when, or that has been forgotten for hours, is taken by its word)
    let p = if gone < 6.0 * 3600.0 { pos + gone } else { pos };
    if dur > 0.0 {
        p.clamp(0.0, dur)
    } else {
        p.max(0.0)
    }
}

fn time() -> i64 {
    // SAFETY: only reads the clock
    let t = unsafe { GetSystemTimePreciseAsFileTime() };
    (t.dwHighDateTime as i64) << 32 | t.dwLowDateTime as i64
}

fn read(r: &IRandomAccessStreamReference) -> Option<Vec<u8>> {
    let s = wait(r.OpenReadAsync(), 700)?;
    let n = s.Size().ok()?.min(8 << 20) as u32;
    let d = DataReader::CreateDataReader(&s.GetInputStreamAt(0).ok()?).ok()?;
    d.SetInputStreamOptions(InputStreamOptions::Partial).ok()?;
    let op = d.LoadAsync(n).ok()?;
    let until = Instant::now() + Duration::from_millis(700);
    while op.Status().ok()? == AsyncStatus::Started && Instant::now() < until {
        std::thread::sleep(Duration::from_millis(2));
    }
    let got = op.GetResults().ok()?.min(n);
    let mut b = vec![0u8; got as usize];
    d.ReadBytes(&mut b).ok()?;
    (!b.is_empty()).then_some(b)
}

impl Flag {
    fn new(told: bool, changed: Arc<AtomicBool>) -> Flag {
        Flag { changed, told, at: None }
    }
    /// Has it to be read (again)?
    fn old(&mut self) -> bool {
        let old = self.changed.swap(false, Relaxed) || !self.told || self.at.is_none_or(|t| t.elapsed() > TRUST);
        if old {
            self.at = Some(Instant::now());
        }
        old
    }
}

impl One {
    fn new(id: String, s: Session, soon: Option<Soon>) -> One {
        let (song, state) = (Arc::new(AtomicBool::new(true)), Arc::new(AtomicBool::new(true)));
        let tell = |f: &Arc<AtomicBool>| {
            let (f, soon) = (f.clone(), soon.clone());
            move || {
                f.store(true, Relaxed);
                if let Some(s) = &soon {
                    s();
                }
            }
        };
        let (a, b, c) = (tell(&song), tell(&state), tell(&state));
        fn call(f: &impl Fn()) -> windows::core::Result<()> {
            f();
            Ok(())
        }
        let tokens = [
            s.MediaPropertiesChanged(&TypedEventHandler::new(move |_, _| call(&a))).ok(),
            s.PlaybackInfoChanged(&TypedEventHandler::new(move |_, _| call(&b))).ok(),
            s.TimelinePropertiesChanged(&TypedEventHandler::new(move |_, _| call(&c))).ok(),
        ];
        let browser = services::browser(&id);
        let mut service = services::service(&id);
        // (a page that was installed out of a browser as a program of its own only has a number there)
        let own = if service.is_none() && (browser.is_none() || id.contains("_crx_")) { apps::name_of(&id) } else { None };
        service = service.or_else(|| own.as_deref().and_then(services::service));
        One {
            app: service.map_or_else(|| browser.map_or_else(|| short(&id), str::to_lowercase), String::from),
            name: service.and_then(services::label).map(String::from).or(own).or(browser.map(String::from)).unwrap_or_else(|| capital(&short(&id))),
            browser: browser.is_some(),
            song: Flag::new(tokens[0].is_some(), song),
            state: Flag::new(tokens[1].is_some() && tokens[2].is_some(), state),
            tokens,
            info: None,
            time: None,
            cover: Picture::default(),
            id,
            s,
        }
    }

    fn time(&mut self) -> Option<Time> {
        if self.state.old() || self.time.is_none() {
            self.time = (|| {
                let i = self.s.GetPlaybackInfo().ok()?;
                let t = self.s.GetTimelineProperties().ok()?;
                let secs = |x: windows::core::Result<windows::Foundation::TimeSpan>| x.map(|x| x.Duration as f64 / SECOND).unwrap_or(0.0);
                Some(Time {
                    status: i.PlaybackStatus().ok()?,
                    pos: secs(t.Position()),
                    dur: (secs(t.EndTime()) - secs(t.StartTime())).max(0.0),
                    rate: i.PlaybackRate().and_then(|r| r.Value()).ok().filter(|r| *r > 0.0).unwrap_or(1.0),
                    seen: t.LastUpdatedTime().map(|x| x.UniversalTime).unwrap_or(0),
                })
            })();
        }
        self.time
    }

    fn playing(&mut self) -> bool {
        self.time().is_some_and(|t| t.status == Status::Playing)
    }

    fn info(&mut self) -> Option<&Info> {
        if self.song.old() || self.info.is_none() {
            let new = wait(self.s.TryGetMediaPropertiesAsync(), 900).and_then(|m| {
                let title = m.Title().ok()?.to_string();
                let artist = [m.Artist(), m.AlbumArtist()].into_iter().flatten().map(|a| a.to_string()).find(|a| !a.is_empty()).unwrap_or_default();
                let (title, artist) = if self.app == "music" { apple(&title, &artist)? } else { (title, artist) };
                (!title.is_empty()).then(|| Info { title, artist, thumb: m.Thumbnail().ok() })
            });
            // (an answer that did not come in time is not the end of the song. The next question tries again)
            if new.is_none() {
                self.song.at = None;
            }
            self.info = new;
        }
        self.info.as_ref()
    }

    fn song(&mut self) -> Option<Song> {
        let t = self.time()?;
        if t.status == Status::Closed || t.status == Status::Stopped {
            return None;
        }
        let i = self.info()?.clone();
        let song = format!("{}\n{}", i.title, i.artist);
        if self.cover.song != song {
            self.cover = Picture { song, since: Some(Instant::now()), ..Picture::default() };
        }
        // a cover often comes a moment after the title, and at first it may still be the old one
        let c = &mut self.cover;
        let age = c.since.map_or(0.0, |x| x.elapsed().as_secs_f64());
        if c.tries < 4 && age >= [0.0, 1.5, 4.0, 9.0][c.tries as usize] {
            c.tries += 1;
            if let Some(d) = i.thumb.as_ref().and_then(read) {
                c.data = Some(d);
            }
        }
        let playing = t.status == Status::Playing;
        Some(Song {
            playing,
            title: i.title,
            artist: i.artist,
            cover: c.data.clone().map_or(Cover::None, Cover::Picture),
            pos: where_now(t.pos, t.seen, time(), t.rate, playing, t.dur),
            dur: t.dur,
            app: self.app.clone(),
            name: self.name.clone(),
            browser: self.browser,
            link: String::new(),
        })
    }
}

impl Drop for One {
    fn drop(&mut self) {
        let [a, b, c] = self.tokens;
        a.map(|t| self.s.RemoveMediaPropertiesChanged(t));
        b.map(|t| self.s.RemovePlaybackInfoChanged(t));
        c.map(|t| self.s.RemoveTimelinePropertiesChanged(t));
    }
}

fn capital(s: &str) -> String {
    let mut c = s.chars();
    c.next().map_or(String::new(), |f| f.to_uppercase().chain(c).collect())
}

impl Controls {
    /// Brings the list of players up to date.
    fn refresh(&mut self) {
        if self.manager.is_none() {
            // SAFETY: this thread belongs to us
            unsafe {
                let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
            }
            self.manager = wait(Manager::RequestAsync(), 3000);
            let Some(m) = &self.manager else { return };
            let (moved, soon) = (self.moved.clone(), self.soon.clone());
            self.told = m
                .SessionsChanged(&TypedEventHandler::new(move |_, _| {
                    moved.store(true, Relaxed);
                    if let Some(s) = &soon {
                        s();
                    }
                    Ok(())
                }))
                .is_ok();
            self.seen = None;
        }
        let old = self.moved.swap(false, Relaxed) || self.seen.is_none_or(|t| t.elapsed() > if self.told { TRUST * 4 } else { Duration::ZERO });
        if !old {
            return;
        }
        let Some(new) = self.manager.as_ref().and_then(|m| m.GetSessions().ok()) else {
            self.manager = None;
            self.list.clear();
            return;
        };
        self.seen = Some(Instant::now());
        let new: Vec<_> = new
            .into_iter()
            .filter_map(|s| Some((s.SourceAppUserModelId().ok()?.to_string(), s)))
            // (not the show itself, when it plays the sound of a song from a pack)
            .filter(|s| short(&s.0) != "lyrics")
            .collect();
        // the same players as before: nothing to do. Otherwise all of them are looked at again, and only their covers are kept
        if self.told && new.len() == self.list.len() && new.iter().zip(&self.list).all(|(a, b)| a.0 == b.id && a.1 == b.s) {
            return;
        }
        let mut before: Vec<_> = self.list.drain(..).map(|mut o| (o.id.clone(), std::mem::take(&mut o.cover))).collect();
        self.list = new
            .into_iter()
            .map(|(id, s)| {
                let cover = before.iter().position(|b| b.0 == id).map(|i| before.swap_remove(i).1).unwrap_or_default();
                let mut o = One::new(id, s, self.soon.clone());
                o.cover = cover;
                o
            })
            .collect();
    }
}

impl Players for Controls {
    fn now(&mut self, wish: &Wish) -> Option<Song> {
        self.refresh();
        let last = self.last.clone();
        // the one that plays; when several do, the linked one, then the one from before; when none does, the one that was last
        let mut order: Vec<(u8, usize)> = self
            .list
            .iter_mut()
            .enumerate()
            .filter_map(|(i, o)| {
                let playing = o.playing();
                Some((wish.rank(&o.app, o.browser, playing, o.id == last)?, i))
            })
            .collect();
        order.sort_by_key(|x| std::cmp::Reverse(x.0));
        // (a player can say that it plays and still not know what)
        for (_, i) in order {
            if let Some(song) = self.list[i].song() {
                self.last = self.list[i].id.clone();
                return Some(song);
            }
        }
        None
    }

    fn control(&mut self, _: &str, what: Do) {
        self.refresh();
        let Some(o) = self.list.iter().find(|o| o.id == self.last).or(self.list.first()) else { return };
        let s = &o.s;
        let ok = wait(
            match what {
                Do::PlayPause => s.TryTogglePlayPauseAsync(),
                Do::Next => s.TrySkipNextAsync(),
                Do::Previous => s.TrySkipPreviousAsync(),
                Do::Seek(to) => s.TryChangePlaybackPositionAsync((to * SECOND) as i64),
            },
            900,
        );
        if ok != Some(true) {
            log(&format!("{} did not do {what:?}", o.id));
        }
    }

    fn all(&mut self) -> Vec<Seen> {
        self.refresh();
        self.list
            .iter_mut()
            .map(|o| {
                let playing = o.playing();
                let (title, artist) = o.info().map(|i| (i.title.clone(), i.artist.clone())).unwrap_or_default();
                Seen { app: o.app.clone(), name: o.name.clone(), browser: o.browser, playing, title, artist }
            })
            .collect()
    }

    fn watch(&mut self, soon: Soon) {
        self.soon = Some(soon);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names() {
        assert_eq!(short("Microsoft.ZuneMusic_8wekyb3d8bbwe!Microsoft.ZuneMusic"), "zunemusic");
        assert_eq!(short("foobar2000.exe"), "foobar2000");
        assert_eq!(short(r"C:\Programs\Lyrics.exe"), "lyrics");
        assert_eq!(short(""), "app");
    }

    #[test]
    fn apple_music_for_windows() {
        assert_eq!(apple("Paper City", "The Demo \u{2014} Neon Album"), Some(("Paper City".into(), "The Demo".into())));
        assert_eq!(apple("Paper City", "The Demo"), Some(("Paper City".into(), "The Demo".into())));
        assert_eq!(apple("Not Playing", ""), None);
    }

    #[test]
    fn the_song_goes_on_between_two_reports() {
        let t = 133_000_000_000_000_000;
        assert_eq!(where_now(10.0, t, t + 25_000_000, 1.0, true, 200.0), 12.5);
        assert_eq!(where_now(10.0, t, t + 25_000_000, 1.0, false, 200.0), 10.0);
        assert_eq!(where_now(10.0, 0, t, 1.0, true, 200.0), 10.0);
        assert_eq!(where_now(198.0, t, t + 90_000_000, 1.0, true, 200.0), 200.0);
    }
}
