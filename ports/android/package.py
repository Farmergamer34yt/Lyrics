#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Makes the app for Android, without Gradle and without anything from the internet:

    dist/Lyrics-Android.apk

It takes Java 17 or newer and the Android SDK (a platform and build-tools; ANDROID_HOME says where). GitHub's machines have both.

The signature: Android only puts a new version in the place of an old one when both carry the same signature. ANDROID_KEY (the
key, PKCS 8, in base64) and ANDROID_CERT (its certificate, PEM, in base64) hold it. "python3 publish.py" makes them once and hands
them to GitHub. Without them a new key is made on the spot: such an app runs, but it cannot be updated later.

    --test       tries the parts that do not need a phone
    --install    also puts it on the phone that is connected with a cable
"""
import base64, glob, os, re, shutil, subprocess, sys, tempfile, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import common

FILE = "Lyrics-Android.apk"


def newest(pattern):
    """The highest version among folders like build-tools/35.0.0 and platforms/android-35."""
    n = lambda p: [int(x) for x in re.findall(r"\d+", os.path.basename(p))]
    l = [p for p in glob.glob(pattern) if n(p) and not re.search(r"rc|preview|ext", p)]
    return max(l, key=n) if l else ""


def tools():
    """Where everything is: (the classes of Android, its resources, a function that finds a tool)."""
    homes = [os.environ.get("ANDROID_HOME"), os.environ.get("ANDROID_SDK_ROOT"), "~/Library/Android/sdk", "~/Android/Sdk", os.path.join(os.environ.get("LOCALAPPDATA", ""), "Android", "Sdk")]
    home = next((h for h in map(os.path.expanduser, filter(None, homes)) if glob.glob(os.path.join(h, "platforms", "android-*"))), "")
    bin_ = newest(os.path.join(home, "build-tools", "*")) if home else ""
    # (LYRICS_ANDROID_JAR and _RES: other places, for a system that packs Android's tools itself)
    jar = os.environ.get("LYRICS_ANDROID_JAR") or (os.path.join(newest(os.path.join(home, "platforms", "android-*")), "android.jar") if home else "")

    def tool(name):
        for n in (name, name + ".bat", name + ".exe"):
            if bin_ and os.path.isfile(os.path.join(bin_, n)):
                return os.path.join(bin_, n)
        return shutil.which(name)

    if not jar or not os.path.isfile(jar) or not shutil.which("javac") or not (tool("aapt2") or tool("aapt")):
        sys.exit("Java 17 and the Android SDK are needed: a platform and the build-tools.\n  Android Studio brings all of it: https://developer.android.com/studio")
    return jar, os.environ.get("LYRICS_ANDROID_RES") or jar, tool


def number(version):
    """7.8.2 is 7008002: every version has a higher number than the one before."""
    a = ([int(x) for x in version.split(".")] + [0, 0])[:3]
    return a[0] * 1000000 + a[1] * 1000 + a[2]


def signature(folder):
    """(key, certificate, is it one that stays)"""
    key, cert = os.path.join(folder, "key.pk8"), os.path.join(folder, "cert.pem")
    given = os.environ.get("ANDROID_KEY", "").strip(), os.environ.get("ANDROID_CERT", "").strip()
    if all(given):
        for path, text in zip((key, cert), given):
            with open(os.open(path, os.O_WRONLY | os.O_CREAT, 0o600), "wb") as f:
                f.write(base64.b64decode(text))
        return key, cert, True
    fresh_key(key, cert)
    return key, cert, False


def fresh_key(key, cert):
    pem = key + ".pem"
    quiet = dict(stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:3072", "-sha256", "-nodes", "-days", "12000", "-subj", "/CN=Lyrics", "-keyout", pem, "-out", cert], check=True, **quiet)
    subprocess.run(["openssl", "pkcs8", "-topk8", "-nocrypt", "-in", pem, "-outform", "DER", "-out", key], check=True, **quiet)
    os.chmod(key, 0o600)
    os.remove(pem)


def main():
    jar, resources, tool = tools()
    common.page()
    v = common.version()
    os.makedirs(common.DIST, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        at = lambda *p: os.path.join(t, *p)
        # the page and everything that belongs to it
        os.makedirs(at("assets"))
        shutil.copytree(os.path.join(common.ROOT, "web"), at("assets", "web"), ignore=shutil.ignore_patterns("sw.js", ".*"))
        shutil.copy2(os.path.join(HERE, "bridge.js"), at("assets"))
        for n in ("LICENSE", "NOTICES.txt"):
            shutil.copy2(os.path.join(common.ROOT, n), at("assets"))
        shutil.copytree(os.path.join(HERE, "res"), at("res"))
        with open(at("res", "values", "made.xml"), "w", encoding="utf-8") as f:
            f.write(f'<?xml version="1.0" encoding="utf-8"?>\n<resources><string name="repo" translatable="false">{common.build.repo()}</string></resources>\n')
        with open(os.path.join(HERE, "AndroidManifest.xml"), encoding="utf-8") as f:
            text = f.read().replace('versionCode="1"', f'versionCode="{number(v)}"').replace('versionName="1"', f'versionName="{v}"')
        with open(at("AndroidManifest.xml"), "w", encoding="utf-8") as f:
            f.write(text)
        os.makedirs(at("gen"))
        raw = at("raw.apk")
        if tool("aapt2"):
            common.run([tool("aapt2"), "compile", "--dir", at("res"), "-o", at("res.zip")], quiet=True)
            common.run([tool("aapt2"), "link", "-I", resources, "--manifest", at("AndroidManifest.xml"), "-A", at("assets"), "--java", at("gen"), "--custom-package", "app.lyrics", "--auto-add-overlay", "-o", raw, at("res.zip")], quiet=True)
        else:
            common.run([tool("aapt"), "package", "-f", "-m", "-I", resources, "-M", at("AndroidManifest.xml"), "-S", at("res"), "-A", at("assets"), "-J", at("gen"), "--custom-package", "app.lyrics", "-F", raw], quiet=True)
        # the program
        os.makedirs(at("classes"))
        java = glob.glob(os.path.join(HERE, "src", "**", "*.java"), recursive=True) + glob.glob(at("gen", "**", "*.java"), recursive=True)
        way = os.pathsep.join(filter(None, [jar, os.environ.get("CLASSPATH")]))
        common.run(["javac", "--release", "8", "-Xlint:-options", "-encoding", "UTF-8", "-classpath", way, "-d", at("classes"), *java], quiet=True)
        if "--test" in sys.argv:
            tests = glob.glob(os.path.join(HERE, "test", "**", "*.java"), recursive=True)
            common.run(["javac", "--release", "8", "-Xlint:-options", "-encoding", "UTF-8", "-classpath", os.pathsep.join([way, at("classes")]), "-d", at("tests"), *tests], quiet=True)
            common.run(["java", "-ea", "-classpath", os.pathsep.join([at("tests"), at("classes"), way]), "app.lyrics.Check"])
        classes = glob.glob(at("classes", "app", "**", "*.class"), recursive=True)
        if tool("d8"):
            common.run([tool("d8"), "--release", "--min-api", "29", "--lib", jar, "--output", t, *classes], quiet=True)
        else:
            sys.exit("d8 is missing. It is a part of the build-tools")
        with zipfile.ZipFile(raw, "a", zipfile.ZIP_DEFLATED) as z:
            z.write(at("classes.dex"), "classes.dex")
        common.run([tool("zipalign"), "-f", "-p", "4", raw, at("even.apk")], quiet=True)
        key, cert, stays = signature(t)
        out = os.path.join(common.DIST, FILE)
        common.run([tool("apksigner"), "sign", "--key", key, "--cert", cert, "--min-sdk-version", "29", "--v4-signing-enabled", "false", "--out", out, at("even.apk")], quiet=True)
        common.run([tool("apksigner"), "verify", "--min-sdk-version", "29", out], quiet=True)
    if not stays:
        print("  Signed with a key that was made just now. It runs, but a later version cannot take its place (docs/PUBLISHING.md)")
    common.done(out)
    if "--install" in sys.argv:
        common.run(["adb", "install", "-r", out])


if __name__ == "__main__":
    main()
