#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Puts the app together. Needs nothing but Python 3.

    python3 build.py            build it: web/ is then the whole app, ready to be opened
    python3 build.py --serve    build, open the browser version, and build again whenever a file changes
    python3 build.py --check    only check that everything is there and fits together
    python3 build.py --install  build and install the app on this computer (the same as python3 install.py)

How it works: src/parts.txt lists the parts in the order they run. They are joined into one file, web/app.js.
Two things are filled in on the way:
    include("styles/show.css")            becomes the text of that file
    //@ include "songs/videos/*.js"       becomes the code of those files, in the order of their names
The mods in mods/ become web/mods.js, and src/service-worker.js becomes web/sw.js.
"""
import glob, hashlib, json, os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
WEB = os.path.join(ROOT, "web")
CREDIT = "// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE."  # the first line of every file. app.js says it once
MADE = ("app.js", "mods.js", "sw.js")  # written by this script, never by hand


class Trouble(Exception):
    pass


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if os.path.exists(path) and read(path) == text:
        return
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def version():
    return read(os.path.join(ROOT, "VERSION")).strip()


def repo():
    """Where this project lives on GitHub, as "owner/name", or "". The app looks there for news, and the website links to it.
    GitHub's own machines say it themselves; everywhere else it is the address that git pushes to."""
    name = os.environ.get("LYRICS_REPO") or os.environ.get("GITHUB_REPOSITORY") or ""
    if not name:
        try:
            r = subprocess.run(["git", "config", "--get", "remote.origin.url"], cwd=ROOT, capture_output=True, text=True, timeout=5)
            top = subprocess.run(["git", "rev-parse", "--show-toplevel"], cwd=ROOT, capture_output=True, text=True, timeout=5).stdout.strip()
            m = re.search(r"github\.com[:/]([\w.-]+/[\w.-]+?)(?:\.git)?/?$", r.stdout.strip())
            name = m.group(1) if m and os.path.realpath(top) == os.path.realpath(ROOT) else ""
        except (OSError, subprocess.SubprocessError):
            pass
    return name if re.fullmatch(r"[\w.-]+/[\w.-]+", name) else ""


def parts():
    names = [l.split("#")[0].strip() for l in read(os.path.join(SRC, "parts.txt")).splitlines()]
    return [n for n in names if n]


def units(css):
    """12u in a theme means twelve hundredths of the height that a theme may use."""
    return re.sub(r"(?<![\w#.\-\"'])(-?\d*\.?\d+)u\b", r"calc(var(--u) * \1)", css)


def style(name):
    """One style file, or all the themes for "themes/*.css"."""
    if name == "themes/*.css":
        order = ["themes/engine.css"] + [n[:-3] + ".css" for n in parts() if n.startswith("themes/")] + ["themes/gallery.css"]
        done, text = set(), []
        for n in order:
            if n not in done and os.path.exists(os.path.join(SRC, n)):
                done.add(n)
                text.append(units(read(os.path.join(SRC, n))))
        for f in sorted(glob.glob(os.path.join(SRC, "themes", "*.css"))):
            n = "themes/" + os.path.basename(f)
            if n not in done:
                text.append(units(read(f)))
        # the rules of a theme win over the general ones of the show
        return re.sub(r"\.w6-([a-z]+)", r":is(.w6-\1,#x #x)", "\n".join(text))
    path = os.path.join(SRC, name)
    if not os.path.exists(path):
        raise Trouble(f"{name} is missing (asked for with include)")
    text = read(path)
    return units(text) if text.startswith("/* units: u */") else text


def include(m):
    names = re.findall(r'"([^"]+)"', m.group(1))
    text = ("\n".join(style(n).strip("\n") for n in names) + "\n").replace(CREDIT.replace("//", "/*") + " */\n", "")
    return json.dumps(re.sub(r"\n\s*", "\n", text), ensure_ascii=False).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def splice(m):
    files = sorted(glob.glob(os.path.join(SRC, m.group(2))))
    if not files:
        raise Trouble(f"nothing fits {m.group(2)}")
    return "\n".join(part(os.path.relpath(f, SRC).replace(os.sep, "/")) for f in files)


# what a mod may not reach: the way to the computer, to other apps and to other pages, and what guards it
HIDDEN = re.compile(r"^(system/|vendor/|lyrics/finder|mods/(files|host|parts)|app/run)")


def table():
    """One getter and one setter for every part of the app, by its name."""
    out, seen = [], set()
    for n in parts():
        if HIDDEN.match(n):
            continue
        for kind, name in re.findall(r"^(var|const|let) (\w+)\b", read(os.path.join(SRC, n)), flags=re.M):
            if name in seen:
                continue
            seen.add(name)
            out.append(f"get {name}() {{ return {name}; }}," + (f" set {name}(v) {{ {name} = v; }}," if kind != "const" else ""))
    return "\n".join(out)


def part(name):
    path = os.path.join(SRC, name)
    if not os.path.exists(path):
        raise Trouble(f"src/{name} is in parts.txt, but the file is missing")
    text = read(path).replace(CREDIT + "\n", "", 1)
    text = re.sub(r'\binclude\(((?:"[^"]+",?\s*)+)\)', include, text)
    text = re.sub(r'^([ \t]*)//@ include "([^"]+)"[ \t]*$', splice, text, flags=re.M)
    text = re.sub(r"^[ \t]*//@ parts[ \t]*$", lambda m: table(), text, flags=re.M)
    return text.rstrip() + "\n"


def app():
    head = f"/* Lyrics {version()} | made by Joriel Fairbanks | MIT License | put together by build.py from the files in src/ | see NOTICES.txt */\n"
    return head + "(() => {\n" + f'const VERSION = "{version()}", REPO = "{repo()}";\n' + "".join(part(n) for n in parts()) + "})();\n"


def files_in(folder):
    for base, dirs, names in os.walk(folder):
        dirs.sort()
        for n in sorted(names):
            if n != ".DS_Store":
                yield os.path.relpath(os.path.join(base, n), folder).replace(os.sep, "/")


def texts():
    """Every text of the menus and games, in the order of the source. {} stands for what is filled in."""
    out = {}
    names = [n for n in parts() if re.match(r"(app|games|mods)/", n)] + ["show/options.js", "show/quality.js", "show/recap.js", "themes/gallery.js", "system/browser-player.js"]
    one = re.compile(r'"((?:[^"\\\n]|\\.)+)"|`((?:[^`\\]|\\.)+)`')
    for n in names:
        code = re.sub(r"^\s*//.*$", "", read(os.path.join(SRC, n)), flags=re.M)
        for m in one.finditer(code):
            t = m.group(1) or m.group(2)
            if m.group(2):
                t = re.sub(r"\$\{(?:[^{}]|\{[^{}]*\})*\}", "{}", t)
            t = re.sub(r"\\u([0-9a-fA-F]{4})", lambda u: chr(int(u.group(1), 16)), t).replace('\\"', '"').replace("\\n", " ")
            for x in re.split(r"<[^>]*>", t):
                x = re.sub(r"\s+", " ", x).strip()
                word = re.sub(r"\{\}", "", x)
                # words that people read: they begin with a capital letter or have several words, and no signs of code
                if len(word) < 3 or not re.search(r"[A-Za-z]{2}", word) or re.search(r"[<>={};\\|_$^]|\w\(|^\W*[a-z-]+:|px|rgba?|sans-serif|^\.|--|[a-z][A-Z]|^#|\*/|^https?:", word):
                    continue
                if not (re.match(r"[A-Z0-9(\W]", x) and re.search(r"[A-Z]", x)) or re.match(r"^[A-Z][A-Z0-9]+$", x) and len(x) > 4:
                    continue
                if x.count(" ") > 3 and not re.search(r"[A-Za-z]{3,} [a-z]{2,}", x):
                    continue
                out.setdefault(x, "")
    return out


def language():
    rows = [json.dumps(k, ensure_ascii=False) + ": \"\"" for k in texts()]
    return "// Every text of the app. Write yours into the quotes behind it: \"Now playing\": \"...\"\n// What stays empty stays English. {} is a number or a name that the app fills in.\n{\n  " + ",\n  ".join(rows) + "\n}\n"


def mods():
    """The mods that come with the app travel inside it, as text and as data for pictures and sounds."""
    import base64
    out = {}
    for base in ("built-in", "template"):
        folder = os.path.join(ROOT, "mods", base)
        for d in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
            if not os.path.isdir(os.path.join(folder, d)):
                continue
            item = {}
            for n in files_in(os.path.join(folder, d)):
                with open(os.path.join(folder, d, n), "rb") as f:
                    raw = f.read()
                try:
                    item[n] = raw.decode("utf-8")
                    if "\0" in item[n]:
                        raise UnicodeDecodeError("utf-8", raw, 0, 1, "zero")
                except UnicodeDecodeError:
                    item[n] = {"b64": base64.b64encode(raw).decode()}
            if base == "template":
                item["GUIDE.md"] = read(os.path.join(ROOT, "docs", "MODDING.md"))
                item["languages/my-language.json"] = language()
            out[("template/" if base == "template" else "") + d] = item
    return "window.__LYRICS_MODS = " + json.dumps(out, ensure_ascii=False).replace("</", "</").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029") + ";\n"


def service_worker():
    names = [n for n in files_in(WEB) if n != "sw.js" and not n.startswith("fonts/any/")]
    first = [n for n in names if n in ("index.html", "app.js", "mods.js", "manifest.webmanifest") or n.startswith("icon")]
    more = [n for n in names if n not in first]
    stamp = hashlib.sha256()
    for n in names:
        with open(os.path.join(WEB, n), "rb") as f:
            stamp.update(n.encode() + f.read())
    text = read(os.path.join(SRC, "service-worker.js"))
    return text.replace("__STAMP__", stamp.hexdigest()[:12]).replace("__MORE__", json.dumps(more))


def build(quiet=False):
    t = time.time()
    code = app()
    write(os.path.join(WEB, "app.js"), code)
    write(os.path.join(WEB, "mods.js"), mods())
    write(os.path.join(WEB, "sw.js"), service_worker())
    if not quiet:
        print(f"built Lyrics {version()}: web/app.js, {len(code) // 1024:,} KB, in {time.time() - t:.1f} s")
    return code


def check():
    names = parts()
    twice = {n for n in names if names.count(n) > 1}
    if twice:
        raise Trouble("twice in parts.txt: " + ", ".join(sorted(twice)))
    code = app()
    used = set(names) | {"service-worker.js"}
    for f in files_in(SRC):
        if f.endswith(".js") and f not in used and not f.startswith("songs/videos/"):
            print(f"note: src/{f} is not in parts.txt, so it is not part of the app")
    left = re.findall(r"\binclude\([^)]*\)|//@ (?:include|parts).*", code)
    if left:
        raise Trouble("not filled in: " + left[0])
    print(f"{len(names)} parts, {len(code) // 1024:,} KB, everything is there")


def serve(port=8765):
    import functools, http.server, threading, webbrowser

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def end_headers(self):
            self.send_header("Cache-Control", "no-store")
            super().end_headers()

    build()
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=WEB))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    address = f"http://localhost:{port}/"
    print(f"running at {address}  (press Ctrl and C to stop; reload the page after a change)")
    webbrowser.open(address)

    def state():
        return {os.path.join(d, n): os.path.getmtime(os.path.join(d, n)) for f in (SRC, WEB, os.path.join(ROOT, "mods"), os.path.join(ROOT, "docs")) for d, _, l in os.walk(f) for n in l if n not in MADE}

    was = state()
    try:
        while True:
            time.sleep(0.6)
            now = state()
            if now != was:
                was = now
                try:
                    build()
                except Trouble as e:
                    print("not built:", e)
    except KeyboardInterrupt:
        print()


if __name__ == "__main__":
    try:
        if "--check" in sys.argv:
            check()
        elif "--serve" in sys.argv:
            serve()
        elif "--install" in sys.argv:
            os.execv(sys.executable, [sys.executable, os.path.join(ROOT, "install.py")])
        else:
            build()
    except Trouble as e:
        sys.exit("Not built: " + str(e))
