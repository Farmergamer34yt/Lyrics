#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Builds the website out of the guides in docs/. Needs nothing but Python 3.

    python3 tools/site.py            into dist/site, with the app itself under play/
    python3 tools/site.py --serve    the same, and shows it
    python3 tools/site.py --check    looks for broken links and for things that the guides forgot

GitHub does this after every push, see .github/workflows/pages.yml.
"""
import html, json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, "tools")]
sys.dont_write_bytecode = True
import build
from site_guides import GUIDES, slug

SITE = os.path.join(ROOT, "site")
OUT = os.path.join(ROOT, "dist", "site")

ALL = [g for _, l in GUIDES for g in l]
PLACE = {f: a for f, a, _, _ in ALL}
FILES = {
    "mac": "Lyrics-macOS.dmg",
    "windows": "Lyrics-Windows-setup.exe",
    "portable": "Lyrics-Windows-portable.zip",
    "deb": "Lyrics-Linux-x86_64.deb",
    "rpm": "Lyrics-Linux-x86_64.rpm",
    "arch": "Lyrics-Linux-x86_64.pkg.tar.zst",
    "tar": "Lyrics-Linux-x86_64.tar.gz",
    "deb-arm": "Lyrics-Linux-arm64.deb",
    "rpm-arm": "Lyrics-Linux-arm64.rpm",
    "android": "Lyrics-Android.apk",
    "tar-arm": "Lyrics-Linux-arm64.tar.gz",
}


class Trouble(Exception):
    pass


# ----- from Markdown to a page. It knows what the guides use, and complains about the rest
def color(code, lang):
    """Notes, texts and numbers in a piece of code."""
    if lang == "text":
        return html.escape(code)
    note = r"(?<![:\w/])//[^\n]*" if lang != "sh" else r"(?:^|(?<=\s))#[^\n]*"
    pattern = re.compile(rf"(?P<c>{note})|(?P<s>\"(?:[^\"\\\n]|\\.)*\"|`[^`]*`)|(?P<k>\b(?:const|let|return|async|await|if|new|function|true|false|null)\b)|(?P<n>(?<![\w#.-])\d*\.?\d+\b)", re.M)
    out, at = [], 0
    for m in pattern.finditer(code):
        out.append(html.escape(code[at : m.start()], quote=False))
        out.append(f'<i class="{m.lastgroup}">{html.escape(m.group(0), quote=False)}</i>')
        at = m.end()
    return "".join(out) + html.escape(code[at:], quote=False)


class Page:
    def __init__(self, file, up="../"):
        self.file, self.up = file, up
        self.heads, self.links, self.parts, self.names = [], [], [], {}
        self.title = ""

    def name(self, title):
        """The name of a heading. The second one that is called the same gets a -1, the way GitHub does it."""
        s = slug(title)
        self.names[s] = self.names.get(s, -1) + 1
        return f"{s}-{self.names[s]}" if self.names[s] else s

    def link(self, to):
        """Where a link in a guide leads on the website."""
        if re.match(r"^(https?:|mailto:)", to):
            return to
        path, _, mark = to.partition("#")
        mark = "#" + mark if mark else ""
        if not path:
            self.links.append((self.file, mark[1:]))
            return mark
        full = os.path.normpath(os.path.join(os.path.dirname(self.file), path)).replace(os.sep, "/")
        if full in PLACE:
            self.links.append((full, mark[1:]))
            return f"{self.up}{PLACE[full]}/{mark}"
        if full.startswith("docs/pictures/"):
            self.links.append((full, ""))
            return f"{self.up}pictures/{os.path.basename(full)}"
        if full.startswith("../"):  # a page of the project on GitHub
            return f"{GITHUB}/" + re.sub(r"^(\.\./)+", "", full) if GITHUB else "#"
        if full == "docs/README.md":
            return self.up or "./"
        self.links.append((full, ""))
        return f"{GITHUB}/blob/main/{full}{mark}" if GITHUB else "#"

    def inline(self, t):
        keep = []

        def hold(s):
            keep.append(s)
            return f"\0{len(keep) - 1}\0"

        t = re.sub(r"``\s?(.+?)\s?``|`([^`]+)`", lambda m: hold(f"<code>{html.escape(m.group(1) or m.group(2), quote=False)}</code>"), t)
        t = re.sub(r"<code>.*?</code>", lambda m: hold(m.group(0)), t)
        t = html.escape(t, quote=False)
        t = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", lambda m: hold(f'<img src="{self.link(m.group(2))}" alt="{html.escape(m.group(1))}" loading="lazy">'), t)

        def a(m):
            to = self.link(m.group(2))
            out = ' rel="noopener"' if to.startswith("http") else ""
            return hold(f'<a href="{html.escape(to)}"{out}>') + m.group(1) + hold("</a>")

        t = re.sub(r"\[((?:[^\[\]]|\[[^\]]*\])+)\]\(([^)\s]+)\)", a, t)
        t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
        t = re.sub(r"(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])", r"<em>\1</em>", t)
        t = t.replace("...", "\u2026")
        while "\0" in t:
            t = re.sub("\0(\\d+)\0", lambda m: keep[int(m.group(1))], t)
        return t

    def cells(self, line):
        line = line.strip().strip("|")
        return [c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", line)]

    def table(self, rows):
        head = self.cells(rows[0])
        body = [self.cells(r) for r in rows[2:]]
        out = "<table>"
        if any(head):
            out += "<thead><tr>" + "".join(f"<th>{self.inline(c)}</th>" for c in head) + "</tr></thead>"
        pictures = " class=\"pictures\"" if all("![" in c for r in body for c in r) else ""
        return f'<div class="wide">{out.replace("<table>", f"<table{pictures}>", 1)}<tbody>' + "".join("<tr>" + "".join(f"<td>{self.inline(c)}</td>" for c in r) + "</tr>" for r in body) + "</tbody></table></div>"

    def items(self, lines):
        """A list, and lists inside of it."""
        out, i = [], 0
        first = re.match(r"^(\s*)([-*]|\d+\.)\s+", lines[0])
        kind = "ol" if first.group(2)[0].isdigit() else "ul"
        depth = len(first.group(1))
        while i < len(lines):
            text = re.sub(r"^\s*([-*]|\d+\.)\s+", "", lines[i])
            i += 1
            inner = []
            while i < len(lines) and not re.match(rf"^\s{{0,{depth}}}([-*]|\d+\.)\s+", lines[i]):
                inner.append(lines[i])
                i += 1
            box = re.match(r"^\[[ x]\] ", text)
            more = ""
            if inner and re.match(r"^\s*([-*]|\d+\.)\s+", inner[0]):
                more = self.items(inner)
            elif inner:
                text += " " + " ".join(x.strip() for x in inner)
            out.append(f"<li>{self.inline(text[4:] if box else text)}{more}</li>")
        return f"<{kind}>" + "".join(out) + f"</{kind}>"

    def render(self, text):
        lines = text.replace("\r", "").split("\n")
        i, out = 0, []
        section, words, spot = "", [], ""

        def close():
            if section or words:
                self.parts.append((section, " ".join(words), spot))

        while i < len(lines):
            l = lines[i]
            if not l.strip():
                i += 1
                continue
            m = re.match(r"^(#{1,4}) (.+)$", l)
            if m:
                n, t = len(m.group(1)), m.group(2).strip()
                name = self.name(t)
                if n == 1 and not self.title:
                    self.title = re.sub(r"[`*]", "", t)
                else:
                    close()
                    section, words, spot = t, [], name
                    self.heads.append((n, re.sub(r"[`*]", "", t), name))
                    out.append(f'<h{n} id="{name}"><a class="mark" href="#{name}" aria-label="Link to this part">#</a>{self.inline(t)}</h{n}>')
                i += 1
                continue
            if re.match(r"^---+$", l):
                out.append("<hr>")
                i += 1
                continue
            m = re.match(r"^```(\w*)", l)
            if m:
                j = i + 1
                while j < len(lines) and not lines[j].startswith("```"):
                    j += 1
                code = "\n".join(lines[i + 1 : j])
                i = j + 1
                if m.group(1) == "mermaid":
                    out.append(build.read(os.path.join(SITE, "flow.svg")))
                    continue
                shell = re.search(r"^(python3?|sudo|cd|gh|git|pip|cc|cargo|tar|\./|lyrics|winget)\b|^\./", code, re.M)
                lang = "sh" if shell or m.group(1) in ("sh", "bash") else "js"
                out.append(f'<div class="code"><pre><code>{color(code, lang)}</code></pre></div>')
                continue
            if l.startswith("|") and i + 1 < len(lines) and re.match(r"^\|[\s:|-]+\|?$", lines[i + 1]):
                j = i
                while j < len(lines) and lines[j].startswith("|"):
                    j += 1
                out.append(self.table(lines[i:j]))
                words += [re.sub(r"[|`*]", " ", x) for x in lines[i:j] if not re.match(r"^\|[\s:|-]+$", x)]
                i = j
                continue
            if re.match(r"^\s*([-*]|\d+\.)\s+", l):
                j = i
                while j < len(lines) and (re.match(r"^\s*([-*]|\d+\.)\s+", lines[j]) or (lines[j].startswith("  ") and lines[j].strip())):
                    j += 1
                out.append(self.items(lines[i:j]))
                words += lines[i:j]
                i = j
                continue
            j = i
            while j < len(lines) and lines[j].strip() and not re.match(r"^(#{1,4} |```|\||\s*([-*]|\d+\.)\s+)", lines[j]):
                j += 1
            if j == i:
                raise Trouble(f"{self.file}, line {i + 1}: {l}")
            out.append(f"<p>{self.inline(' '.join(lines[i:j]))}</p>")
            words += lines[i:j]
            i = j
        close()
        return "\n".join(out)


# ----- the pages
REPO = build.repo()
GITHUB = "https://github.com/" + REPO if REPO else ""


def base():
    """The folder of the website on its server: / or /project/."""
    owner, _, name = REPO.lower().partition("/")
    return "/" if not REPO or name == owner + ".github.io" else f"/{REPO.split('/')[1]}/"


def address():
    owner, _, name = REPO.lower().partition("/")
    return f"https://{owner}.github.io{base()}" if REPO else ""


# the lines that install the app, as they stand in the guides. The website knows its own address
LINES = re.compile(r"https://[\w.-]+\.github\.io/(?:[\w.-]+/)?(?=install\.(?:sh|ps1))")


def fill(name, **o):
    t = build.read(os.path.join(SITE, name))
    t = re.sub(r"\{\{(\w+)\}\}", lambda m: str(o[m.group(1)]), t)
    return t


def nav(up, here):
    out = []
    for group, l in GUIDES:
        out.append(f"<h2>{group}</h2><ul>")
        for f, a, n, _ in l:
            out.append(f'<li><a href="{up}{a}/"{" aria-current=page" if a == here else ""}>{html.escape(n)}</a></li>')
        out.append("</ul>")
    return "".join(out)


def download(k):
    return f"{GITHUB}/releases/latest/download/{FILES[k]}" if GITHUB else "install/"


def frame(up, title, text, **o):
    return fill(
        "page.html",
        up=up,
        title=html.escape(title),
        about=html.escape(text),
        code=f'<a href="{GITHUB}" rel="noopener">GitHub</a>' if GITHUB else "",
        version=build.version(),
        image=f'<meta property="og:image" content="{address()}pictures/show.jpg">' if REPO else "",
        **o,
    )


def pages():
    """Every guide as (address, page object, html)."""
    out = []
    for f, a, n, about in ALL:
        p = Page(f)
        out.append((f, a, n, about, p, p.render(LINES.sub(address(), build.read(os.path.join(ROOT, f))) if REPO else build.read(os.path.join(ROOT, f)))))
    return out


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def make():
    build.build(quiet=True)
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)
    done, search = pages(), []
    for k, (f, a, n, about, p, body) in enumerate(done):
        heads = [h for h in p.heads if h[0] == 2]
        toc = "".join(f'<li><a href="#{s}">{html.escape(t)}</a></li>' for _, t, s in heads) if 2 < len(heads) < 40 else ""
        more = ""
        for j, word in ((k - 1, "Before"), (k + 1, "Next")):
            if 0 <= j < len(done):
                more += f'<a class="{word.lower()}" href="../{done[j][1]}/"><span>{word}</span>{html.escape(done[j][2])}</a>'
        edit = f'<p class="edit"><a href="{GITHUB}/edit/main/{f}" rel="noopener">Improve this page</a></p>' if GITHUB and not f.startswith(("docs/names", "docs/parts", "docs/EVERY")) else ""
        main = f'<div class="guide"><nav class="list" aria-label="Guides"><details><summary>All guides</summary>{nav("../", a)}</details></nav><main id="text"><article><h1 class="sung"><span>{html.escape(p.title)}</span></h1>{body}{edit}</article><nav class="more" aria-label="More">{more}</nav></main><aside class="here">{"<h2>On this page</h2><ul>" + toc + "</ul>" if toc else ""}</aside></div>'
        write(os.path.join(OUT, a, "index.html"), frame("../", f"{p.title} | Lyrics", about, body=main, kind="docs"))
        for head, text, spot in p.parts if a != "everything" else []:
            text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
            text = re.sub(r"\s+", " ", re.sub(r"[`*|]|<[^>]+>", " ", text)).strip()
            search.append({"p": p.title, "h": re.sub(r"[`*]", "", head), "u": f"{a}/" + (f"#{spot}" if head else ""), "t": text[:1600]})
    write(os.path.join(OUT, "search.json"), json.dumps(search, ensure_ascii=False, separators=(",", ":")))
    lists = "".join(
        f'<div><h3>{g}</h3><ul>' + "".join(f'<li><a href="{a}/">{html.escape(n)}</a><p>{html.escape(t)}</p></li>' for _, a, n, t in l) + "</ul></div>" for g, l in GUIDES
    )
    home = fill("home.html", guides=lists, version=build.version(), here=address() or "https://YOUR-NAME.github.io/Lyrics/", releases=f"{GITHUB}/releases" if GITHUB else "install/", **{k.replace("-", "_"): download(k) for k in FILES})
    write(os.path.join(OUT, "index.html"), frame("", "Lyrics: play a song, and watch the words", "Turns the music you play into a show of words, and into games. Free, for macOS, Windows, Linux, Android and the browser.", body=home, kind="home"))
    lost = '<main class="lost" id="text"><h1 class="sung"><span>La la la</span></h1><p>Even singers forget a line. This page is not there.</p><p><a class="go" href="./">To the start</a></p></main>'
    write(os.path.join(OUT, "404.html"), frame(base(), "Not found | Lyrics", "This page is not there.", body=lost, kind="lost").replace('href="./"', f'href="{base()}"'))
    # the lines for the terminal: they need to know which project they belong to
    if REPO:
        for n in ("install.sh", "install.ps1"):
            write(os.path.join(OUT, n), build.read(os.path.join(SITE, n)).replace("{{repo}}", REPO).replace("{{address}}", address()))
    # the files that all pages share, and the app itself
    for n in ("style.css", "script.js"):
        shutil.copy2(os.path.join(SITE, n), OUT)
    fonts = os.path.join(ROOT, "web", "fonts")
    for a, b in (("lx/kanit-latin-italic.woff2", "kanit-italic"), ("lx/kanit-latin.woff2", "kanit"), ("any/nunito-sans.woff2", "nunito-sans"), ("any/jetbrains-mono.woff2", "jetbrains-mono")):
        os.makedirs(os.path.join(OUT, "fonts"), exist_ok=True)
        shutil.copy2(os.path.join(fonts, a), os.path.join(OUT, "fonts", b + ".woff2"))
    shutil.copytree(os.path.join(ROOT, "docs", "pictures"), os.path.join(OUT, "pictures"))
    shutil.copytree(os.path.join(ROOT, "site", "videos"), os.path.join(OUT, "videos"))
    shutil.copytree(os.path.join(ROOT, "web"), os.path.join(OUT, "play"), ignore=shutil.ignore_patterns(".DS_Store"))
    for n in ("icon-192.png", "icon-512.png", "icon-full.png"):
        shutil.copy2(os.path.join(ROOT, "web", n), OUT)
    for n in ("NOTICES.txt", "LICENSE"):
        shutil.copy2(os.path.join(ROOT, n), os.path.join(OUT, n if "." in n else n + ".txt"))
    write(os.path.join(OUT, ".nojekyll"), "")
    if REPO:
        write(os.path.join(OUT, "robots.txt"), f"User-agent: *\nAllow: /\nSitemap: {address()}sitemap.xml\n")
        write(os.path.join(OUT, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{address()}{a}</loc></url>\n" for a in ["", "play/"] + [x[1] + "/" for x in done]) + "</urlset>\n")
    size = sum(os.path.getsize(os.path.join(b, n)) for b, _, l in os.walk(OUT) for n in l)
    print(f"made dist/site: {len(done) + 2} pages and the app, {size / 1e6:.0f} MB" + (f", for {address()}" if REPO else ""))


def check():
    """Links that lead nowhere, and things that a mod can use but no guide tells."""
    wrong, marks = [], {}
    done = pages()
    for f, a, n, about, p, body in done:
        marks[f] = {s for _, _, s in p.heads}
    for f, a, n, about, p, body in done:
        for to, mark in p.links:
            if to in marks:
                mark and mark not in marks[to] and wrong.append(f"{f}: there is no part #{mark} in {to}")
            elif not os.path.exists(os.path.join(ROOT, to)):
                wrong.append(f"{f}: {to} does not exist")
    for f in ("README.md", "docs/README.md"):
        p = Page(f, "")
        p.render(build.read(os.path.join(ROOT, f)))
        wrong += [f"{f}: {to} does not exist" for to, _ in p.links if to not in marks and not os.path.exists(os.path.join(ROOT, to))]
    told = build.read(os.path.join(ROOT, "docs", "REFERENCE.md"))
    code = build.read(os.path.join(ROOT, "src", "mods", "api.js"))
    api = code[code.index("    api = {") :]
    names = set(re.findall(r"^      (?:get )?(\w+)(?::|\(|,)", api, flags=re.M)) - {"get", "m"}
    wrong += [f"docs/REFERENCE.md does not tell about Lyrics.{n}" for n in sorted(names) if f"Lyrics.{n}" not in told]
    keys = re.search(r'known =\s*"([^"]+)"', build.read(os.path.join(ROOT, "src", "mods", "add.js"))).group(1).split()
    wrong += [f"docs/REFERENCE.md does not tell about {n} in mod.json" for n in keys if f"`{n}`" not in told]
    tale = build.read(os.path.join(ROOT, "docs", "ARCHITECTURE.md"))
    wrong += [f"docs/ARCHITECTURE.md does not tell about src/{n}" for n in build.parts() if not n.startswith("vendor/") and f"`{n.split('/')[1]}`" not in tale]
    import everything
    import names as lists

    wrong += lists.old() + everything.old()
    if wrong:
        sys.exit("\n".join(wrong) + f"\n\n{len(wrong)} things to put right")
    print(f"{len(done)} guides, {len(names)} functions and {len(keys)} names in mod.json are told about, no link is broken")


def serve(port=8766):
    import functools, http.server, webbrowser

    make()
    print(f"running at http://localhost:{port}/  (press Ctrl and C to stop)")
    webbrowser.open(f"http://localhost:{port}/")
    http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(http.server.SimpleHTTPRequestHandler, directory=OUT)).serve_forever()


if __name__ == "__main__":
    try:
        check() if "--check" in sys.argv else serve() if "--serve" in sys.argv else make()
    except (Trouble, build.Trouble) as e:
        sys.exit("Not built: " + str(e))
    except KeyboardInterrupt:
        print()
