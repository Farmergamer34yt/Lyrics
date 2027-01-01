// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
package app.lyrics;

import java.io.IOException;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

/** The parts of the window for Android that can be tried on any computer: python3 ports/android/package.py --test */
public class Check {
    static void yes(boolean b, String what) {
        if (!b) throw new AssertionError(what);
    }

    static String ask(String path) throws Exception {
        for (int i = 0; ; i++) {
            try (Socket c = new Socket("127.0.0.1", Door.PORT)) {
                c.getOutputStream().write(("GET " + path + " HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n").getBytes(StandardCharsets.UTF_8));
                return new String(Page.all(c.getInputStream()), StandardCharsets.UTF_8);
            } catch (IOException e) {
                if (i > 40) throw e;
                Thread.sleep(50);
            }
        }
    }

    public static void main(String[] a) throws Exception {
        // nothing leads out of the folder of the page
        for (String bad : new String[] {"../secret", "/etc/passwd", "a/../../b", "a\\..\\b", "C:/x", "", ".."}) yes(!Page.inside(bad), "way out: " + bad);
        yes(Page.inside("fonts/lx/a.woff2") && Page.inside("a..b.js"), "a good path");
        yes(Page.kind("listen/x.wasm").equals("application/wasm") && Page.kind("index.html").equals("text/html"), "kinds");
        // pieces of music
        yes(Page.part(null, 10) == null && Page.part("bytes=5-2", 10) == null && Page.part("bytes=20-", 10) == null && Page.part("words", 10) == null, "no piece");
        yes(Page.part("bytes=0-", 10)[1] == 9 && Page.part("bytes=2-4", 10)[0] == 2 && Page.part("bytes=2-99", 10)[1] == 9, "a piece");
        // links that other people send
        yes(Services.spotifyLink("spotify:track:0123456789abcdefABCDEF") && Services.spotifyLink("spotify:search:paper%20moon"), "good links");
        for (String bad : new String[] {null, "", "spotify:track:", "intent://x", "spotify:track:0123456789;x", "https://open.spotify.com/x"}) yes(!Services.spotifyLink(bad), "bad link: " + bad);
        yes(Services.web("https://lrclib.net/x") && !Services.web("intent://x") && !Services.web("file:///x") && !Services.web("javascript:x"), "web");
        // versions
        yes(Update.later("7.10", "7.9") && Update.later("7.8.2", "7.8") && !Update.later("7.8", "7.8.0") && !Update.later("7.8.1", "7.8.2"), "versions");
        // who counts, and where the song is
        yes(Players.rank(false, true, true, true) < 0 && Players.rank(true, false, true, false) > Players.rank(false, false, true, true), "linked first");
        yes(Players.rank(false, false, true, false) > Players.rank(true, false, false, true), "what plays comes first");
        yes(Players.where(1000, 500, 1f, true, 1500) == 2000 && Players.where(1000, 500, 1f, false, 1500) == 1000 && Players.where(1000, 500, 2f, true, 1500) == 3000, "time");
        // the way back after signing in
        yes("code=1&state=2".equals(Door.query("GET /callback?code=1&state=2 HTTP/1.1\r\n")) && Door.query("GET / HTTP/1.1") == null, "query");
        String[] got = {null};
        Thread t = new Thread(() -> {
            try {
                got[0] = Door.open("open");
            } catch (IOException e) {
                got[0] = "failed: " + e;
            }
        });
        t.start();
        yes(ask("/favicon.ico").contains("404"), "only one address");
        yes(ask("/callback?code=abc&state=9").contains("Close this page"), "the page to close");
        t.join(5000);
        yes("code=abc&state=9".equals(got[0]), "the answer: " + got[0]);
        Thread late = new Thread(() -> {
            try {
                Door.open("open");
                got[0] = "stayed";
            } catch (IOException e) {
                got[0] = "gone";
            }
        });
        late.start();
        Thread.sleep(300);
        Door.open("close");
        late.join(5000);
        yes("gone".equals(got[0]), "closed: " + got[0]);
        System.out.println("Android: everything that can be tried without a phone works");
    }
}
