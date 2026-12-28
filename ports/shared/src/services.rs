// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The names of music services. Every system calls its players something else, and the page only wants to know: is this
//! Spotify, is this Apple Music, or is it something it has no page for?

/// What stands in the name of a program, of its window or of its address, and which service that is. The first match counts,
/// so the longer names come first ("music.youtube" before "youtube").
const WORDS: &[(&str, &str)] = &[
    ("spotify", "spotify"),
    ("applemusic", "music"),
    ("apple music", "music"),
    ("music.apple", "music"),
    ("itunes", "music"),
    // other programs that play from Apple Music
    ("cider", "music"),
    ("music.youtube", "ytmusic"),
    ("youtube music", "ytmusic"),
    ("youtube-music", "ytmusic"),
    ("youtube_music", "ytmusic"),
    ("youtubemusic", "ytmusic"),
    ("ytmusic", "ytmusic"),
    ("ytmdesktop", "ytmusic"),
    ("youtube", "youtube"),
    ("tidal", "tidal"),
    ("wimpmusic", "tidal"),
    ("deezer", "deezer"),
    ("amazonmusic", "amazon"),
    ("amazon music", "amazon"),
    ("amazon.music", "amazon"),
    ("music.amazon", "amazon"),
    ("soundcloud", "soundcloud"),
    ("qobuz", "qobuz"),
    ("pandora", "pandora"),
    ("bandcamp", "bandcamp"),
];

/// How people write the name of a service.
pub fn label(service: &str) -> Option<&'static str> {
    Some(match service {
        "spotify" => "Spotify",
        "music" => "Apple Music",
        "ytmusic" => "YouTube Music",
        "youtube" => "YouTube",
        "tidal" => "TIDAL",
        "deezer" => "Deezer",
        "amazon" => "Amazon Music",
        "soundcloud" => "SoundCloud",
        "qobuz" => "Qobuz",
        "pandora" => "Pandora",
        "bandcamp" => "Bandcamp",
        _ => return None,
    })
}

const BROWSERS: &[(&str, &str)] = &[
    ("msedge", "Edge"),
    ("microsoft-edge", "Edge"),
    ("microsoftedge", "Edge"),
    ("google-chrome", "Chrome"),
    ("chromium", "Chromium"),
    ("chrome", "Chrome"),
    ("firefox", "Firefox"),
    ("308046b0af4a39cb", "Firefox"), // (the name under which Firefox shows up on Windows)
    ("librewolf", "LibreWolf"),
    ("zen", "Zen"),
    ("brave", "Brave"),
    ("opera", "Opera"),
    ("vivaldi", "Vivaldi"),
    ("epiphany", "Web"),
];

/// "AppleInc.AppleMusicWin_nzyj5cx40ttqa!App", "Apple Music" and "https://music.apple.com/..." are all "music".
pub fn service(text: &str) -> Option<&'static str> {
    let t = text.to_lowercase();
    WORDS.iter().find(|w| t.contains(w.0)).map(|w| w.1)
}

/// The name of a browser, when it is one.
pub fn browser(id: &str) -> Option<&'static str> {
    let t = id.to_lowercase();
    BROWSERS.iter().find(|b| t.starts_with(b.0) || t.contains(&format!(".{}", b.0)) || t.contains(&format!("!{}", b.0))).map(|b| b.1)
}

/// A link to something in Spotify, and nothing else. Links come from other people, too.
pub fn spotify_link(u: &str) -> bool {
    let Some(rest) = u.strip_prefix("spotify:") else { return false };
    if let Some(words) = rest.strip_prefix("search:") {
        return words.len() < 600 && words.bytes().all(|b| b.is_ascii_alphanumeric() || b"%-_.~!*'()".contains(&b));
    }
    let mut p = rest.split(':');
    matches!(p.next(), Some("track" | "album" | "playlist" | "artist" | "episode"))
        && p.next().is_some_and(|i| (8..=40).contains(&i.len()) && i.bytes().all(|b| b.is_ascii_alphanumeric()))
        && p.next().is_none()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_name_finds_its_service() {
        for (id, want) in [
            ("Spotify.exe", Some("spotify")),
            ("SpotifyAB.SpotifyMusic_zpdnekdrzrea0!Spotify", Some("spotify")),
            ("AppleInc.AppleMusicWin_nzyj5cx40ttqa!App", Some("music")),
            ("com.squirrel.TIDAL.TIDAL", Some("tidal")),
            ("tidal-hifi", Some("tidal")),
            ("Deezer.62021768415AF_q7m17pa7q8kj0!Deezer.Music", Some("deezer")),
            ("AmazonMobileLLC.AmazonMusic_kc6t79cpj4tp0!AmazonMobileLLC.AmazonMusic", Some("amazon")),
            ("music.youtube.com-0C2E0F1B_xxxx!App", Some("ytmusic")),
            ("com.github.th_ch.youtube_music", Some("ytmusic")),
            ("https://www.youtube.com/watch?v=x", Some("youtube")),
            ("sh.cider.genten", Some("music")),
            ("Microsoft.ZuneMusic_8wekyb3d8bbwe!Microsoft.ZuneMusic", None),
            ("Chrome", None),
            ("vlc", None),
        ] {
            assert_eq!(service(id), want, "{id}");
            assert!(want.is_none_or(|w| label(w).is_some()));
        }
    }

    #[test]
    fn browsers() {
        assert_eq!(browser("308046B0AF4A39CB"), Some("Firefox"));
        assert_eq!(browser("MSEdge"), Some("Edge"));
        assert_eq!(browser("Chrome.UserData.Profile1"), Some("Chrome"));
        assert_eq!(browser("Microsoft.MicrosoftEdge.Stable_8wekyb3d8bbwe!App"), Some("Edge"));
        assert_eq!(browser("org.mozilla.firefox"), Some("Firefox"));
        assert_eq!(browser("Spotify.exe"), None);
    }

    #[test]
    fn only_links_to_spotify_get_through() {
        assert!(spotify_link("spotify:track:4uLU6hMCjMI75M1A2tKUQC"));
        assert!(spotify_link("spotify:search:one%20two"));
        for bad in [
            "spotify:track:x\" & calc",
            "https://open.spotify.com/",
            "spotify:user:me",
            "spotify:track:4uLU6hMCjMI75M1A2tKUQC:x",
            "file:///c:/x",
            "spotify:search:a b",
        ] {
            assert!(!spotify_link(bad), "{bad}");
        }
    }
}
