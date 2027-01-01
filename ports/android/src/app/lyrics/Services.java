// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
package app.lyrics;

import java.util.LinkedHashMap;
import java.util.Map;

/** The music apps by the names of their packages. The page only wants to know: is this Spotify, or one it has no page for? */
final class Services {
    private Services() {}

    static final Map<String, String> APPS = new LinkedHashMap<>();
    static final Map<String, String> NAMES = new LinkedHashMap<>();
    static final Map<String, String> BROWSERS = new LinkedHashMap<>();

    private static void app(String pack, String key, String name) {
        APPS.put(pack, key);
        if (!NAMES.containsKey(key)) NAMES.put(key, name);
    }

    static {
        app("com.spotify.music", "spotify", "Spotify");
        app("com.spotify.lite", "spotify", "Spotify");
        app("com.apple.android.music", "music", "Apple Music");
        app("com.google.android.apps.youtube.music", "ytmusic", "YouTube Music");
        app("com.google.android.youtube", "youtube", "YouTube");
        app("com.aspiro.tidal", "tidal", "TIDAL");
        app("deezer.android.app", "deezer", "Deezer");
        app("com.amazon.mp3", "amazon", "Amazon Music");
        app("com.soundcloud.android", "soundcloud", "SoundCloud");
        app("com.qobuz.music", "qobuz", "Qobuz");
        app("com.pandora.android", "pandora", "Pandora");
        app("com.bandcamp.android", "bandcamp", "Bandcamp");
        BROWSERS.put("com.android.chrome", "Chrome");
        BROWSERS.put("org.mozilla.firefox", "Firefox");
        BROWSERS.put("com.sec.android.app.sbrowser", "Samsung Internet");
        BROWSERS.put("com.microsoft.emmx", "Edge");
        BROWSERS.put("com.brave.browser", "Brave");
        BROWSERS.put("com.opera.browser", "Opera");
        BROWSERS.put("com.vivaldi.browser", "Vivaldi");
        BROWSERS.put("com.duckduckgo.mobile.android", "DuckDuckGo");
    }

    /** A link to something in Spotify, and nothing else. Links come from other people, too. */
    static boolean spotifyLink(String u) {
        return u != null
                && (u.matches("spotify:(track|album|playlist|artist|episode):[A-Za-z0-9]{10,40}")
                        || (u.length() < 600 && u.matches("spotify:search:[A-Za-z0-9%\\-_.~!*'()]+")));
    }

    static boolean web(String u) {
        return u != null && u.length() < 4000 && u.matches("https?://[^\\s]+");
    }
}
