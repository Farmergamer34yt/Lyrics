// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
package app.lyrics;

import android.content.res.AssetManager;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/** Hands the files of the page to the window. They come out of the app itself and never from anywhere else. */
final class Page {
    static final String HOST = "lyrics.localhost", HOME = "https://" + HOST + "/";
    private final AssetManager files;
    private final Map<String, byte[]> covers;

    Page(AssetManager files, Map<String, byte[]> covers) {
        this.files = files;
        this.covers = covers;
    }

    static String kind(String name) {
        switch (name.substring(name.lastIndexOf('.') + 1)) {
            case "html":
                return "text/html";
            case "js":
                return "text/javascript";
            case "css":
                return "text/css";
            case "json":
            case "webmanifest":
                return "application/json";
            case "png":
                return "image/png";
            case "jpg":
                return "image/jpeg";
            case "svg":
                return "image/svg+xml";
            case "woff2":
                return "font/woff2";
            case "wasm":
                return "application/wasm";
            case "mp3":
                return "audio/mpeg";
            default:
                return "application/octet-stream";
        }
    }

    /** A path that stays inside of the folder. */
    static boolean inside(String p) {
        return !p.isEmpty() && !p.startsWith("/") && !p.contains("\\") && !p.contains(":") && !("/" + p + "/").contains("/../") && !p.contains("\0");
    }

    static byte[] all(InputStream in) throws IOException {
        try (InputStream i = in) {
            ByteArrayOutputStream o = new ByteArrayOutputStream(Math.max(8192, i.available()));
            byte[] b = new byte[65536];
            for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        }
    }

    /** start: what runs before the page does. Only the page itself gets it, and nothing that the page asks for later. */
    WebResourceResponse answer(String path, String range, String start) {
        String name = path.replaceFirst("^/+", "");
        if (name.isEmpty()) name = "index.html";
        byte[] d = null;
        String kind = kind(name);
        try {
            if (name.startsWith("cover/")) {
                synchronized (covers) {
                    d = covers.get(name.substring(6));
                }
                kind = "image/jpeg";
            } else if (inside(name)) {
                d = all(files.open("web/" + name));
            }
        } catch (IOException e) {
            // it is not here
        }
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        h.put("Access-Control-Allow-Origin", "*");
        h.put("X-Content-Type-Options", "nosniff");
        if (d == null) return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream("not here".getBytes(StandardCharsets.UTF_8)));
        if (start != null) d = new String(d, StandardCharsets.UTF_8).replaceFirst("<head>", "<head><script>" + java.util.regex.Matcher.quoteReplacement(start) + "</script>").getBytes(StandardCharsets.UTF_8);
        String text = kind.startsWith("text/") || kind.equals("application/json") || kind.equals("image/svg+xml") ? "utf-8" : null;
        int[] part = part(range, d.length);
        if (part != null) {
            h.put("Accept-Ranges", "bytes");
            h.put("Content-Range", "bytes " + part[0] + "-" + part[1] + "/" + d.length);
            h.put("Content-Length", String.valueOf(part[1] - part[0] + 1));
            return new WebResourceResponse(kind, text, 206, "Partial Content", h, new ByteArrayInputStream(d, part[0], part[1] - part[0] + 1));
        }
        h.put("Content-Length", String.valueOf(d.length));
        return new WebResourceResponse(kind, text, 200, "OK", h, new ByteArrayInputStream(d));
    }

    /** Music asks for pieces: "bytes=100-". The first and the last byte, or nothing when it is not a question for a piece. */
    static int[] part(String range, int size) {
        if (range == null || !range.matches("bytes=[0-9]{1,9}-[0-9]{0,9}") || size == 0) return null;
        String[] l = range.substring(6).split("-", 2);
        int a = Integer.parseInt(l[0]), b = l[1].isEmpty() ? size - 1 : Math.min(size - 1, Integer.parseInt(l[1]));
        return a <= b ? new int[] {a, b} : null;
    }
}
