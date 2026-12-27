//! What is playing. Windows knows it for every player and every browser that shows up in its media controls.
use lyrics_shared::{log, Cover, Do, Players, Song};
use std::time::{Duration, Instant};
use windows::core::RuntimeType;
use windows::Media::Control::{
    GlobalSystemMediaTransportControlsSession as Session, GlobalSystemMediaTransportControlsSessionManager as Manager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
};
use windows::Storage::Streams::{DataReader, IRandomAccessStreamReference, InputStreamOptions};
use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};
use windows::Win32::System::SystemInformation::GetSystemTimePreciseAsFileTime;
use windows_future::{AsyncStatus, IAsyncOperation};

const SECOND: f64 = 1e7; // Windows counts in tenths of a microsecond

#[derive(Default)]
pub struct Controls {
    all: Option<Manager>,
    /// the one that played last
    last: String,
    cover: Picture,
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

/// "Spotify.exe" and "SpotifyAB.SpotifyMusic_zpdnekdrzrea0!Spotify" are both just "spotify".
fn short(id: &str) -> String {
    let s = id.rsplit('!').next().unwrap_or(id).to_lowercase();
    let s = s.trim_end_matches(".exe").rsplit(['\\', '.']).next().unwrap_or("app").to_string();
    // the name under which Firefox shows up
    if s == "308046b0af4a39cb" {
        "firefox".into()
    } else {
        s
    }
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

impl Controls {
    fn sessions(&mut self) -> Vec<(String, Session)> {
        if self.all.is_none() {
            // SAFETY: this thread belongs to us
            unsafe {
                let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
            }
            self.all = wait(Manager::RequestAsync(), 3000);
        }
        let l = self.all.as_ref().and_then(|m| m.GetSessions().ok());
        if l.is_none() {
            self.all = None;
        }
        l.into_iter()
            .flatten()
            .filter_map(|s| Some((s.SourceAppUserModelId().ok()?.to_string(), s)))
            // (not the show itself, when it plays the sound of a song from a pack)
            .filter(|s| short(&s.0) != "lyrics")
            .collect()
    }

    fn playing(s: &Session) -> bool {
        s.GetPlaybackInfo().and_then(|i| i.PlaybackStatus()).is_ok_and(|x| x == Status::Playing)
    }

    fn look(&mut self, id: &str, s: &Session) -> Option<Song> {
        let i = s.GetPlaybackInfo().ok()?;
        let status = i.PlaybackStatus().ok()?;
        if status == Status::Closed || status == Status::Stopped {
            return None;
        }
        let m = wait(s.TryGetMediaPropertiesAsync(), 900)?;
        let title = m.Title().ok()?.to_string();
        if title.is_empty() {
            return None;
        }
        let artist = [m.Artist(), m.AlbumArtist()].into_iter().flatten().map(|a| a.to_string()).find(|a| !a.is_empty()).unwrap_or_default();
        let t = s.GetTimelineProperties().ok()?;
        let secs = |x: windows::core::Result<windows::Foundation::TimeSpan>| x.map(|x| x.Duration as f64 / SECOND).unwrap_or(0.0);
        let dur = (secs(t.EndTime()) - secs(t.StartTime())).max(0.0);
        let playing = status == Status::Playing;
        let rate = i.PlaybackRate().and_then(|r| r.Value()).ok().filter(|r| *r > 0.0).unwrap_or(1.0);
        let seen = t.LastUpdatedTime().map(|x| x.UniversalTime).unwrap_or(0);
        let song = format!("{title}\n{artist}");
        if self.cover.song != song {
            self.cover = Picture { song, since: Some(Instant::now()), ..Picture::default() };
        }
        // a cover often comes a moment after the title, and at first it may still be the old one
        let c = &mut self.cover;
        let age = c.since.map_or(0.0, |x| x.elapsed().as_secs_f64());
        if c.tries < 4 && age >= [0.0, 1.5, 4.0, 9.0][c.tries as usize] {
            c.tries += 1;
            if let Some(d) = m.Thumbnail().ok().as_ref().and_then(read) {
                c.data = Some(d);
            }
        }
        Some(Song {
            playing,
            title,
            artist,
            cover: c.data.clone().map_or(Cover::None, Cover::Picture),
            pos: where_now(secs(t.Position()), seen, time(), rate, playing, dur),
            dur,
            app: short(id),
        })
    }
}

impl Players for Controls {
    fn now(&mut self) -> Option<Song> {
        let l = self.sessions();
        let last = self.last.clone();
        // the one that plays; when several do, the one from before; when none does, the one that was last
        let i = l
            .iter()
            .position(|s| s.0 == last && Self::playing(&s.1))
            .or_else(|| l.iter().position(|s| Self::playing(&s.1)))
            .or_else(|| l.iter().position(|s| s.0 == last))
            .or(if l.is_empty() { None } else { Some(0) })?;
        let (id, s) = &l[i];
        let song = self.look(id, s)?;
        self.last = id.clone();
        Some(song)
    }

    fn control(&mut self, _: &str, what: Do) {
        let l = self.sessions();
        let Some((id, s)) = l.iter().find(|s| s.0 == self.last).or(l.first()) else { return };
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
            log(&format!("{id} did not do {what:?}"));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names() {
        assert_eq!(short("Spotify.exe"), "spotify");
        assert_eq!(short("SpotifyAB.SpotifyMusic_zpdnekdrzrea0!Spotify"), "spotify");
        assert_eq!(short("308046B0AF4A39CB"), "firefox");
        assert_eq!(short("Chrome"), "chrome");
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
