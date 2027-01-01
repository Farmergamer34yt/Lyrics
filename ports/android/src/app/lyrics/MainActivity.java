// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
package app.lyrics;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.ActivityManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.util.Log;
import android.util.Rational;
import android.view.Display;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** The window around the page: it shows web/, answers what the page asks, and keeps the words in sight when another app is in front. */
public class MainActivity extends Activity {
    static final String TAG = "Lyrics";
    /** What this program answers. The page takes care of everything that is not in this list. */
    static final String[] OPS = {
        "now", "player", "players", "services", "openApp", "playLink", "door", "open", "copy", "paste", "window", "give", "inbox", "update", "awake", "allow"
    };

    private static WeakReference<MainActivity> shown = new WeakReference<>(null);

    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService side = Executors.newCachedThreadPool();
    private final List<JSONObject> inbox = new ArrayList<>();
    private volatile String key = "";
    private HandlerThread thread;
    private Handler ask;
    private Players players;
    private Page page;
    private Update update;
    private SharedPreferences kept;
    private FrameLayout root;
    private WebView web;
    private ValueCallback<Uri[]> files;
    private PermissionRequest sound;
    private boolean bars, small, seen;

    // ----- begin and end

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        shown = new WeakReference<>(this);
        kept = getSharedPreferences("window", MODE_PRIVATE);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        thread = new HandlerThread("players");
        thread.start();
        ask = new Handler(thread.getLooper());
        players = new Players(getApplicationContext(), ask, () -> js("window.__nowSoon&&window.__nowSoon()"));
        page = new Page(getAssets(), players.covers);
        update = new Update(getApplicationContext(), getString(R.string.repo), version());
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(13, 7, 20));
        setContentView(root);
        screen();
        open();
        took(getIntent());
    }

    private String version() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "0";
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void open() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(13, 7, 20));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setSupportZoom(false);
        s.setTextZoom(100); // (the show measures its words itself)
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.addJavascriptInterface(new Port(), "LyricsPort");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(Page.HOME);
    }

    @Override
    protected void onStart() {
        super.onStart();
        seen = true;
        web.onResume();
        state();
    }

    @Override
    protected void onStop() {
        super.onStop();
        seen = false;
        // Nobody looks: the page rests. Only a song that it plays itself goes on
        web.evaluateJavascript("(window.__sounds&&window.__sounds())?1:0", v -> {
            // (the answer takes a moment, and the person may be back by then)
            if (!"1".equals(v) && !seen && !isDestroyed()) web.onPause();
        });
    }

    @Override
    protected void onDestroy() {
        root.removeAllViews();
        web.destroy();
        thread.quitSafely();
        side.shutdown();
        super.onDestroy();
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        took(i);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.__back&&window.__back())?1:0", v -> {
            if (!"1".equals(v)) moveTaskToBack(true);
        });
    }

    // ----- the screen: all of it for the show, with the bars of the system while a menu is open

    private void screen() {
        WindowManager.LayoutParams a = getWindow().getAttributes();
        // the part next to the camera belongs to the picture, too (Android 9)
        set(a, "layoutInDisplayCutoutMode", 1);
        // the fastest way this screen can go at its full size
        Display d = getWindowManager().getDefaultDisplay();
        Display.Mode now = d.getMode(), best = now;
        for (Display.Mode m : d.getSupportedModes()) {
            if (m.getPhysicalWidth() == now.getPhysicalWidth() && m.getPhysicalHeight() == now.getPhysicalHeight() && m.getRefreshRate() > best.getRefreshRate() + 1) best = m;
        }
        a.preferredDisplayModeId = best.getModeId();
        getWindow().setAttributes(a);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        // while the bars can be seen the page keeps clear of them
        root.setOnApplyWindowInsetsListener((v, i) -> {
            if (bars && !small) v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(), i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom());
            else v.setPadding(0, 0, 0, 0);
            return i;
        });
        bars();
    }

    @SuppressWarnings("deprecation")
    private void bars() {
        int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN;
        if (!bars) f |= View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
        getWindow().getDecorView().setSystemUiVisibility(f);
        root.setBackgroundColor(bars ? Color.rgb(23, 17, 29) : Color.rgb(13, 7, 20));
        root.requestApplyInsets();
    }

    @Override
    public void onWindowFocusChanged(boolean on) {
        super.onWindowFocusChanged(on);
        if (on) bars();
    }

    private static void set(Object o, String field, int v) {
        try {
            o.getClass().getField(field).setInt(o, v);
        } catch (ReflectiveOperationException e) {
            // this Android does not know it yet
        }
    }

    // ----- the small window over other apps

    /** Newer Android goes into the small window by itself, and smoothly. Older versions wait for onUserLeaveHint. */
    private Object shape() throws ReflectiveOperationException {
        Class<?> c = Class.forName("android.app.PictureInPictureParams$Builder");
        Object b = c.getConstructor().newInstance();
        c.getMethod("setAspectRatio", Rational.class).invoke(b, new Rational(16, 9));
        if (Build.VERSION.SDK_INT >= 31) {
            c.getMethod("setAutoEnterEnabled", boolean.class).invoke(b, floats());
            c.getMethod("setSeamlessResizeEnabled", boolean.class).invoke(b, true);
        }
        return c.getMethod("build").invoke(b);
    }

    private boolean canFloat() {
        return getPackageManager().hasSystemFeature("android.software.picture_in_picture");
    }

    private boolean floats() {
        return kept.getBoolean("float", true) && players.playing && canFloat();
    }

    private void prepareFloat() {
        if (Build.VERSION.SDK_INT < 31 || !canFloat()) return;
        try {
            Object p = shape();
            Activity.class.getMethod("setPictureInPictureParams", p.getClass()).invoke(this, p);
        } catch (ReflectiveOperationException | RuntimeException e) {
            Log.w(TAG, "no small window", e);
        }
    }

    private void goFloat() {
        if (!canFloat()) {
            js("window.__toast&&window.__toast('This phone has no small windows',2600)");
            return;
        }
        try {
            Object p = shape();
            Object ok = Activity.class.getMethod("enterPictureInPictureMode", p.getClass()).invoke(this, p);
            if (!Boolean.TRUE.equals(ok)) js("window.__toast&&window.__toast('Allow Picture in picture for Lyrics in the settings of the phone',4000)");
        } catch (ReflectiveOperationException | RuntimeException e) {
            Log.w(TAG, "no small window", e);
        }
    }

    @Override
    protected void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (Build.VERSION.SDK_INT < 31 && floats() && files == null && sound == null) goFloat();
    }

    // (Android 8 and later. The files to build with may be older than that, so there is no @Override)
    public void onPictureInPictureModeChanged(boolean on, Configuration c) {
        small = on;
        js("window.__small&&window.__small(" + on + ")");
        bars();
    }

    // ----- the page

    private final class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!Page.HOST.equals(u.getHost())) return null;
            String path = u.getPath() == null ? "/" : u.getPath(), start = null;
            // the page itself, and not something that the page asks for: only then there is a key
            if (r.isForMainFrame()) {
                key = key();
                start = start(key);
            }
            return page.answer(path, r.getRequestHeaders().get("Range"), start);
        }

        // (Android 7 and later, like onRenderProcessGone below)
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (Page.HOST.equals(u.getHost())) return false;
            if (r.isForMainFrame() && r.hasGesture() && Services.web(u.toString())) browse(u.toString());
            return true;
        }

        // (when the phone runs out of memory it may end the part that draws. Then it begins again instead of leaving a white window)
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            root.removeAllViews();
            v.destroy();
            open();
            return true;
        }
    }

    private String start(String key) {
        try (InputStream in = getAssets().open("bridge.js")) {
            ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo();
            ((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(m);
            JSONObject g = new JSONObject().put("cards", new JSONArray()).put("hz", Math.round(getWindowManager().getDefaultDisplay().getRefreshRate())).put("memory", m.totalMem >> 20);
            return new String(Page.all(in), StandardCharsets.UTF_8).replace("%KEY%", key).replace("%OPS%", new JSONArray(java.util.Arrays.asList(OPS)).toString()).replace("%GRAPHICS%", g.toString());
        } catch (IOException | JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String key() {
        byte[] b = new byte[24];
        new SecureRandom().nextBytes(b);
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(String.format("%02x", x));
        return s.toString();
    }

    private final class Chrome extends WebChromeClient {
        @Override
        public boolean onConsoleMessage(ConsoleMessage m) {
            if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Log.e(TAG, "page: " + m.message() + " (" + m.lineNumber() + ")");
            return true;
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> back, FileChooserParams p) {
            if (files != null) files.onReceiveValue(null);
            files = back;
            // (the names of our own files mean nothing to Android, so every file can be chosen and the page looks at it)
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
            if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try {
                startActivityForResult(i, 1);
            } catch (RuntimeException e) {
                files = null;
                return false;
            }
            return true;
        }

        @Override
        public void onPermissionRequest(PermissionRequest r) {
            main.post(() -> {
                boolean mic = false;
                for (String w : r.getResources()) mic |= PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(w);
                if (!mic || !Page.HOST.equals(r.getOrigin().getHost())) {
                    r.deny();
                } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    r.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                } else {
                    sound = r;
                    requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, 2);
                }
            });
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] got) {
        PermissionRequest r = sound;
        sound = null;
        if (r == null) return;
        if (got.length > 0 && got[0] == PackageManager.PERMISSION_GRANTED) r.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else r.deny();
    }

    @Override
    protected void onActivityResult(int code, int result, Intent i) {
        if (code != 1 || files == null) return;
        List<Uri> l = new ArrayList<>();
        if (result == RESULT_OK && i != null) {
            ClipData c = i.getClipData();
            for (int n = 0; c != null && n < c.getItemCount(); n++) l.add(c.getItemAt(n).getUri());
            if (c == null && i.getData() != null) l.add(i.getData());
        }
        files.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0]));
        files = null;
    }

    // ----- what the page asks

    private void js(String code) {
        main.post(() -> {
            if (!isDestroyed()) web.evaluateJavascript(code, null);
        });
    }

    static void say(String text) {
        MainActivity a = shown.get();
        if (a != null) a.js("window.__toast&&window.__toast(" + quoted(text) + ",6000)");
    }

    /** A value as JavaScript, safe to put into a script. */
    static String quoted(Object v) {
        String s = v instanceof JSONObject || v instanceof JSONArray ? v.toString() : v instanceof String ? JSONObject.quote((String) v) : String.valueOf(v);
        return s.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029").replace("</", "<\\/");
    }

    private void reply(long id, boolean good, Object v) {
        js("window.__lyricsReply(" + id + "," + good + "," + quoted(v == null ? JSONObject.NULL : v) + ")");
    }

    private interface Job {
        Object run() throws Exception;
    }

    private void job(java.util.concurrent.Executor on, long id, Job j) {
        on.execute(() -> {
            try {
                reply(id, true, j.run());
            } catch (Exception e) {
                reply(id, false, e.getMessage() == null ? e.toString() : e.getMessage());
            }
        });
    }

    private final class Port {
        /** Only messages with the right key count. (This runs on a thread of the web view.) */
        @JavascriptInterface
        public void post(String text) {
            try {
                JSONObject m = new JSONObject(text);
                String k = key;
                if (k.isEmpty() || !MessageDigest.isEqual(k.getBytes(StandardCharsets.UTF_8), m.optString("k").getBytes(StandardCharsets.UTF_8))) return;
                JSONObject d = m.optJSONObject("d");
                answer(m.getLong("id"), m.getString("op"), d == null ? new JSONObject() : d);
            } catch (JSONException e) {
                // nothing that we have sent
            }
        }
    }

    private void answer(long id, String op, JSONObject d) {
        java.util.concurrent.Executor calm = ask::post, here = main::post;
        switch (op) {
            case "now":
                job(calm, id, () -> {
                    boolean was = players.playing;
                    Object o = players.now(d);
                    if (was != players.playing) main.post(this::prepareFloat);
                    return o;
                });
                break;
            case "players":
                job(calm, id, players::list);
                break;
            case "player":
                job(calm, id, () -> {
                    players.control(d.optString("do"), d.optDouble("to", -1));
                    return "";
                });
                break;
            case "services":
                job(side, id, () -> {
                    JSONArray l = new JSONArray();
                    for (String p : Services.APPS.keySet()) if (getPackageManager().getLaunchIntentForPackage(p) != null) l.put(Services.APPS.get(p));
                    return l;
                });
                break;
            case "openApp":
                job(here, id, () -> {
                    for (String p : Services.APPS.keySet()) {
                        Intent i = Services.APPS.get(p).equals(d.optString("app")) ? getPackageManager().getLaunchIntentForPackage(p) : null;
                        if (i == null) continue;
                        startActivity(i);
                        return true;
                    }
                    return false;
                });
                break;
            case "playLink":
                job(here, id, () -> {
                    String u = d.optString("uri");
                    if (!Services.spotifyLink(u)) throw new IOException("that is not a link to Spotify");
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)));
                    return "";
                });
                break;
            case "door":
                job(side, id, () -> {
                    String q = Door.open(d.optString("do"));
                    // (the sign-in was in the browser: back to the front, where the person wants to be)
                    if (!q.isEmpty()) main.post(() -> startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)));
                    return q;
                });
                break;
            case "open":
                job(here, id, () -> {
                    if (Services.web(d.optString("url"))) browse(d.optString("url"));
                    return "";
                });
                break;
            case "copy":
                job(here, id, () -> {
                    ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Lyrics", d.optString("text")));
                    return "";
                });
                break;
            case "paste":
                job(here, id, () -> {
                    ClipData c = ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip();
                    String t = c == null || c.getItemCount() == 0 ? "" : String.valueOf(c.getItemAt(0).coerceToText(this));
                    return t.length() > 4000 ? t.substring(0, 4000) : t;
                });
                break;
            case "give":
                job(side, id, () -> give(d.optString("name"), Base64.decode(d.optString("data"), Base64.DEFAULT)));
                break;
            case "inbox":
                job(here, id, () -> {
                    JSONArray l = new JSONArray(inbox);
                    inbox.clear();
                    return l;
                });
                break;
            case "update":
                job(side, id, () -> {
                    switch (d.optString("do")) {
                        case "how":
                            return update.how();
                        case "get":
                            update.get(d.optString("v"));
                            return "";
                        case "stop":
                            update.stop();
                            return "";
                        case "install":
                            update.install();
                            return "";
                        default:
                            return update.state();
                    }
                });
                break;
            case "awake":
                job(here, id, () -> {
                    if (d.optBoolean("on")) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    return "";
                });
                break;
            case "allow":
                job(here, id, () -> {
                    allow();
                    return "";
                });
                break;
            case "window":
                job(here, id, () -> {
                    act(d.optString("do"));
                    return "";
                });
                break;
            case "alive":
                // (the test on GitHub waits for this line)
                Log.i(TAG, "alive: the page draws");
                reply(id, true, "");
                main.post(this::state);
                break;
            default:
                reply(id, false, op + " is not known here");
        }
    }

    private void act(String w) {
        switch (w) {
            case "mini":
                goFloat();
                break;
            case "float":
                kept.edit().putBoolean("float", !kept.getBoolean("float", true)).apply();
                prepareFloat();
                state();
                break;
            case "bars":
            case "nobars":
                bars = w.equals("bars");
                bars();
                break;
            case "app":
                // the page of this app in the settings of the phone
                startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
                break;
            case "hide":
            case "close":
                moveTaskToBack(true);
                break;
            case "state":
                state();
                break;
            default:
        }
    }

    /** Tells the page what is switched on. The page shows a switch for everything that is named here. */
    private void state() {
        try {
            JSONObject o =
                    new JSONObject()
                            .put("ears", Players.allowed(this))
                            .put("sdk", Build.VERSION.SDK_INT)
                            .put("version", version())
                            .put("engine", JSONObject.NULL);
            if (canFloat()) o.put("float", kept.getBoolean("float", true));
            js("window.__shell&&window.__shell(" + quoted(o) + ")");
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    /** The page of the phone where the person lets Lyrics see what plays. */
    private void allow() {
        String me = new ComponentName(this, Ears.class).flattenToString();
        if (Build.VERSION.SDK_INT >= 30) {
            try {
                startActivity(new Intent("android.settings.NOTIFICATION_LISTENER_DETAIL_SETTINGS").putExtra("android.provider.extra.NOTIFICATION_LISTENER_COMPONENT_NAME", me));
                return;
            } catch (RuntimeException e) {
                // some makers have left this page out
            }
        }
        startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS").putExtra(":settings:fragment_args_key", me));
    }

    private void browse(String u) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (RuntimeException e) {
            js("window.__toast&&window.__toast('There is no app for this link',2600)");
        }
    }

    // ----- files from others, and files for others

    private void took(Intent i) {
        if (i == null || i.getAction() == null) return;
        String a = i.getAction();
        Uri u = Intent.ACTION_VIEW.equals(a) ? i.getData() : Intent.ACTION_SEND.equals(a) ? (Uri) i.getParcelableExtra(Intent.EXTRA_STREAM) : null;
        String text = Intent.ACTION_SEND.equals(a) ? i.getStringExtra(Intent.EXTRA_TEXT) : null;
        if (a.equals("app.lyrics.PAGE") && i.getStringExtra("page") != null) {
            String p = i.getStringExtra("page");
            if (p.matches("[A-Za-z ]{2,20}")) later("window.__page&&window.__page(" + quoted(p) + ")");
        }
        if (u != null && "content".equals(u.getScheme())) {
            side.execute(() -> {
                try {
                    String name = name(u);
                    byte[] d = Page.all(getContentResolver().openInputStream(u));
                    // (songs with music in them can be large, but not that large)
                    if (d.length > 200_000_000) throw new IOException("too large");
                    JSONObject o = new JSONObject().put("name", name).put("data", Base64.encodeToString(d, Base64.NO_WRAP));
                    main.post(() -> {
                        inbox.add(o);
                        js("window.__inbox&&window.__inbox()");
                    });
                } catch (IOException | JSONException | RuntimeException e) {
                    js("window.__toast&&window.__toast('That file cannot be opened',3000)");
                }
            });
        } else if (text != null) {
            later("window.__shared&&window.__shared(" + quoted(text.length() > 2000 ? text.substring(0, 2000) : text) + ")");
        }
        setIntent(new Intent());
    }

    /** The page may only just be loading: once it is there. */
    private void later(String code) {
        js("(function f(n){window.__shellInfo&&window.__back?(" + code + "):n&&setTimeout(f,300,n-1)})(60)");
    }

    private String name(Uri u) {
        try (Cursor c = getContentResolver().query(u, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0);
        } catch (RuntimeException e) {
            // it has no name
        }
        return "song.lyrpack";
    }

    /** Puts a file where the person finds it, and opens the sheet for sending. */
    private String give(String name, byte[] d) throws IOException {
        if (!name.matches("[^./\\x00-\\x1f][^/\\x00-\\x1f]*\\.(lyrpack|png)") || name.length() > 200) throw new IOException("That is not a name for a pack or a picture");
        boolean png = name.endsWith(".png");
        String kind = png ? "image/png" : "application/octet-stream", place = png ? "Pictures" : "Download";
        ContentValues v = new ContentValues();
        v.put("_display_name", name);
        v.put("mime_type", kind);
        v.put("relative_path", place + "/Lyrics");
        Uri u = getContentResolver().insert(Uri.parse(png ? "content://media/external/images/media" : "content://media/external/downloads"), v);
        if (u == null) throw new IOException("The file could not be saved. Is the phone full?");
        try (OutputStream o = getContentResolver().openOutputStream(u)) {
            o.write(d);
        } catch (IOException e) {
            getContentResolver().delete(u, null, null);
            throw new IOException("The file could not be saved. Is the phone full?");
        }
        Intent s = new Intent(Intent.ACTION_SEND).setType(kind).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        s.setClipData(ClipData.newRawUri(name, u));
        main.post(() -> startActivity(Intent.createChooser(s, name)));
        return png ? "Pictures" : "Downloads";
    }
}
