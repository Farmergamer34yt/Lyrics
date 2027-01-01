// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
package app.lyrics;

import android.content.ComponentName;
import android.content.Context;
import android.graphics.Bitmap;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.Handler;
import android.os.SystemClock;
import android.provider.Settings;
import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** What plays on this phone: every music app tells Android about it, and Android tells us. Lives on a thread of its own. */
final class Players {
    interface Soon {
        void changed();
    }

    private final Context context;
    private final MediaSessionManager sessions;
    private final ComponentName ears;
    private final Handler here;
    private final Soon soon;
    private final Map<MediaController, MediaController.Callback> watched = new LinkedHashMap<>();
    private MediaController last;
    private boolean watching;
    volatile boolean playing;

    /** The last few covers, by the name under which the page finds them. */
    final Map<String, byte[]> covers =
            new LinkedHashMap<String, byte[]>() {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, byte[]> e) {
                    return size() > 12;
                }
            };

    Players(Context c, Handler here, Soon soon) {
        context = c;
        this.here = here;
        this.soon = soon;
        sessions = (MediaSessionManager) c.getSystemService(Context.MEDIA_SESSION_SERVICE);
        ears = new ComponentName(c, Ears.class);
    }

    static boolean allowed(Context c) {
        String all = Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
        String me = new ComponentName(c, Ears.class).flattenToString();
        if (all == null) return false;
        for (String one : all.split(":")) {
            ComponentName n = ComponentName.unflattenFromString(one);
            if (n != null && n.flattenToString().equals(me)) return true;
        }
        return false;
    }

    private List<MediaController> all() {
        List<MediaController> out = new ArrayList<>();
        if (!allowed(context)) return out;
        try {
            for (MediaController m : sessions.getActiveSessions(ears)) {
                // (this window plays songs as well, and it knows those better)
                if (!context.getPackageName().equals(m.getPackageName())) out.add(m);
            }
            watch(out);
        } catch (SecurityException e) {
            // the person has just taken the access away
        }
        return out;
    }

    /** Tells the page right away when something begins, ends or changes, so that it does not have to wait for its next look. */
    private void watch(List<MediaController> now) {
        if (!watching) {
            watching = true;
            sessions.addOnActiveSessionsChangedListener(l -> soon.changed(), ears, here);
        }
        Set<Object> tokens = new HashSet<>();
        for (MediaController m : now) tokens.add(m.getSessionToken());
        List<MediaController> gone = new ArrayList<>();
        Set<Object> known = new HashSet<>();
        for (MediaController m : watched.keySet()) {
            if (tokens.contains(m.getSessionToken())) known.add(m.getSessionToken());
            else gone.add(m);
        }
        for (MediaController m : gone) m.unregisterCallback(watched.remove(m));
        for (MediaController m : now) {
            if (known.contains(m.getSessionToken())) continue;
            MediaController.Callback c =
                    new MediaController.Callback() {
                        @Override
                        public void onPlaybackStateChanged(PlaybackState s) {
                            soon.changed();
                        }

                        @Override
                        public void onMetadataChanged(MediaMetadata d) {
                            soon.changed();
                        }
                    };
            m.registerCallback(c, here);
            watched.put(m, c);
        }
    }

    static boolean plays(PlaybackState s) {
        if (s == null) return false;
        int k = s.getState();
        return k == PlaybackState.STATE_PLAYING || k == PlaybackState.STATE_FAST_FORWARDING || k == PlaybackState.STATE_REWINDING;
    }

    /** The higher, the better. Below zero: this player does not count. */
    static int rank(boolean linked, boolean only, boolean plays, boolean last) {
        return only && !linked ? -1 : (plays ? 4 : 0) + (linked ? 2 : 0) + (last ? 1 : 0);
    }

    private static String first(String... l) {
        for (String s : l) if (s != null && !s.trim().isEmpty()) return s.trim();
        return "";
    }

    private static String title(MediaMetadata d) {
        return d == null ? "" : first(d.getString(MediaMetadata.METADATA_KEY_TITLE), d.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE));
    }

    private static String artist(MediaMetadata d) {
        return first(
                d.getString(MediaMetadata.METADATA_KEY_ARTIST),
                d.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST),
                d.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE));
    }

    private String key(String pack) {
        String k = Services.APPS.get(pack);
        return k != null ? k : pack;
    }

    private String name(String pack) {
        String k = Services.APPS.get(pack), b = Services.BROWSERS.get(pack);
        if (k != null) return Services.NAMES.get(k);
        if (b != null) return b;
        try {
            return String.valueOf(context.getPackageManager().getApplicationLabel(context.getPackageManager().getApplicationInfo(pack, 0)));
        } catch (Exception e) {
            return "Another player";
        }
    }

    Object now(JSONObject wish) throws JSONException {
        JSONArray l = wish.optJSONArray("linked");
        Set<String> linked = new HashSet<>();
        for (int i = 0; l != null && i < l.length() && i < 40; i++) linked.add(l.optString(i));
        boolean only = wish.optBoolean("only");
        MediaController best = null;
        int high = -1;
        for (MediaController m : all()) {
            String p = m.getPackageName();
            if (title(m.getMetadata()).isEmpty()) continue;
            boolean mine = linked.contains(key(p)) || (Services.BROWSERS.containsKey(p) && linked.contains("browser"));
            int r = rank(mine, only, plays(m.getPlaybackState()), last != null && last.getSessionToken().equals(m.getSessionToken()));
            if (r > high) {
                high = r;
                best = m;
            }
        }
        last = best;
        playing = best != null && plays(best.getPlaybackState());
        if (best == null) return JSONObject.NULL;
        MediaMetadata d = best.getMetadata();
        PlaybackState s = best.getPlaybackState();
        long dur = Math.max(0, d.getLong(MediaMetadata.METADATA_KEY_DURATION));
        double pos = s == null ? 0 : where(s.getPosition(), s.getLastPositionUpdateTime(), s.getPlaybackSpeed(), playing, SystemClock.elapsedRealtime());
        if (dur > 0) pos = Math.min(pos, dur);
        String p = best.getPackageName();
        return new JSONObject()
                .put("state", playing ? "playing" : "paused")
                .put("title", title(d))
                .put("artist", artist(d))
                .put("cover", cover(d))
                .put("pos", Math.max(0, pos) / 1000)
                .put("dur", dur / 1000.0)
                .put("app", key(p))
                .put("name", name(p))
                .put("browser", Services.BROWSERS.containsKey(p) || p.equals("com.google.android.youtube"))
                .put("link", link(d));
    }

    /** Apps say now and then where they are, and how fast it goes on from there. */
    static double where(long pos, long at, float speed, boolean plays, long now) {
        return plays && at > 0 ? pos + (now - at) * (speed == 0 ? 1.0 : speed) : pos;
    }

    private static String link(MediaMetadata d) {
        String id = d.getString(MediaMetadata.METADATA_KEY_MEDIA_ID);
        return id != null && id.matches("spotify:track:[A-Za-z0-9]{10,40}") ? "https://open.spotify.com/track/" + id.substring(14) : "";
    }

    private String cover(MediaMetadata d) {
        String u =
                first(
                        d.getString(MediaMetadata.METADATA_KEY_ALBUM_ART_URI),
                        d.getString(MediaMetadata.METADATA_KEY_ART_URI),
                        d.getString(MediaMetadata.METADATA_KEY_DISPLAY_ICON_URI));
        if (u.startsWith("https://")) return u;
        Bitmap b = d.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
        if (b == null) b = d.getBitmap(MediaMetadata.METADATA_KEY_ART);
        if (b == null) b = d.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON);
        if (b == null || b.isRecycled()) return "";
        try {
            // (some covers live on the graphics card, where nobody can read them)
            Bitmap c = b.copy(Bitmap.Config.ARGB_8888, false);
            if (c == null) return "";
            long h = 1125899906842597L;
            for (int i = 0; i < 64; i++) h = 31 * h + c.getPixel((c.getWidth() - 1) * (i % 8) / 7, (c.getHeight() - 1) * (i / 8) / 7);
            String n = String.format("%016x", h);
            synchronized (covers) {
                if (!covers.containsKey(n)) {
                    float k = Math.min(1f, 640f / Math.max(c.getWidth(), c.getHeight()));
                    if (k < 1) c = Bitmap.createScaledBitmap(c, Math.max(1, Math.round(c.getWidth() * k)), Math.max(1, Math.round(c.getHeight() * k)), true);
                    ByteArrayOutputStream o = new ByteArrayOutputStream();
                    c.compress(Bitmap.CompressFormat.JPEG, 88, o);
                    covers.put(n, o.toByteArray());
                }
            }
            return "/cover/" + n;
        } catch (RuntimeException e) {
            return "";
        }
    }

    JSONArray list() throws JSONException {
        JSONArray out = new JSONArray();
        for (MediaController m : all()) {
            String p = m.getPackageName();
            MediaMetadata d = m.getMetadata();
            out.put(
                    new JSONObject()
                            .put("app", key(p))
                            .put("name", name(p))
                            .put("browser", Services.BROWSERS.containsKey(p))
                            .put("playing", plays(m.getPlaybackState()))
                            .put("title", title(d))
                            .put("artist", d == null ? "" : artist(d)));
        }
        return out;
    }

    void control(String what, double to) {
        if (last == null) return;
        MediaController.TransportControls c = last.getTransportControls();
        switch (what) {
            case "playpause":
                if (plays(last.getPlaybackState())) c.pause();
                else c.play();
                break;
            case "next":
                c.skipToNext();
                break;
            case "previous":
                c.skipToPrevious();
                break;
            case "seek":
                if (to >= 0 && to < 1e6) c.seekTo((long) (to * 1000));
                break;
            default:
        }
    }
}
