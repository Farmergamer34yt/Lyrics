// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
package app.lyrics;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

/** The way back after signing in on a page of the browser: answers one address on this phone, for ten minutes at most. */
final class Door {
    static final int PORT = 8943;
    private static final AtomicInteger TURN = new AtomicInteger();
    private static final String BYE =
            "<!doctype html><meta charset=utf-8><title>Lyrics</title><meta name=viewport content='width=device-width'>"
                    + "<body style='margin:0;min-height:100vh;display:grid;place-content:center;background:#17131f;color:#fff;font:600 24px system-ui;text-align:center'>"
                    + "Done. Close this page and go back to Lyrics.";

    private Door() {}

    static String open(String what) throws IOException {
        int turn = TURN.incrementAndGet();
        if (what.equals("close")) return "";
        long start = System.nanoTime();
        try (ServerSocket s = new ServerSocket()) {
            s.setReuseAddress(true);
            for (int i = 0; ; i++) {
                try {
                    s.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"), PORT));
                    break;
                } catch (IOException e) {
                    // (the one before needs a moment to leave)
                    if (i > 20) throw new IOException("Another program uses the way back (port " + PORT + ")");
                    pause();
                }
            }
            s.setSoTimeout(250);
            while (TURN.get() == turn && System.nanoTime() - start < 600_000_000_000L) {
                try (Socket c = s.accept()) {
                    String q = answer(c);
                    if (q != null) return q;
                } catch (SocketTimeoutException e) {
                    // nobody yet
                } catch (IOException e) {
                    pause();
                }
            }
        }
        throw new IOException("nobody came back");
    }

    private static void pause() {
        try {
            Thread.sleep(50);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    /** What stands behind the question mark, or nothing. */
    static String query(String request) {
        return request.startsWith("GET /callback?") ? request.substring(14).split(" ", 2)[0].split("\r", 2)[0] : null;
    }

    private static String answer(Socket c) throws IOException {
        c.setSoTimeout(1500);
        InputStream in = c.getInputStream();
        byte[] b = new byte[16384];
        int n = 0;
        String text = "";
        while (n < b.length && !text.contains("\r\n\r\n")) {
            int k = in.read(b, n, b.length - n);
            if (k < 1) break;
            n += k;
            text = new String(b, 0, n, StandardCharsets.UTF_8);
        }
        String q = query(text);
        byte[] page = (q != null ? BYE : "").getBytes(StandardCharsets.UTF_8);
        String head =
                "HTTP/1.1 "
                        + (q != null ? "200 OK" : "404 Not Found")
                        + "\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: "
                        + page.length
                        + "\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n\r\n";
        c.getOutputStream().write(head.getBytes(StandardCharsets.UTF_8));
        c.getOutputStream().write(page);
        c.getOutputStream().flush();
        return q;
    }
}
