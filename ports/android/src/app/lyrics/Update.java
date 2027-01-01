// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
package app.lyrics;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * A newer version, from the page of the project and from nowhere else. The page only says which version. The file has to be the
 * one from the list with the checksums, and Android itself only takes it when it carries the same signature as this one.
 */
final class Update {
    static final String FILE = "Lyrics-Android.apk";
    private final Context context;
    private final File apk;
    private final String repo, version;
    private volatile String step = "", why = "", want = "";
    private volatile long got;
    private volatile int turn;

    Update(Context c, String repo, String version) {
        context = c;
        this.repo = repo;
        this.version = version;
        apk = new File(c.getCacheDir(), FILE);
        apk.delete();
    }

    static boolean later(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < 6; i++) {
            int p = i < x.length ? Integer.parseInt(x[i]) : 0, q = i < y.length ? Integer.parseInt(y[i]) : 0;
            if (p != q) return p > q;
        }
        return false;
    }

    JSONObject how() throws JSONException {
        return new JSONObject().put("kind", "android").put("file", FILE).put("asks", true).put("repo", repo).put("can", !repo.isEmpty());
    }

    JSONObject state() throws JSONException {
        return new JSONObject().put("step", step).put("got", got).put("why", why).put("line", false);
    }

    void stop() {
        turn++;
        step = why = "";
        apk.delete();
    }

    void get(String v) throws IOException {
        if (!v.matches("[0-9]{1,5}(\\.[0-9]{1,5}){0,4}") || !later(v, version) || !repo.matches("[\\w.-]+/[\\w.-]+")) throw new IOException("That is not a newer version");
        int mine = ++turn;
        got = 0;
        why = "";
        step = "getting";
        new Thread(() -> load(v, mine), "update").start();
    }

    private void load(String v, int mine) {
        String at = "https://github.com/" + repo + "/releases/download/v" + v + "/";
        String said;
        try {
            String sum = "";
            try (BufferedReader r = new BufferedReader(new InputStreamReader(open(at + "SHA256SUMS.txt"), StandardCharsets.UTF_8))) {
                for (String l; (l = r.readLine()) != null; ) if (l.matches("[0-9a-f]{64} [ *]" + FILE)) sum = l.substring(0, 64);
            }
            if (sum.isEmpty()) throw new FileNotFoundException();
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            try (InputStream in = open(at + FILE);
                    OutputStream out = new FileOutputStream(apk)) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) {
                    if (turn != mine) return;
                    out.write(b, 0, n);
                    d.update(b, 0, n);
                    got += n;
                }
            }
            if (turn != mine) return;
            step = "checking";
            StringBuilder h = new StringBuilder();
            for (byte x : d.digest()) h.append(String.format("%02x", x));
            if (h.toString().equals(sum)) {
                want = sum;
                step = "ready";
                return;
            }
            said = "The file is not the one that was published, so nothing was installed. Try again later.";
        } catch (FileNotFoundException e) {
            said = "This version is still being put together. Try again in half an hour.";
        } catch (Exception e) {
            said = "GitHub does not answer. Is this phone online?";
        }
        if (turn == mine) {
            why = said;
            step = "failed";
            apk.delete();
        }
    }

    private static InputStream open(String u) throws IOException {
        for (int i = 0; i < 6; i++) {
            HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(20000);
            c.setReadTimeout(45000);
            c.setRequestProperty("User-Agent", "Lyrics");
            int k = c.getResponseCode();
            if (k / 100 == 3) {
                u = new URL(new URL(u), c.getHeaderField("Location")).toString();
                if (!u.startsWith("https://")) throw new IOException("not safe");
                continue;
            }
            if (k == 404) throw new FileNotFoundException(u);
            if (k != 200) throw new IOException("answer " + k);
            return c.getInputStream();
        }
        throw new IOException("too many turns");
    }

    /** Android asks the person, closes this version and puts the new one in its place. */
    void install() throws Exception {
        if (!step.equals("ready") || want.isEmpty()) throw new IOException("There is nothing to install");
        byte[] all = new byte[(int) apk.length()];
        try (InputStream in = new FileInputStream(apk)) {
            for (int n = 0, k; n < all.length && (k = in.read(all, n, all.length - n)) > 0; ) n += k;
        }
        // (looked at once more: these bytes are the ones that are installed)
        StringBuilder h = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(all)) h.append(String.format("%02x", x));
        if (!h.toString().equals(want)) throw new IOException("The file has changed. Get it once more.");
        PackageInstaller p = context.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams o = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        o.setAppPackageName(context.getPackageName());
        int id = p.createSession(o);
        try (PackageInstaller.Session s = p.openSession(id)) {
            try (InputStream in = new ByteArrayInputStream(all);
                    OutputStream out = s.openWrite("lyrics", 0, all.length)) {
                byte[] b = new byte[65536];
                for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
                s.fsync(out);
            }
            Intent back = new Intent(context, Installed.class);
            // (Android fills in its question, so this one has to be changeable: FLAG_MUTABLE)
            s.commit(PendingIntent.getBroadcast(context, id, back, PendingIntent.FLAG_UPDATE_CURRENT | (1 << 25)).getIntentSender());
        }
    }
}
