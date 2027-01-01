#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Opens the app in a browser with a pretend player behind it and tries everything once.

    pip install playwright && playwright install chromium
    python3 build.py && python3 tests/check.py            all checks (about five minutes)
    python3 tests/check.py menu games                     only some of them
    python3 tests/check.py --show                         watch it happen
    python3 tests/check.py --webkit                       in WebKit, the engine of Safari, of the Mac window and of Linux
    python3 tests/check.py --again                        what fails gets a second chance (for slow machines)
    python3 tests/check.py --again --release              one or two small failures are told, but do not count

Any mistake on the page makes a check fail. The song is made up, and nothing is loaded from the internet.
"""
import base64, hashlib, json, os, re, shutil, subprocess, sys, threading, time, types, urllib.parse, urllib.request

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORDS = """Paper lanterns over the river tonight
Every window is a little light
Turn the music up and let it ring
We could dance until the morning birds sing

Fire in the sky and gold on the ground
Hold my hand we are never coming down
Phone keeps ringing but I let it go
Dancing with the thunder in the first snow

Money on the table and a crown on my head
Hearts and stars are what the fortune said
Fast cars running on a neon street
All night long I follow the beat""".split("\n")

# the player: always the same song, seconds that pass, play and pause. (docs/PORTING.md explains LyricsHost)
PLAYER = """(() => {
  window.__LYRICS_TEST = 1;
  const S = (window.__player_ = { at: performance.now(), pos: 0, on: true, title: %(title)s, artist: %(artist)s, dur: %(dur)s });
  S.now = () => S.pos + (S.on ? (performance.now() - S.at) / 1000 : 0);
  S.go = (t) => { S.pos = t; S.at = performance.now(); };
  const later = (v) => new Promise((ok) => setTimeout(() => ok(v), 40));
  window.LyricsHost = {
    name: "Test", ops: ["now", "player", "get", "open", "search"], can: {},
    ask(op, d) {
      if (op === "now") return later({ state: S.on ? "playing" : "paused", title: S.title, artist: S.artist, cover: "", pos: S.now(), dur: S.dur, app: "test" });
      if (op === "player") { const p = S.now(); if (d.do === "playpause") { S.pos = p; S.at = performance.now(); S.on = !S.on; } if (d.do === "seek") S.go(d.to); return later(""); }
      if (op === "get" && /lrclib/.test(d.url)) return later(JSON.stringify(/api.get/.test(d.url) ? { syncedLyrics: %(lrc)s, duration: S.dur } : []));
      if (op === "get" && /api.github/.test(d.url)) return later(JSON.stringify({ tag_name: "v99.1" }));
      if (op === "open") window.__opened = d.url;
      if (op === "get" && /itunes/.test(d.url)) return later(JSON.stringify({ results: [{ trackName: S.title, artistName: S.artist, primaryGenreName: "Pop", trackTimeMillis: S.dur * 1000 }] }));
      return later("");
    },
  };
  localStorage.getItem("hud_stage") || localStorage.setItem("hud_stage", JSON.stringify({ party: 0, quality: 3 }));
})();"""


class Page:
    # host: another window around the page than the usual one. at: an address for it, instead of the file.
    # phone: fingers instead of a mouse. net: what sites answer, as {part of the address: function(request) -> (status, text)}. shell: runs commands, as on a Mac
    def __init__(self, play, title="Paper Lanterns", artist="The Testers", size=(1180, 720), host=None, at=None, net=None, shell=None, phone=False, **store):
        lines, t = [], 3.0
        for w in WORDS:
            lines.append("[%02d:%05.2f]%s" % (t // 60, t % 60, w))
            t += 3.0 if w else 5.0
        kind = play.webkit if "--webkit" in sys.argv else play.chromium
        args = {} if "--webkit" in sys.argv else {"args": ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"]}
        if os.environ.get("CHROME"):
            args["executable_path"] = os.environ["CHROME"]
        self.browser = kind.launch(headless="--show" not in sys.argv, **args)
        self.page = self.browser.new_page(viewport=dict(width=size[0], height=size[1]), service_workers="block", **(dict(has_touch=True, is_mobile=True, device_scale_factor=2) if phone else {}))
        self.wrong = []
        self.page.on("pageerror", lambda e: self.wrong.append(str(e)[:300]))
        self.page.on("console", lambda m: self.wrong.append(m.text[:300]) if m.type == "error" and "ERR_" not in m.text and "Failed to load" not in m.text else None)
        self.page.add_init_script("(()=>{const s=%s;for(const k in s)localStorage.getItem(k)===null&&localStorage.setItem(k,s[k])})()" % json.dumps(store))
        usual = PLAYER % dict(title=json.dumps(title), artist=json.dumps(artist), dur=round(t + 6), lrc=json.dumps("\n".join(lines)))
        if shell:
            self.page.expose_function("__bash", shell)
        self.page.add_init_script(usual if host is None else host)
        self.page.route("**/*", lambda r: self.answer(r, at, net or {}))
        self.page.goto(at or "file://" + ROOT + "/web/index.html")
        if host is None:
            self.page.wait_for_function("() => window.__lyr && window.__lyr.lines && window.__lyr.lines.length > 5", timeout=40000)
        else:
            self.page.wait_for_function("() => window.__in && document.querySelector('.hm4-lists')", timeout=40000)

    def answer(self, r, at, net):
        u = r.request.url
        if u.startswith(("file:", "blob:", "data:")):
            return r.continue_()
        for part, f in net.items():
            if part in u:
                # (a browser asks first whether it may send a ticket)
                status, text = (204, "") if r.request.method == "OPTIONS" else f(r.request)
                h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "content-type": "text/html" if text.startswith("<") else "application/json"}
                return r.fulfill(status=status, body=text, headers=h)
        if at and u.startswith(at):
            f = os.path.join(ROOT, "web", u[len(at):].split("?")[0].split("#")[0] or "index.html")
            if os.path.isfile(f):
                return r.fulfill(path=f)
        r.abort()

    def do(self, js, arg=None):
        return self.page.evaluate(js, arg)

    def wait(self, seconds):
        self.page.wait_for_timeout(int(seconds * 1000))

    def set(self, **choices):
        self.do("(d) => window.dispatchEvent(new CustomEvent('lyrics-set', { detail: d }))", choices)

    def go(self, t):
        self.do("(t) => window.__player_.go(t)", t)

    def close(self):
        self.browser.close()
        assert not self.wrong, "mistakes on the page:\n    " + "\n    ".join(sorted(set(self.wrong))[:6])


def words(play):
    """the words show up and move on with the song"""
    p = Page(play)
    p.go(4)
    p.wait(2.5)
    a = p.do("() => document.querySelector('.cam').innerText || document.querySelector('.w6s').innerText")
    p.go(16)
    p.wait(2.5)
    b = p.do("() => document.querySelector('.cam').innerText || document.querySelector('.w6s').innerText")
    assert a and b and a != b, "the words do not move: %r, %r" % (a, b)
    p.close()


def menu(play):
    """every page of the menu opens"""
    p = Page(play)
    for n in p.do("() => Object.keys(window.__in.Menu.pages)"):
        p.do("(n) => window.__menu(n)", n)
        p.wait(0.7)
        assert len(p.do("() => document.querySelector('.mn4-in').innerText")) > 20, "the page %s is empty" % n
    # behind the menu the show is only a few soft colors, and it comes back afterwards
    small = "() => { const l = document.querySelector('.ls'); return l.classList.contains('under5') && l.querySelector('canvas').width === 480; }"
    p.set(quality=1)
    p.page.wait_for_function(small, timeout=20000)
    p.do("() => window.__in.Menu.close()")
    p.page.wait_for_function("() => !document.querySelector('.ls').classList.contains('under5') && document.querySelector('.ls > canvas').width !== 480", timeout=20000)
    p.close()


LYRICS = r"""() => {
  const Lrc = window.__in.Lrc, bad = [], t = (n, a, b) => { a = JSON.stringify(a); b = JSON.stringify(b); a === b || bad.push(`${n}: got ${a}, not ${b}`); };
  t('several times',Lrc.clean("[ti:x]\n[00:12.00][01:30.5]Hey there\n[00:20.00]Two"),"[00:12.00]Hey there\n[00:20.00]Two\n[01:30.50]Hey there");
  t('offset',Lrc.clean("[offset:+500]\n[00:12.00]<00:12.00>Hey <00:13.00>you"),"[00:11.50]<00:11.50>Hey <00:12.50>you");
  t('colon',Lrc.clean("[00:12:50]Hey\r\n[00:14.123]You"),"[00:12.50]Hey\n[00:14.12]You");
  t('notes',Lrc.clean("[00:01.00]♪\n[00:12.00]Don&#39;t &amp; <i>stop</i>\n[00:20.00] ♪ ♪"),"[00:01.00]\n[00:12.00]Don't & stop\n[00:20.00]");
  t('credits',Lrc.clean("[00:00.00]作词 : Someone\n[00:01.00]作曲 : Other\n[00:02.00]Produced by: Kim\n[00:12.00]Hey\n[00:15.00]You"),"[00:12.00]Hey\n[00:15.00]You");
  t('intro pause stays',Lrc.clean("[00:01.00]\n[00:12.00]Hey"),"[00:01.00]\n[00:12.00]Hey");
  t('parts',Lrc.clean("PLAIN::[Chorus]\nHey you\n[Verse 2: Kim]\nChorus:\nHook me up\nDrop\n(Repeat x2)\nBridge over water\n12Embed"),"PLAIN::\nHey you\n\n\nHook me up\nDrop\n\nBridge over water\n");
  t('only credits',Lrc.clean("PLAIN::"),"");
  t('words by us is sung',Lrc.clean("PLAIN::Music: it is everything\nHey"),"PLAIN::Hey");
  t('timed zero',Lrc.timed("[00:00.00]a\n[00:00.00]b\n[00:00.00]c",200),false);
  t('timed far',Lrc.timed("[00:10.00]a\n[05:00.00]b",200),false);
  t('timed ok',Lrc.timed("[00:10.00]a\n[03:00.00]b",200),true);
  for(const [a,b] of [["Song - Meditation","Song - Meditation"],["Hello (Deliver Me)","Hello (Deliver Me)"],["Stay (with Someone)","Stay"],["Hey - 2011 Remaster","Hey"],["Hey (feat. X) - Radio Edit","Hey"],["Alive","Alive"],["Live Forever","Live Forever"],["(Interlude)","(Interlude)"],["Hey ft. Kim","Hey"],["One - Two","One - Two"],["Butter - Official Video","Butter"]]) t('title '+a,Lrc.title(a),b);
  for(const [a,b] of [["Lil Nas X","Lil Nas X"],["A x B","A"],["Tyler, The Creator","Tyler"],["IU","IU"]]) t('singer '+a,Lrc.singer(a),b);
  t('the/the',Lrc.sameSinger("The Weeknd","The Beatles"),false); t('IU',Lrc.sameSinger("IU","IU, Suga"),true); t('U2',Lrc.sameSinger("U2","U2"),true); t('spaces',Lrc.sameSinger("BLACKPINK","Black Pink"),true); t('hangul',Lrc.sameSinger("아이유","아이유 (IU)"),true); t('dj',Lrc.sameSinger("DJ A","DJ B"),false);
  t('hello',Lrc.sameTitle("Hello","Hello Goodbye"),false); t('rem',Lrc.sameTitle("Hey Jude - Remastered 2015","Hey Jude"),true); t('punct',Lrc.sameTitle("Don’t Stop","Dont stop!"),true);
  const L=(trackName,artistName,duration,s=1,more={})=>Object.assign({trackName,artistName,duration,plainLyrics:"a\nb",syncedLyrics:s?"[00:10.00]a\n[02:00.00]b":null},more);
  const S={track:"Stay",artist:"The Kids",dur:180};
  t('wrong song',Lrc.best([L("Go","The Kids",180),L("Stay","The Others",180)],S)||0,0);
  t('right one',Lrc.best([L("Stay (Remix)","The Kids",181),L("Stay","The Kids",183),L("Stay","The Kids",180,0)],S).x.duration,183);
  t('far synced or near plain',Lrc.best([L("Stay","The Kids",192),L("Stay","The Kids",180,0)],S).x.duration,180);
  t('other letters',Lrc.best([L("밤편지","IU",253)],{track:"밤편지",artist:"아이유",dur:253}).x.artistName,"IU");
  t('raw fallback',Lrc.raw({syncedLyrics:"[00:00.00]Hey\n[00:00.00]You"},200),"PLAIN::Hey\nYou");
  t('without spaces',Lrc.spaced("もう一度だけ君に会いたくて").split(" ").every((w)=>[...w].length<7),true);
  t('together again',Lrc.close(Lrc.spaced("我们在雨中慢慢地走回家")),"我们在雨中慢慢地走回家");
  t('Korean stays',Lrc.spaced("Hello 안녕 내 사랑"),"Hello 안녕 내 사랑");
  return bad;
}"""


def lyrics(play):
    """lyrics from many hands come into the same form, and the right song is picked from the library"""
    p = Page(play)
    bad = p.do(LYRICS)
    assert not bad, "\n    ".join(bad)
    p.close()


# plays every theme for the words from its first line to its last one, on a clock of its own, wide and upright
THEMES = """async () => {
  const L = ["Paper lanterns over the river", "Hold on", "I never thought that we would walk so far away from the city lights tonight", "\\uc548\\ub155 \\ub0b4 \\uc0ac\\ub791 forever", "Dancing till the morning"], bad = [];
  let t = 1;
  const lines = L.map((x, i) => { const w = x.split(" "), t0 = t; t += 3; return { t: t0, text: x, ln: i, words: w.map((s, j) => ({ s, a: t0 + (j * 2.2) / w.length, b: t0 + ((j + 1) * 2.2) / w.length, kw: "", hold: j === w.length - 1 })) }; });
  for (const id of Object.keys(window.__w6.list)) {
    if (innerWidth < innerHeight && !window.__w6.list[id].tall) continue;
    const box = document.createElement("div");
    box.className = "w6 w6-" + id + " full here";
    document.querySelector("#w").append(box);
    try {
      const run = window.__w6.play(id, box, { lines, meta: { track: "Paper City Lights", artist: "The Night Shift", art: "" }, sKey: "x", seed: 3 }, 0, L.length - 1, {});
      for (let re = 0, now = 1000; re < 17; re += 0.05, now += 50) run.frame({ re, now, dt: 0.05, beat: 0.4, phase: 0, bpm: 115, bass: 0.5, spec: null, playing: true, gl: null });
      run.size(); // (a new window size builds it up again)
      if (!box.children.length) bad.push(id + " shows nothing");
      run.end();
    } catch (e) { bad.push(id + ": " + e.message); }
    box.remove();
    await new Promise((r) => setTimeout(r, 0));
  }
  return bad;
}"""


def themes(play):
    """every theme for the words plays from start to end, on wide and on upright screens, and in Hit the beat they can be switched"""
    for size in ((1180, 720), (420, 820)):
        p = Page(play, size=size)
        bad = p.do(THEMES)
        assert not bad, "\n    ".join(bad)
        if size[0] > 1000:
            p.go(3)
            p.set(party=2, players=0, ways=2)
            p.page.wait_for_function("() => window.__w6.on()", timeout=20000)
            p.page.keyboard.press("t")
            p.page.wait_for_function("() => !window.__w6.on()", timeout=20000)
        p.close()


def games(play):
    """every game starts, runs and stops, alone and with several players"""
    p = Page(play)
    for n in range(1, p.do("() => window.__cr.party.length")):
        p.go(2)
        p.set(party=n, players=0)
        p.wait(3)
    for players in (2, 4):
        p.set(party=2, players=1)
        p.wait(3)
    p.set(party=0, players=0)
    p.wait(1)
    p.close()


# every button that can be seen: is it inside of the window, does it lie on top where it is pressed, can its text be read?
BUTTONS = r"""() => {
  document.body.classList.add('awake');
  const out = [], nums = (c) => { const m = c.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; },
    light = (c) => { const f = (v) => ((v /= 255) < 0.04 ? v / 12.9 : ((v + 0.055) / 1.055) ** 2.4); return 0.21 * f(c[0]) + 0.72 * f(c[1]) + 0.07 * f(c[2]); };
  for (const e of document.querySelectorAll('button, input, select, summary, a[href]')) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (e.disabled || r.width < 4 || r.height < 4 || s.pointerEvents === 'none' || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const name = (e.textContent || e.title || e.getAttribute('aria-label') || e.className).trim().slice(0, 30), x = r.left + r.width / 2, y = r.top + r.height / 2;
    let rolls = false, away = false, faint = 1;
    for (let q = e; q && q !== document.body; q = q.parentElement) {
      const t = getComputedStyle(q); faint *= +t.opacity;
      if (q === e || !/auto|scroll|hidden/.test(t.overflowX + t.overflowY)) continue;
      const b = q.getBoundingClientRect();
      if (x < b.left || x > b.right || y < b.top || y > b.bottom) away = true;
      if (/auto|scroll/.test(t.overflowY) && q.scrollHeight > q.clientHeight + 4) rolls = true;
    }
    if (away || faint < 0.15) continue;  // (it can be scrolled to)
    if (r.left < -2 || r.right > innerWidth + 2 || (!rolls && (r.top < -2 || r.bottom > innerHeight + 2))) { out.push(name + ' is outside of the window'); continue; }
    const t = document.elementFromPoint(x, y);
    if (!rolls && t && t !== e && !e.contains(t)) out.push(`${name} is covered by ${String(t.className.baseVal ?? t.className) || t.tagName}`);
    if (e.tagName === 'BUTTON' && e.textContent.trim() && !e.querySelector('canvas, img')) {
      let b = [0, 0, 0, 0];
      for (let q = e; q && b; q = q.parentElement) {
        const t = getComputedStyle(q);
        if (t.backgroundImage !== 'none') { b = null; break; }
        const c = nums(t.backgroundColor), k = (1 - b[3]) * c[3];
        b = [0, 1, 2].map((i) => b[i] + c[i] * k).concat(b[3] + k);
        if (b[3] > 0.97) break;
      }
      if (b && b[3] > 0.8) { const f = light(nums(s.color)), g = light(b), k = (Math.max(f, g) + 0.05) / (Math.min(f, g) + 0.05); k < 2 && out.push(name + ' can hardly be read'); }
    }
  }
  return [...new Set(out)]; }"""


def layout(play):
    """in every game and on every screen of it no button is covered, outside of the window or unreadable, on wide and on upright windows"""
    click = "(s) => [...document.querySelectorAll(s)].filter((e) => e.checkVisibility())[0].click()"
    for size in ((1200, 680), (390, 800)):
        p = Page(play, size=size, lyr_hint6="1")

        def look(where, wait=0.8):
            p.do("() => document.body.classList.add('awake')")
            p.wait(wait)
            bad = p.do(BUTTONS)
            assert not bad, f"{where}, {size[0]} x {size[1]}: " + "; ".join(bad)

        p.go(3)
        look("the show", 1.2)
        p.set(party=2, players=1)
        look("who is playing", 1.5)
        p.page.keyboard.press("Enter")
        for _ in range(3):
            p.do(click, "[data-k=bot]")
            p.wait(0.2)
        look("who is playing, four of them")
        p.do(click, ".rm-foot .go")
        look("four players", 3.5)
        p.page.keyboard.press("Escape")
        look("four players, in a break")
        p.set(party=2, players=0)
        look("hit the beat", 3)
        p.do(click, "[data-k=sheet]")
        for n in range(1, 7):
            p.do("(n) => [...document.querySelectorAll('[data-k=page]')].find((b) => +b.dataset.v === n).click()", n)
            for i in range(8 if n == 2 else 1):
                n == 2 and p.do("(i) => [...document.querySelectorAll('[data-k=sec]')][i].click()", i)
                look(f"hit the beat, settings, page {n}, part {i + 1}", 0.35)
        p.do(click, "[data-k=done]")
        for n, name in ((3, "fill the gaps"), (4, "name that song"), (5, "cut the words"), (6, "night ride"), (7, "word tower"), (8, "orbit"), (p.do("() => window.__arc.IDS.indexOf('type')"), "type along")):
            p.set(party=n)
            look(name, 2)
            if n > 4:
                p.do("() => window.__arc.finish()")
                look(name + ", the result", 1.3)
        p.set(party=0)
        p.wait(0.6)
        for key, name in (("p", "picture of a line"), ("a", "all the words")):
            p.page.keyboard.press(key)
            look(name)
            p.page.keyboard.press("Escape")
            p.wait(0.4)
        p.close()


def looks(play):
    """every skin of Hit the beat, every note, road, view and world beside the road can be drawn, alone and with four players"""
    p = Page(play, lyr_hint6="1")
    p.go(3)
    p.set(party=2, players=0, quality=5)
    p.wait(2.5)
    p.do("() => { document.querySelector('[data-k=sheet]').click(); [...document.querySelectorAll('[data-k=page]')][1].click(); }")
    n = p.do("""async () => {
      const nap = (n) => new Promise((r) => setTimeout(r, n)), all = (s) => [...document.querySelectorAll(s)];
      let n = 0;
      for (let i = 0; i < 6; i++) {
        all('[data-k=sec]')[i].click();
        for (const v of all('[data-k=set]').map((b) => b.dataset.v)) { const b = all('[data-k=set]').find((x) => x.dataset.v === v); if (b) { b.click(); n++; await nap(90); } }
      }
      for (let i = 0; i < 12; i++) { all('[data-k=sec]')[0].click(); all(i % 2 ? '[data-k=lucky]' : '[data-k=mixup]')[0].click(); n++; await nap(160); }
      all('[data-k=done]')[0].click();
      return n; }""")
    assert n > 200, f"only {n} choices were tried"
    for skin in (16, 28, 30):
        p.do("(skin) => localStorage.setItem('lyr_fest', JSON.stringify(Object.assign({ v: 3 }, skin)))", dict(solid=1 + skin % 5, path=skin % 7, stage=skin % 11, road=10 + skin % 12, view=skin % 6))
        p.set(party=2, players=1)
        p.wait(1.2)
        p.page.keyboard.press("Enter")
        p.do("() => { for (let i = 0; i < 3; i++) document.querySelector('[data-k=bot]').click(); document.querySelector('.rm-foot .go').click(); }")
        p.wait(3)
        p.set(party=0, players=0)
        p.wait(0.5)
    p.close()


def styles(play):
    """every background can be drawn, every lettering can be seen"""
    p = Page(play)
    bad = p.do("""async () => { const c = document.createElement('canvas'), P = window.__in.Mods.list[0].api.parts, G = P.makeGen(c, true), bad = [];
      for (const id of P.StyleIds) { if (!id) continue; for (let i = 0; i < 400 && !G.cut(id) && !G.bad[id]; i++) await new Promise((r) => setTimeout(r, 5)); G.bad[id] && bad.push(id); }
      return bad; }""")
    assert not bad, "these backgrounds do not work: " + ", ".join(bad)
    # every lettering can be seen on its page: a color, a fill that is cut to the letters, or an outline
    bad = p.do("""async () => { const nap = (n) => new Promise((r) => setTimeout(r, n)), clear = (c) => /, 0\\)$|transparent/.test(c);
      window.__in.Menu.open('Styles'); await nap(400);
      [...document.querySelectorAll('.tabs5 button')].find((b) => b.textContent === 'Lettering').click(); await nap(900);
      return [...document.querySelectorAll('.gal4 .it4')].filter((e) => { const c = getComputedStyle(e.querySelector('.l'));
        return clear(c.color) && !(/^text\\b/.test(c.webkitBackgroundClip) && c.backgroundImage !== 'none') && !(parseFloat(c.webkitTextStrokeWidth) > 0 && !clear(c.webkitTextStrokeColor)); })
        .map((e) => e.querySelector('.nm').textContent); }""")
    assert not bad, "these letterings cannot be seen in the gallery: " + ", ".join(bad)
    p.close()


def shows(play):
    """every part of a song with a show of its own draws without a mistake, and the words stay in the window"""
    for title, artist in (("SaWaDiKa", "LISA"), ("Run it Up", "Softwilly"), ("Traa", "Softwilly")):
        p = Page(play, title, artist, hud_stage=json.dumps(dict(party=0, quality=2)))  # (the lowest levels leave them out)
        p.page.wait_for_function("() => { const s = window.__lyr.extra.song; return s && s.info && s.info().secs; }", timeout=15000)
        for i in range(p.do("() => window.__lyr.extra.song.info().secs.length")):
            p.do("(i) => (window.__lyr.extra.song.force = i)", i)
            p.go(12.2)  # (a long line)
            p.wait(1.7)
            out = p.do("""() => [...document.querySelectorAll('.shot:not(.out) .w[data-s=sung]')].filter((w) => { const r = w.getBoundingClientRect();
              return r.left < -12 || r.top < -12 || r.right > innerWidth + 12 || r.bottom > innerHeight + 12; }).map((w) => w.textContent)""")
            assert not out, f"{title}, part {i + 1}: these words are outside of the window: " + " ".join(out)
        p.close()
    p = Page(play, "GRUNK", "Softwilly", hud_stage=json.dumps(dict(party=0, quality=2)))
    for t in (3, 9, 17, 26, 34, 42, 50):
        p.go(t)
        p.wait(1.2)
    p.close()


def mods(play):
    """the mod that comes along runs, the template has no mistakes, and all of it can be switched off again"""
    p = Page(play)
    p.do("async () => { const M = window.__in.Mods; await M.born('all', M.start_(M.KINDS.map((k) => k[0]), 'All of it')); }")
    p.wait(2)
    wrong = p.do("() => window.__in.Mods.list.flatMap((m) => m.errors.map((e) => `${m.id}/${e.file}:${e.line} ${e.text}`))")
    assert not wrong, "mistakes in mods:\n    " + "\n    ".join(wrong)
    for t in (4, 14, 26, 40):
        p.go(t)
        p.wait(1.5)
    p.do("() => window.__in.Mods.list.forEach((m) => window.__in.Mods.turn(m, false))")
    p.wait(1.5)
    p.do("() => window.__in.Mods.list.forEach((m) => window.__in.Mods.turn(m, true))")
    p.wait(1.5)
    p.do("async () => window.__in.Mods.remove(window.__in.Mods.find('all'))")
    p.wait(1)
    p.close()


def additions(play):
    """everything a mod can add does what it says: effects, rides, sounds, players, words, languages, keys, buttons"""
    p = Page(play)
    p.do("async () => { const M = window.__in.Mods; await M.born('all', M.start_(M.KINDS.map((k) => k[0]), 'All of it')); }")
    p.wait(1)
    p.do("""() => { const L = (window.L = window.__in.Mods.find('all').api); window.nap = (n) => new Promise((r) => setTimeout(r, n));
      window.seen = []; for (const e of ['pause', 'play', 'seek', 'setting', 'game', 'mood']) L.on(e, () => seen.includes(e) || seen.push(e)); L.set({ themes: 'Never' }); }""")
    got = p.do("""async () => { const P = L.parts, out = {};
      out.effect = Object.values(P.sceneName).includes('Paper stars');
      L.fire('Paper stars');
      out.genre = P.genreOf('Maritime') === 'seashanty' && P.genreOf('Rock') === 'rock';
      out.mood = L.choices('mood').includes('Homesick');
      out.band = P.Band.tables.usual.classic.length === 5;
      L.set({ ride: 'Snail', rides: 'Rides only' }); __player_.go(6); await nap(2500);
      out.ride = !!document.querySelector('.world img');
      L.set({ ride: 'Auto', rides: 'Lines only', visualizer: 'City lights' }); await nap(300);
      out.settings = L.now.settings.visualizer === 'City lights';
      // a function with something around it, and nothing left of it afterwards
      let n = 0; const back = L.wrap('capital', (old, x) => (n++, old(x) + '!')); out.wrap = P.capital('a') === 'A!'; back(); out.unwrap = P.capital('a') === 'A' && n === 1;
      // one that is broken does no harm
      const bad = L.wrap('capital', () => { throw Error('on purpose'); }); out.safe = P.capital('a') === 'A'; bad();
      let pressed = 0; const k = L.addKey({ key: 'q', run: () => pressed++ }), b = L.addButton({ name: 'Push me', run: () => pressed++ });
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'q', bubbles: true })); document.body.classList.add('awake'); await nap(700);
      [...document.querySelectorAll('.bar4-nav button')].find((x) => x.textContent === 'Push me').click(); out.pressed = pressed === 2; k(); b();
      const w = L.without({ backgrounds: 'Galaxy', words: 'paper' }); out.without = P.Styles.galaxy.off === true && P.effectForWord('paper') === null; w(); out.with = !P.Styles.galaxy.off;
      return out; }""")
    assert all(got.values()), "these did not work: " + ", ".join(k for k, v in got.items() if not v)
    got = p.do("""async () => { const out = {};
      // the menus in another language, and back again
      const undo = L.addLanguage({ name: 'Test', texts: { Styles: 'Aussehen', '{} moves. Some wait for a word, others come with the beat when they suit the music. Point at one to see it.': 'Es sind {}' } });
      window.__menu('Styles'); await nap(500); out.menu = document.querySelector('.mn4-nav .cur').textContent === 'Aussehen';
      [...document.querySelectorAll('.tabs5 button')].find((x) => x.textContent === 'Moves').click(); await nap(400); out.number = /^Es sind [0-9]+$/.test(document.querySelector('.mn4-in p').textContent);
      window.__in.Menu.close(); undo(); window.__menu('Styles'); await nap(300); out.back = document.querySelector('.mn4-nav .cur').textContent === 'Styles'; window.__in.Menu.close();
      // words from somewhere else, and a player from somewhere else
      L.addLyrics({ name: 'Mine', first: true, find: async (s) => s.title === 'Other song' && '[00:01.00]Words from a mod\\n[00:04.00]And a second line of them\\n[00:08.00]The third one' });
      const calls = []; let at = performance.now();
      L.addPlayer({ name: 'Radio', first: true, now: () => ({ title: 'Other song', artist: 'Somebody', position: (performance.now() - at) / 1000, length: 60, playing: true }), control: (what, to) => calls.push(what + (to || '')) });
      for (let i = 0; i < 40 && !(L.now.song && L.now.song.title === 'Other song' && L.now.lines.length); i++) await nap(200);
      out.player = !!L.now.song && L.now.song.title === 'Other song'; out.words = !!L.now.lines[0] && L.now.lines[0].text === 'Words from a mod';
      L.player.toggle(); L.player.next(); L.player.seek(30); await nap(200); out.control = calls.join() === 'toggle,next,seek30';
      return Object.assign(out, { calls: calls.join() || 'none' }); }""")
    assert all(got.values()), f"these did not work: {got}"
    p.set(party=2, players=0)
    p.wait(1.5)
    p.set(party=0)
    p.wait(0.5)
    seen = p.do("() => seen")
    assert {"setting", "game"} <= set(seen), f"these were not told: {seen}"
    wrong = p.do("() => window.__in.Mods.list.flatMap((m) => m.errors.map((e) => e.text)).filter((t) => t !== 'on purpose')")
    assert not wrong, "mistakes in mods: " + ", ".join(wrong)
    p.do("() => window.__in.Mods.list.forEach((m) => window.__in.Mods.turn(m, false))")
    p.wait(1.5)
    left = p.do("() => window.__in.Tongue ? window.__in.Tongue.list.length : 0")
    assert not left
    p.close()


def mistakes(play):
    """a mistake in a mod is told with its file and line, and the show goes on"""
    p = Page(play)
    files = {"mod.json": '{ "name": "Oops",\n "backgrounds": [{ "name": "a", "file": "gone.png" }],\n "code": "mod.js" }', "mod.js": "\n\nnothing.here();\n"}
    p.do("async (f) => window.__in.Mods.born('oops', f)", files)
    p.wait(0.5)
    got = p.do("() => window.__in.Mods.find('oops').errors.map((e) => e.file + ':' + e.line)")
    assert got == ["mod.json:2", "mod.js:3"], got
    p.go(8)
    p.wait(1.5)
    assert p.do("() => window.__lyr.re") > 7
    p.close()


def packs(play):
    """a song goes into a pack and comes out the same on another computer"""
    p = Page(play)
    p.do("async () => { const { Songs } = window.__in; await Songs.keep(Songs.now(), { map: 'map.txt', words: 'words.lrc', look: { background: 'Galaxy' }, links: { youtube: 'https://www.youtube.com/watch?v=abc' } }, { 'map.txt': 'level: Hard\\n1.0 1\\n1.5 2 0.5\\n2.0 3+4\\n', 'words.lrc': 'Paper one\\nPaper two\\n' }); }")
    data = p.do("""async () => { const I = window.__in, m = I.Songs.list[0].m; let blob; const give = I.Packs.give; I.Packs.give = async (b) => ((blob = b), ''); await I.Packs.mod(m); I.Packs.give = give;
      const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; b.forEach((x) => (s += String.fromCharCode(x))); return btoa(s); }""")
    p.close()
    assert base64.b64decode(data)[:2] == b"PK"
    q = Page(play)
    q.do("async (b) => window.__in.Packs.open(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))]), 'x.lyrpack')", data)
    q.wait(0.6)
    q.do("() => [...document.querySelectorAll('.pk7 .btn4')].find((b) => b.textContent === 'Add').click()")
    q.wait(1.5)
    got = q.do("() => { const s = window.__in.Songs.list[0]; return [s.title, s.links.youtube, s.map.levels[2].length, s.map.levels[2][1].len, !!s.look, window.__in.Songs.how(s)]; }")
    assert got == ["Paper Lanterns", "https://www.youtube.com/watch?v=abc", 4, 0.5, True, "youtube"], got
    # words without times count, too, and an empty note maker has nothing odd in it
    assert q.do("() => window.__in.Songs.words('Paper Lanterns', 'The Testers')").startswith("PLAIN::Paper one")
    said = q.do("async () => { const I = window.__in; await I.Maker.open(I.Songs.now()); await new Promise((r) => setTimeout(r, 600)); I.Maker.levels = []; I.Maker.panel(); return I.Maker.side.innerText; }")
    assert "Suggest notes" in said and "false" not in said and "undefined" not in said, said
    q.close()


def versions(play):
    """notes made for one version of a song find their place in another one"""
    p = Page(play)
    got = p.do("""() => { let x = 7; const R = () => (x = (x * 16807) % 2147483647) / 2147483647, N = [], H = [];
      for (let t = 3; t < 170; t += [0.25, 0.5, 0.5, 0.75][Math.floor(R() * 4)]) N.push({ t });
      return [0, 0.8, -2.35, 11].map((s) => { const hits = N.filter(() => R() > 0.1).map((n) => ({ t: n.t + s + (R() - 0.5) * 0.02, k: 0.8 })).filter((h) => h.t > 0);
        return window.__in.Songs.fit(N, hits, 0, 185, true); }); }""")
    assert got == [0, 0.8, -2.35, 11], got
    p.close()


# a window that can exchange itself, like the ones for Windows and Linux. window.__up says how it goes
UPDATER = """(() => {
  const ask = window.LyricsHost.ask, U = (window.__up = { how: { repo: "someone/Lyrics", kind: "setup", file: "Lyrics-Windows-setup.exe", asks: false, can: true }, state: { step: "" }, log: [], body: "" });
  window.LyricsHost.name = "windows";
  window.LyricsHost.ops.push("update");
  window.LyricsHost.ask = async (op, d) => {
    if (op === "get" && /api.github/.test(d.url)) return JSON.stringify({ tag_name: "v99.1", body: U.body, assets: ["SHA256SUMS.txt", "Lyrics-Windows-setup.exe"].map((name) => ({ name, size: 2e7 })) });
    if (op !== "update") return ask(op, d);
    d.do === "state" || d.do === "how" || U.log.push(d.do + (d.v ? " " + d.v : ""));
    if (d.do === "how") return U.how;
    if (d.do === "get") U.state = { step: "getting", got: 5e6 };
    if (d.do === "stop") U.state = { step: "" };
    if (d.do === "install") { if (U.no) { U.state = U.no; throw Error(U.no.why || "no"); } return ""; }
    return U.state;
  };
})();"""

# the programs of a Mac that an update needs, and one that is called Lyrics and does what the window does: it runs commands
MAC = {
    "hdiutil": '[ "$1" = attach ] || exit 0; while [ $# -gt 0 ]; do [ "$1" = -mountpoint ] && d=$2; f=$1; shift; done; tar -xf "$f" -C "$d"',
    "codesign": '[ -f "$4/Contents/sealed" ]',
    "ditto": 'cp -R "$1" "$2"',
    "open": 'echo "$*" >> "$TMPDIR/opened"',
    "ps": 'echo "$APP/Contents/MacOS/Lyrics"',
    "stat": 'exec /usr/bin/stat -c %s "$3"',
}


def until_card(p, text, seconds=12):
    for _ in range(seconds * 10):
        t = p.do("() => (document.querySelector('.up76') || { innerText: '' }).innerText")
        if text in t:
            return t
        p.wait(0.1)
    raise AssertionError(f"the card does not say {text!r}, but {t!r}")


def updates(play):
    """a newer version is noticed and installed from inside of the app"""
    press = "(t) => [...document.querySelectorAll('.up76 button')].find((b) => b.textContent === t).click()"
    p = Page(play, host=PLAYER % dict(title='""', artist='""', dur=100, lrc='""') + UPDATER)
    order = p.do("""async () => { const l = window.__in.Updates.later;
      window.__up.body = "**Better**\\n- One *thing* and [a link](https://example.com)\\n- <b>Two</b>\\n\\n## Which file?\\n- not this";
      return l("7.10", "7.9") && l("8", "7.9.9") && !l("7.1", "7.1.0") && !l("7.0", "7.1"); }""")
    assert order, "versions are compared the wrong way"
    found = p.do("async () => { const U = window.__in.Updates; await U.look(true); U.show(); return [U.found.v, U.found.text.length]; }")
    assert found == ["99.1", 3], found
    until_card(p, "Lyrics 99.1 is out")
    assert p.do("() => !!document.querySelector('.mn4-nav .dot76')"), "no dot in the menu"
    news = p.do("() => { document.querySelector('.up76 details').open = true; return document.querySelector('.up76').innerText; }")
    assert "One thing and a link" in news and "<b>Two</b>" in news and "not this" not in news, news
    p.do(press, "Update")
    until_card(p, "5.0 of 20 MB")
    p.do(press, "Stop")
    until_card(p, "Lyrics 99.1 is out")
    p.do(press, "Update")
    p.do("() => { window.__up.no = { step: 'ready' }; window.__up.state = { step: 'ready' }; }")
    until_card(p, "is ready")  # (as if somebody had closed the question for the password)
    p.do("() => { window.__up.no = { step: 'failed', why: 'The disk is full', line: true }; }")
    p.do(press, "Install it")
    t = until_card(p, "The disk is full")
    assert "Copy the line" in t, t
    assert p.do("() => localStorage.getItem('lyr_up')") in (None, "null"), "it thinks that it was updated"
    p.do("() => { window.__up.no = null; }")
    p.do(press, "Try again")
    p.do("() => { window.__up.state = { step: 'ready' }; }")
    until_card(p, "Installing Lyrics 99.1")
    log = p.do("() => window.__up.log")
    assert log == ["get 99.1", "stop", "get 99.1", "install", "install", "get 99.1", "install"], log
    p.do("() => window.__in.Updates.report()")
    assert "template=problem.yml" in p.do("() => window.__opened"), "problems cannot be reported"
    p.close()
    if os.name != "nt":
        mac_update(play)


def mac_update(play):
    """the same on a Mac, with a real shell and pretend programs. On a real Mac with a finished disk image, with that and its own programs"""
    import tarfile, tempfile

    top = tempfile.mkdtemp(prefix="lyrics-mac-")
    app, new, tools = top + "/Apps/Lyrics.app", top + "/new/Lyrics.app", top + "/bin"
    image = ROOT + "/dist/Lyrics-macOS.dmg"
    real = sys.platform == "darwin" and os.path.exists(image)
    os.makedirs(tools)
    for d in (app, new):
        os.makedirs(d + "/Contents/MacOS")
        os.makedirs(d + "/Contents/Resources")
        open(d + "/Contents/sealed", "w").close()
    open(app + "/Contents/old", "w").close()
    for n, text in MAC.items():
        if real and n not in ("ps", "open"):
            continue
        with open(f"{tools}/{n}", "w") as f:
            f.write("#!/bin/bash\n" + text + "\n")
        os.chmod(f"{tools}/{n}", 0o755)
    os.makedirs(top + "/release")
    if real:
        shutil.copy(image, top + "/release/")
    else:
        with tarfile.open(top + "/release/Lyrics-macOS.dmg", "w") as t:
            t.add(new, "Lyrics.app")
    good = hashlib.sha256(open(top + "/release/Lyrics-macOS.dmg", "rb").read()).hexdigest()
    sums = lambda x: open(top + "/release/SHA256SUMS.txt", "w").write(f"{x}  Lyrics-macOS.dmg\n")
    env = dict(os.environ, PATH=tools + ":" + os.environ["PATH"], APP=app, TMPDIR=top, HOME=top, LYRICS_FROM="file://" + top + "/release")
    window = """import json, subprocess, sys
for l in sys.stdin:
    r = subprocess.run(["/bin/bash", "-c", json.loads(l)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    print(json.dumps(r.stdout), flush=True)"""
    w = subprocess.Popen([sys.executable, "-c", window], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env=env)

    def run(c):
        if c == "__CLOCK__":
            return json.dumps({"lat": 0, "on": False, "from": 0, "res": app + "/Contents/Resources", "dir": top, "t": 0})
        if c.startswith("__"):
            return ""
        if "api.github" in c:
            return json.dumps({"tag_name": "v99.1", "assets": [{"name": n, "size": 1000} for n in ("SHA256SUMS.txt", "Lyrics-macOS.dmg")]})
        if not re.search("lyrics-update|/origin", c):
            return ""
        try:
            w.stdin.write(json.dumps(c) + "\n")
            w.stdin.flush()
            return json.loads(w.stdout.readline() or '""')
        except (OSError, ValueError):
            return ""

    host = """window.__LYRICS_TEST = 1; window.webkit = { messageHandlers: { run: { postMessage: (c) => window.__bash(c) }, ui: { postMessage() {} } } };"""
    os.makedirs(top + "/Library/Application Support/LyricsApp")
    open(top + "/Library/Application Support/LyricsApp/origin", "w").write("someone/Lyrics\n")
    press = "(t) => void [...document.querySelectorAll('.up76 button')].find((b) => b.textContent === t).click()"
    p = Page(play, host=host, shell=run)
    try:
        sums("0" * 64)
        p.do("async () => { const U = window.__in.Updates; await U.look(true); U.show(); }")
        until_card(p, "Lyrics 99.1 is out")
        p.do(press, "Update")
        until_card(p, "not the one that was published")
        assert os.path.exists(app + "/Contents/old") and w.poll() is None, "a wrong file was installed"
        sums(good)
        p.do(press, "Try again")
        until_card(p, "Installing Lyrics 99.1", 30)
        w.wait(60)
        for _ in range(200):
            if os.path.exists(top + "/opened"):
                break
            time.sleep(0.1)
        time.sleep(0.5)
        assert os.path.isdir(app + "/Contents/MacOS") and not os.path.exists(app + "/Contents/old"), "the new version is not in its place"
        assert app in open(top + "/opened").read(), "the new version was not opened"
        assert sorted(os.listdir(top + "/Apps")) == ["Lyrics.app"] and not os.path.exists(top + "/lyrics-update"), "something was left behind"
    finally:
        w.kill()
        shutil.rmtree(top, ignore_errors=True)
    p.wrong = [x for x in p.wrong if "__bash" not in x]
    p.close()


# keeps what the app wants to save as a file
GIVES = """(() => { const ask = window.LyricsHost.ask; window.LyricsHost.ops.push("give");
  window.LyricsHost.ask = async (op, d) => (op === "give" ? ((window.__given = d), "Downloads") : ask(op, d)); })();"""


def handy(play):
    """find anything, all the words with a part again and again, the evening, and everything in one file"""
    p = Page(play)
    rows = "() => [...document.querySelectorAll('.fd76 li b')].map((e) => e.textContent)"
    p.page.keyboard.press("Control+k")
    for text, want in (("frame rate", "Frame rate"), ("texting", "Texting"), ("sleep timer", "Stop the music after this song"), ("resolution", "Graphics"), ("cut word", "Cut the words")):
        p.page.fill(".fd76 input", text)
        got = p.do(rows)
        assert want in got[:3], f"{text!r} finds {got}"
    p.page.fill(".fd76 input", "frame rate")
    p.page.keyboard.press("Enter")
    p.wait(0.5)
    assert p.do("() => [window.__in.Menu.page, window.__in.Menu.tab5, !!document.querySelector('.here76')]") == ["Settings", "Graphics", True], "the setting is not shown"
    p.page.keyboard.press("Escape")
    p.go(4)
    p.page.keyboard.press("a")
    p.wait(0.6)
    n = p.do("() => [...document.querySelectorAll('.tx76-l .t')].map((e) => e.textContent)")
    assert n == [w for w in WORDS if w], n
    p.do("() => document.querySelectorAll('.tx76-l .r')[1].click()")
    p.wait(0.3)
    a, b = p.do("() => [window.__in.WholeText.all[1].t, window.__in.WholeText.all[2].t]")
    for _ in range(12):
        p.wait(0.5)
        t = p.do("() => window.__player_.now()")
        assert a - 0.6 < t < b + 0.8, f"the line from {a} to {b} is not repeated: {t}"
    p.page.keyboard.press("a")
    p.wait(0.4)
    assert not p.do("() => document.querySelector('.tx76')"), "the words do not close"
    p.do("() => { const N = window.__in.Nap; N.set(2); N.at = performance.now() + 300; }")
    p.wait(1)
    assert not p.do("() => window.__player_.on"), "the music does not stop"
    p.close()

    host = PLAYER % dict(title='""', artist='""', dur=100, lrc='""') + GIVES
    p = Page(play, host=host, lyr_accounts='{"spotify":{"token":"not-for-others"}}', lyr_me='"Kim"')
    p.do("""async () => { const I = window.__in, M = I.Mods, add = async (id, files) => { await M.put(id, files); M.take(id, await M.files(id), {}); M.state(id, { on: 1, mine: 1 }); M.turn(M.find(id), true); };
      while (!M.ready) await new Promise((r) => setTimeout(r, 50));
      await add("plain", { "mod.json": '{"name":"Plain"}' }); await add("coded", { "mod.json": '{"name":"Coded"}', "main.js": "window.__ran = 1" });
      window.dispatchEvent(new CustomEvent("lyrics-set", { detail: { power: 140 } }));
      for (let i = 0; i < 200 && JSON.parse(localStorage.hud_stage || "{}").power !== 140; i++) await new Promise((r) => setTimeout(r, 50));
      await I.Backup.save(); }""")
    data = p.do("() => window.__given.data")
    p.close()
    assert b"not-for-others" not in base64.b64decode(data), "the key of an account is in the file"
    for trust in (True, False):
        # (at an address of its own: a page from a file sometimes finds its storage empty when it begins again)
        p = Page(play, host=host, at="http://lyrics.localhost/")
        p.do("(b) => { const I = window.__in; I.Packs.open(new Blob([I.Depot.bytes(b)]), 'x.lyrpack'); }", data)
        p.page.wait_for_selector(".pk7in button")
        # (the page begins again when everything is in its place)
        p.do("(i) => { window.__before = 1; setTimeout(() => document.querySelectorAll('.pk7in button')[i].click(), 50); }", 0 if trust else 1)
        p.page.wait_for_function("() => !window.__before && window.__in && window.__in.Mods.ready && window.__in.Mods.find('coded')", timeout=30000)
        got = p.do("() => { const M = window.__in.Mods; return [localStorage.lyr_me, JSON.parse(localStorage.hud_stage).power, M.find('plain').on, M.find('coded').on, localStorage.lyr_accounts || null]; }")
        assert got == ['"Kim"', 140, True, trust, None], got
        p.close()


# a controller as the browser shows it
PAD = """(() => { const b = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), pad = { id: "Xbox Wireless Controller", index: 0, connected: true, mapping: "standard", timestamp: 0, axes: [0, 0, 0, 0], buttons: b };
  // The app looks at the buttons once per picture, and on a slow machine a picture takes a while. So a tap lasts for one look
  let looked = null;
  navigator.getGamepads = () => (looked && setTimeout(looked, 0), [pad]);
  window.dispatchEvent(new Event("gamepadconnected"));
  const look = () => new Promise((ok) => (looked = () => ((looked = null), ok())));
  window.__tap = async (i) => { b[i].pressed = true; b[i].value = 1; await look(); b[i].pressed = false; b[i].value = 0; await look(); await new Promise((r) => setTimeout(r, 140)); await look(); };
  window.__mark = () => (document.querySelector(".on9") || { textContent: "" }).textContent; })()"""


def controller(play):
    """a controller walks through the menu and leaves it again"""
    p = Page(play)
    p.do(PAD)
    p.do("() => window.__tap(9)")
    assert p.do("() => document.body.classList.contains('menu4')"), "the menu did not open"
    for want in ("Styles", "Games"):
        p.do("() => window.__tap(13)")
        assert p.do("() => window.__mark()") == want, p.do("() => window.__mark()")
    p.do("() => window.__tap(15)")
    assert p.do("() => window.__mark()").startswith("Challenge of the day"), p.do("() => window.__mark()")
    p.do("async () => { await window.__tap(13); await window.__tap(0); }")
    assert p.do("() => !!document.querySelector('.big77')"), "the card of a game did not open: " + p.do("() => window.__mark()")
    p.do("() => window.__tap(1)")
    assert p.do("() => !document.querySelector('.big77') && !!document.querySelector('.gxs')"), "no way back to all games"
    p.do("async () => { for (let i = 0; i < 4; i++) await window.__tap(5); }")
    assert p.do("() => window.__mark()") == "Settings", p.do("() => window.__mark()")
    p.do("async () => { await window.__tap(1); await window.__tap(1); }")
    p.wait(0.3)
    assert not p.do("() => document.body.classList.contains('menu4')"), "the menu did not close"
    p.close()


# A made-up computer for the part that looks after the frame rate: how often its screen changes, and how long one picture takes there,
# depending on how soft it is drawn (k) and on the level (l). Gives the frame rate at the end, and what was done to get there.
PACE = """({ src, all, w, h }) => {
  const run = (o) => {
    let T = 1000;
    const store = { lyr_gfx: JSON.stringify({ v: 2, a: "ultra", t: { thr: 4, cpu: 0.5, hz: o.knows || o.hz, best: 4, at: 1, name: "x", raw: 60 } }) },
      Gfx = new Function("Sys", "WebPlayer", "StyleCost", "chipInfo", "performance", "localStorage", "innerWidth", "innerHeight", "devicePixelRatio", "Engine", src + "; return Gfx")(
        { graphics: o.sys || null }, {}, {}, (x) => x, { now: () => T }, { getItem: (k) => store[k], setItem: () => 0 }, w, h, 1.5, { info: () => null, trouble: () => null }),
      cost = new Function("k", "l", "return " + o.cost),
      names = Object.keys(Gfx.LEVEL);
    Gfx.set(Gfx.PREF.indexOf(o.level));
    let last = 0, free = 0;
    for (let t = 1000; t < 1000 + o.sec * 1000; t += 1000 / o.hz) {
      if (free > t) continue; // the picture before is not done yet
      T = t;
      if (Gfx.due(t, last, Gfx.Q.cap)) ((last = t), (free = t + cost(Gfx.scale / Gfx.v.res, names.indexOf(Gfx.level)) - 0.1), Gfx.tick(t, 3));
      else Gfx.tick(t, 0);
    }
    const l = Gfx.log.slice(-12).map((x) => x.fps), mp = (a) => (a[0] * a[1]) / 1e6;
    return { fps: Math.round(l.reduce((a, b) => a + b, 0) / l.length), soft: Gfx.scale / Gfx.v.res, level: Gfx.level, trouble: (Gfx.trouble() || {}).t || "",
      dots: mp([w * Gfx.dots(9), h * Gfx.dots(9)]), back: mp(Gfx.size("x")), film: mp(Gfx.film()) };
  };
  return all.map(run);
}"""


def engine(play):
    """on Linux the page says what draws it, and what helps when that is not the graphics card"""
    p = Page(play, size=(1100, 760))
    tell = """([e, cards]) => { window.__shell({ engine: Object.assign(e, { cards }) });
      window.__menu("Settings"); [...document.querySelectorAll(".mn4 button")].find((b) => b.textContent === "Graphics").click(); }"""
    text = lambda *a: (p.do(tell, list(a)), p.wait(0.4), p.do("() => document.querySelector('.mn4-in').innerText"))[2]
    card = [["NVIDIA GeForce RTX 3070", 0, "nvidia"]]
    fast = dict(kind="browser", name="Chromium 150", way="wayland", used=True, chip="ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 3070/PCIe/SSE2, OpenGL 4.6.0)", pick="auto", browser="Chromium")
    t = text(fast, card)
    assert "Chromium 150, on the graphics card, through Wayland" in t and "RTX 3070" in t and "not used" not in t, t[:900]
    t = text(dict(fast, used=False), card)
    assert "The graphics card is not used" in t and "nvidia_drm.modeset" in t, t[:900]
    t = text(dict(kind="own", name="WebKitGTK 2.50", way="safe", used=False, pick="auto", browser=None, get="sudo pacman -S chromium"), [["NVIDIA GeForce RTX 3070", 0, "nouveau"]])
    assert "nouveau" in t and "sudo pacman -S chromium" in t and "Look for a browser" in t, t[:900]
    p.close()


def speed(play):
    """the frame rate suits every screen, and a slow computer gets less to do"""
    b = play.webkit if "--webkit" in sys.argv else play.chromium
    b = b.launch(**({"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") and "--webkit" not in sys.argv else {}))
    src = open(ROOT + "/src/show/quality.js", encoding="utf-8").read()
    full = "3 + 22 * k * k"  # most of the time goes into the dots
    cases = [
        # screen, level, how long a picture takes; then the frame rate at least and at most, and the level it ends with
        (dict(hz=60, level="ultra", cost="6"), 59, 61, "ultra"),
        (dict(hz=144, level="ultra", cost="5"), 142, 145, "ultra"),
        (dict(hz=144, level="ultra", cost="9"), 71, 73, "ultra"),  # every second one, and steady
        (dict(hz=144, level="ultra", cost="9", knows=60), 71, 73, "ultra"),
        (dict(hz=144, level="high", cost="5"), 71, 73, "high"),
        (dict(hz=165, level="high", cost="5"), 82, 84, "high"),
        (dict(hz=75, level="high", cost="5"), 74, 76, "high"),
        (dict(hz=60, level="ultra", cost=full), 59, 61, "ultra"),  # softer, but as fast as it should be
        (dict(hz=144, level="ultra", cost=full), 66, 73, "ultra"),
        (dict(hz=60, level="auto", cost="8 + l * 4"), 59, 61, "medium"),  # the level goes down until it fits
        (dict(hz=60, level="ultra", cost="30"), 29, 31, "ultra"),
        (dict(hz=30, level="auto", cost="5", sys=dict(hz=30, cards=[])), 29, 31, "ultra"),
    ]
    page = b.new_page()
    for w, h in ((2560, 1440), (3840, 2160), (1280, 720)):
        out = page.evaluate(PACE, dict(src=src, w=w, h=h, all=[dict(sec=120, **c[0]) for c in cases]))
        for (c, low, high, level), r in zip(cases, out):
            assert low <= r["fps"] <= high and r["level"] == level, "%s: %s" % (c, r)
        assert out[10]["soft"] > 0.99, "it stays soft although that does not help"
        assert "30 pictures" in out[11]["trouble"], out[11]
        # nothing may grow with the screen without an end
        assert out[0]["dots"] < 2.6 and out[0]["back"] < 3.8 and out[0]["film"] < 3.8, out[0]
    b.close()


# a window like the ones on Windows and Linux. __pc is the computer: its players, its programs, and what was opened
PC = """(() => {
  window.__LYRICS_TEST = 1;
  const S = (window.__pc = { players: [], services: ["spotify", "music"], opened: [], links: [], wishes: [], door: null, song: null });
  window.LyricsHost = {
    name: "windows", ops: ["now", "player", "players", "services", "openApp", "playLink", "door", "open"], can: {},
    async ask(op, d) {
      if (op === "now") {
        S.wishes.push(d);
        const l = S.players.filter((p) => !d.only || d.linked.includes(p.app) || (p.browser && d.linked.includes("browser"))),
          p = l.find((p) => p.playing && d.linked.includes(p.app)) || l.find((p) => p.playing);
        return p ? { state: "playing", title: p.title, artist: p.artist, cover: "", pos: 5, dur: 200, app: p.app, name: p.name, browser: p.browser, link: p.link || "" } : null;
      }
      if (op === "players") return S.players;
      if (op === "services") return S.services;
      if (op === "openApp") { S.opened.push(d.app); setTimeout(() => S.players.push({ app: d.app, name: d.app, browser: false, playing: false, title: "", artist: "" }), 300); return true; }
      if (op === "playLink") return S.links.push(d.uri), "";
      if (op === "open") return S.opened.push(d.url), "";
      if (op === "door") return d.do === "close" ? "" : new Promise((ok) => (S.door = ok));
      return "";
    },
  };
})();"""


class Spotify:
    """Pretends to be the site of Spotify, for one person with a phone."""

    def __init__(self):
        self.calls, self.playing, self.code, self.fresh, self.known = [], True, None, 0, "ticket-1"

    def token(self, r):
        q = dict(urllib.parse.parse_qsl(r.post_data))
        if q["grant_type"] == "authorization_code":
            # the secret has to be the one whose picture was sent before
            want = base64.urlsafe_b64encode(hashlib.sha256(q["code_verifier"].encode()).digest()).decode().rstrip("=")
            assert want == self.code and q["code"] == "the-code", q
        else:
            assert q["refresh_token"] == "again-%d" % self.fresh, q
        self.fresh += 1
        self.known = "ticket-%d" % self.fresh
        return 200, json.dumps(dict(access_token=self.known, refresh_token="again-%d" % self.fresh, expires_in=3600))

    def api(self, r):
        if r.headers.get("authorization") != "Bearer " + self.known:
            return 401, "{}"
        path = r.url.split("/v1/")[1]
        self.calls.append(r.method + " " + path)
        if path.startswith("me/playlists"):
            return 200, json.dumps(dict(items=[dict(name="Songs for the train", uri="spotify:playlist:abcdefgh12345678")]))
        if r.method != "GET":
            self.playing = {"me/player/pause": False, "me/player/play": True}.get(path, self.playing)
            return 204, ""
        song = dict(name="Paper Rocket", artists=[dict(name="The Template Band"), dict(name="A Guest")], duration_ms=180000, uri="spotify:track:abcdefgh12345678", album=dict(images=[]))
        return 200, json.dumps(dict(is_playing=self.playing, progress_ms=42000, currently_playing_type="track", device=dict(name="My phone"), item=song))

    def net(self):
        return {"accounts.spotify.com/api/token": self.token, "api.spotify.com/v1/": self.api}

    def sent(self, url):
        """The page of Spotify was opened: what does the app ask for?"""
        q = dict(urllib.parse.parse_qsl(url.split("?", 1)[1]))
        self.code = q["code_challenge"]
        assert q["code_challenge_method"] == "S256" and len(q["state"]) > 20 and "secret" not in url, url
        return q


ROWS = """() => [...document.querySelectorAll('.mn4-in .pl4')].map((e) => [e.querySelector('b').textContent, e.querySelector('b + span').textContent, [...e.querySelectorAll(':scope > .row4 button')].map((b) => b.textContent).join('|')])"""
PRESS = """([row, text]) => { const e = [...document.querySelectorAll('.mn4-in .pl4')].find((e) => e.querySelector('b').textContent === row), b = [...e.querySelectorAll('button')].find((b) => b.textContent === text); if (!b) throw Error(row + " has no button " + text); b.click(); }"""


def linking(play):
    """services and accounts can be linked in every version"""
    ID = "0123456789abcdef0123456789abcdef"

    def rows(p):
        return {r[0]: r[1:] for r in p.do(ROWS)}

    def until(p, name, part, seconds=12):
        end = time.time() + seconds
        while time.time() < end:
            r = rows(p).get(name) or ["", ""]
            if part in r[0]:
                return r
            p.wait(0.25)
        raise AssertionError("%s should say %r: %s" % (name, part, rows(p)))

    song = "() => window.__lyr && window.__lyr.meta && window.__lyr.meta.track + ' / ' + window.__lyr.meta.artist"

    def shows(p, what, seconds=15):
        p.page.wait_for_function("(w) => (%s)() === w" % song, arg=what, timeout=seconds * 1000)

    # ----- Windows and Linux: every player shows up by itself, the linked one comes first, and it can be the only one
    s = Spotify()
    p = Page(play, host=PC, net=s.net())
    p.do("() => __pc.players.push({ app: 'chrome', name: 'Chrome', browser: true, playing: true, title: 'The Testers - Paper Kite (Official Video)', artist: 'TheTestersVEVO' })")
    shows(p, "Paper Kite / The Testers")
    p.do("() => window.__menu('Players')")
    r = rows(p)
    assert r["Spotify"] == ["Installed", "Open and link"] and "in your browser" in r["YouTube Music"][0] and "Chrome (playing)" in r["Other players"][0], r
    p.do(PRESS, ["Spotify", "Open and link"])
    until(p, "Spotify", "Linked and open")
    assert p.do("() => __pc.opened") == ["spotify"]
    p.do("() => Object.assign(__pc.players[1], { playing: true, title: 'Paper Boat', artist: 'The Testers', link: 'https://open.spotify.com/track/abcdefgh12345678' })")
    shows(p, "Paper Boat / The Testers")
    assert p.do("() => __pc.wishes.at(-1)") == dict(linked=["spotify"], only=False)
    p.do("() => { [...document.querySelectorAll('.seg4 button')].find((b) => b.textContent === 'Only linked ones').click(); __pc.players[1].playing = false; }")
    p.page.wait_for_function("() => { const n = window.__lyr.meta.track; return n !== 'Paper Kite' && __pc.wishes.at(-1).only; }", timeout=8000)
    assert "Not followed" in rows(p)["Other players"][0]
    p.do(PRESS, ["Spotify", "Unlink"])
    until(p, "Spotify", "Press play and it shows up here")
    p.page.wait_for_function("() => __pc.wishes.at(-1).only === false", timeout=5000)
    # the account: the ID, the page of Spotify, and the way back to this computer
    p.do("() => { __pc.players.length = 0; __pc.opened.length = 0; }")
    p.do(PRESS, ["Spotify account", "Link"])
    p.page.fill('.how9 input[aria-label="Client ID"]', ID)
    assert "http://127.0.0.1:8943/callback" in p.do("() => document.querySelector('.how9 code').textContent")
    p.do("() => [...document.querySelectorAll('.how9 button')].find((b) => b.textContent === 'Link').click()")
    p.page.wait_for_function("() => __pc.door && __pc.opened.length", timeout=8000)
    q = s.sent(p.do("() => __pc.opened[0]"))
    assert q["redirect_uri"] == "http://127.0.0.1:8943/callback" and q["client_id"] == ID, q
    p.do("(t) => __pc.door(t)", "code=the-code&state=" + urllib.parse.quote(q["state"]))
    until(p, "Spotify account", "Playing Paper Rocket on My phone")
    shows(p, "Paper Rocket / The Template Band, A Guest")
    # play and pause on the phone, a playlist, and a ticket that has run out
    p.do("() => window.__lyr.playpause()")
    for _ in range(40):
        if s.playing:
            p.wait(0.25)
    assert "PUT me/player/pause" in s.calls and not s.playing, s.calls
    s.known = "something else"
    for _ in range(100):
        if s.fresh < 2:
            p.wait(0.25)
    assert s.fresh == 2 and until(p, "Spotify account", "Playing Paper Rocket")
    p.do("() => window.__menu('Players')")
    p.page.wait_for_function("() => [...document.querySelectorAll('.mn4-in button')].some((b) => b.textContent === 'Songs for the train')", timeout=8000)
    p.do(PRESS, ["Spotify account", "Unlink"])
    until(p, "Spotify account", "Follows and controls")
    assert p.do("() => localStorage.getItem('lyr_accounts')") is None
    # a wrong answer does not get in
    p.do("(id) => void window.__in.Accounts.connect(id).catch((e) => (window.__no = e.message))", ID)
    p.wait(0.5)
    p.do("() => __pc.door('code=x&state=y')")
    p.wait(0.5)
    assert "does not belong" in p.do("() => window.__no")
    # (the sum that proves the secret is written by hand)
    for t in ("", "abc", "x" * 55, "y" * 56, "z" * 200):
        assert bytes(p.do("(t) => window.__in.Accounts.sha(t)", t)) == hashlib.sha256(t.encode()).digest(), len(t)
    p.close()

    net = {
        "api.listenbrainz.org/1/user/someone/playing-now": lambda r: (200, json.dumps(dict(payload=dict(listens=[dict(track_metadata=dict(track_name="Paper Moon", artist_name="The Testers", additional_info=dict(duration_ms=200000)))])))),
        "api.listenbrainz.org": lambda r: (404, json.dumps(dict(code=404, error="no"))),
        "ws.audioscrobbler.com": lambda r: (200, json.dumps({"recenttracks": {"track": [{"name": "Paper Sun", "artist": {"#text": "The Testers"}, "image": [], "@attr": {"nowplaying": "true"}}]}})),
    }
    # ----- a browser: web players in other tabs, and accounts that come back to the same page
    s = Spotify()
    site = "https://lyrics.test/play/"
    p = Page(play, host="window.__LYRICS_TEST = 1; window.__opened = []; window.open = (u) => (window.__opened.push(u), null);", at=site, net=dict(net, **s.net()))
    p.do("() => window.__menu('Players')")
    assert "Song files" in rows(p) and rows(p)["Apple Music"][1] == "Open and link", rows(p)
    p.do(PRESS, ["Apple Music", "Open and link"])
    until(p, "Apple Music", "let Lyrics hear it")
    assert p.do("() => window.__opened") == ["https://music.apple.com/"]
    for name, fields, track in (("ListenBrainz", ["nobody"], ""), ("ListenBrainz", ["someone"], "Paper Moon"), ("Last.fm", ["someone", ID], "Paper Sun")):
        rows(p)[name][1] == "Link" and p.do(PRESS, [name, "Link"])
        for i, f in enumerate(fields):
            p.page.fill(".how9 input >> nth=%d" % i, f)
        p.page.press(".how9 input >> nth=0", "Enter")
        if not track:
            p.page.wait_for_function("() => /does not know that name/.test((document.querySelector('.tip4') || {}).textContent)", timeout=8000)
            continue
        until(p, name, "Playing " + track)
        shows(p, track + " / The Testers")
        p.do(PRESS, [name, "Unlink"])
    where = []
    p.page.route("https://accounts.spotify.com/authorize*", lambda r: (where.append(r.request.url), r.fulfill(body="<script>location.replace(%s)</script>" % json.dumps(site + "?code=the-code&state=" + urllib.parse.quote(s.sent(r.request.url)["state"])), content_type="text/html")))
    p.do("(id) => void window.__in.Accounts.connect(id)", ID)
    p.page.wait_for_function("() => window.__in && window.__in.Accounts.is('spotify')", timeout=20000)
    assert "redirect_uri=" + urllib.parse.quote(site, safe="") in where[0] and p.do("() => location.search") == "", where
    shows(p, "Paper Rocket / The Template Band, A Guest")
    p.close()

    # ----- the Mac: the window runs commands. Apps are asked by name, sites in a tab, and the account comes back through a small server
    # (the Mac has the nc of BSD. The other one has the same name and other switches)
    if not shutil.which("bash") or not shutil.which("nc") or "BSD" not in subprocess.run(["nc", "-h"], capture_output=True, text=True).stderr and sys.platform != "darwin":
        return
    s = Spotify()
    told = []

    def bash(c):
        c = c["c"] if isinstance(c, dict) else c
        told.append(c)
        if c == "__NOWPLAYING__":
            return "\x01"
        if "mdfind" in c:
            return "ask" if "osascript" not in c else "paused"
        if c.startswith("open "):
            url = c.split("'")[1] if "'" in c else ""
            if "accounts.spotify.com" in url:
                # the browser of the person, one second later
                back = "/callback?code=the-code&state=" + urllib.parse.quote(s.sent(url)["state"])
                threading.Thread(target=come_back, args=(back,), daemon=True).start()
            return ""
        if c.startswith("curl") and "spotify.com" in c:
            conf = c.split("\n", 1)[1]
            line = lambda k: json.loads((re.findall(k + r' = (".*")', conf) or ['""'])[0])
            r = types.SimpleNamespace(url=line("url"), method=line("request"), post_data=line("data"), headers=dict(authorization=line("header").split(": ", 1)[-1]))
            status, text = s.token(r) if "token" in r.url.split("/")[-1] else s.api(r)
            return text + "\n%d" % status
        # (this one takes as long as the person needs, so it runs at the side and the page asks again)
        if "nc -l" in c:
            servers.append(subprocess.Popen(["bash", "-c", c], stdout=subprocess.PIPE, text=True))
            return "WAIT"
        if c == "WAIT":
            return "WAIT" if servers[-1].poll() is None else servers[-1].stdout.read()
        return "[]" if "osascript" in c else ""

    page, servers = [], []

    def come_back(path):
        for _ in range(40):
            time.sleep(0.25)
            try:
                page.append(urllib.request.build_opener(urllib.request.ProxyHandler({})).open("http://127.0.0.1:8943" + path, timeout=3).read().decode())
                return
            except OSError:
                pass

    host = """window.__LYRICS_TEST = 1; window.webkit = { messageHandlers: { run: { async postMessage(c) { let r = await window.__bash(c); while (r === "WAIT") (await new Promise((f) => setTimeout(f, 200)), (r = await window.__bash("WAIT"))); return r; } }, ui: { postMessage() {} } } };"""

    p = Page(play, host=host, shell=bash)
    p.do("() => window.__menu('Players')")
    until(p, "Spotify", "Open, not linked yet")
    p.do(PRESS, ["Spotify", "Link"])
    until(p, "Spotify", "Linked")
    p.do("(id) => void window.__in.Accounts.connect(id)", ID)
    until(p, "Spotify account", "Playing Paper Rocket", 25)
    assert page and "close this page" in page[0], page
    shows(p, "Paper Rocket / The Template Band, A Guest")
    p.close()


def parlor(play):
    """songs for the parlor after closing time: the list, the titles, the show they get"""
    p = Page(play, "Die In a Fire", "The Living Tombstone")
    bad = p.do("""() => {
  const N = window.__in.Mods.list[0].api.parts.NightSongs, bad = [];
  // each song of the list is found by its singer and its title
  const yes = [["The Living Tombstone", "It's Been So Long"], ["DAGames", "Break My Mind"], ["Somebody", "DAGames - Break My Mind (Lyrics)"], ["A Singer", "Night Shift (FNAF Song)"], ["A Singer", "Five Nights at Freddy's Remix"]];
  // the same words by somebody else, and other songs by the same singers, are not
  const no = [["Webb Pierce", "It's Been So Long"], ["The Living Tombstone", "My Ordinary Life"], ["The Template Band", "Nightmare"], ["The Template Band", "Home"], ["", ""]];
  for (const [a, t] of yes) if (!N.find(a, t)) bad.push("missed " + a + " / " + t);
  for (const [a, t] of no) if (N.find(a, t)) bad.push("took " + a + " / " + t);
  for (const [who, l] of N.LIST) for (const t of l.split("|")) if (N.plain(t) !== t) bad.push("spelling: " + t);
  // a video that says it only in the part that gets tidied away
  const out = N.hear("Paper Moon (FNAF SONG) [Official Video]", ["Paper Moon", "A Singer"]);
  if (!N.find(out[1], out[0])) bad.push("missed a tidied title");
  if (N.find("Somebody Else", "Paper Moon")) bad.push("took another Paper Moon");
  return bad; }""")
    assert not bad, bad
    p.go(6)
    p.wait(1.5)
    got = p.do("() => [window.__lyr.genre.g, window.__w6.on()]")
    assert got == ["haunt", "parlor"], got
    assert not p.wrong, p.wrong
    p.close()


DROID = """(() => {
  // Android as the window sees it: what Java answers, with the real bridge.js in front of it
  const said = (window.__said = []), song = { state: "playing", title: "Paper Moon", artist: "The Template Band", cover: "", pos: 0, dur: 60, app: "spotify", name: "Spotify", browser: false, link: "" };
  let ears = false, from = 0;
  window.__droid = { ears: (v) => ((ears = v), (from = performance.now()), shell()), playing: (v) => (song.state = v ? "playing" : "paused") };
  const shell = () => window.__shell && window.__shell({ ears, sdk: 35, version: "1", float: true, engine: null }),
    answers = {
      now: () => (ears ? Object.assign({}, song, { pos: ((performance.now() - from) / 1000) % 60 }) : null),
      players: () => (ears ? [{ app: "spotify", name: "Spotify", browser: false, playing: true, title: song.title, artist: song.artist }] : []),
      services: () => ["spotify"], inbox: () => [], alive: () => (setTimeout(shell, 0), ""),
      update: (d) => (d.do === "how" ? { kind: "android", file: "Lyrics-Android.apk", asks: true, repo: "someone/Lyrics", can: true } : { step: "" }),
    };
  window.LyricsPort = { post(t) {
    const m = JSON.parse(t);
    if (m.k !== "a-key") throw Error("no key");
    m.op === "now" || said.push([m.op, m.d]);
    setTimeout(() => window.__lyricsReply(m.id, true, answers[m.op] ? answers[m.op](m.d) : ""), 0);
  } };
})();
"""


def android(play):
    """the app for Android: the switch, the songs of other apps, the button for back, the small window"""
    with open(os.path.join(ROOT, "ports", "android", "bridge.js"), encoding="utf-8") as f:
        bridge = f.read()
    ops = re.search(r"OPS = \{(.*?)\};", open(os.path.join(ROOT, "ports", "android", "src", "app", "lyrics", "MainActivity.java"), encoding="utf-8").read(), re.S).group(1)
    bridge = bridge.replace("document.currentScript.remove();", "").replace("%KEY%", "a-key").replace("%OPS%", "[" + ops + "]").replace("%GRAPHICS%", '{"cards":[],"hz":120}')
    words = json.dumps([{"id": 1, "trackName": "Paper Moon", "artistName": "The Template Band", "duration": 60, "instrumental": False, "plainLyrics": "", "syncedLyrics": "\n".join("[00:%02d.00]a paper moon is number %s" % (3 + i * 4, i) for i in range(12))}])
    net = {"lrclib.net/api/search": lambda r: (200, words), "lrclib.net/api/get": lambda r: (200, json.dumps(json.loads(words)[0]))}
    p = Page(play, size=(412, 892), phone=True, host="window.__LYRICS_TEST = 1;" + DROID + bridge, at="https://lyrics.localhost/", net=net, lyr_hint6="1")
    p.wait(1.5)
    assert "One switch" in p.do("() => document.querySelector('.hm4-lists').innerText"), "the card for the access"
    p.page.click("text=Switch it on")
    assert any(o == "allow" for o, _ in p.do("() => window.__said")), "nobody asked Android"
    # the person has said yes: the song of another app is there
    p.do("() => window.__droid.ears(true)")
    p.page.wait_for_function("() => window.__lyr && window.__lyr.lines && window.__lyr.lines.length > 5", timeout=20000)
    p.wait(1)
    said = p.do("() => window.__said.filter((x) => x[0] === 'window' && /bars/.test(x[1].do)).map((x) => x[1].do)")
    assert said[:1] == ["bars"] and said[-1] == "nobars", said
    # back closes what is in front, and then the app
    p.do("() => window.__menu('Players')")
    p.wait(0.6)
    assert p.do("() => window.__back()") is True and p.do("() => window.__back()") is False, "back"
    p.do("() => window.__menu('Settings')")
    p.wait(0.4)
    p.page.click("text=Window")
    p.wait(0.3)
    assert "Words over other apps" in p.do("() => document.querySelector('.mn4').innerText"), "the switch for the small window"
    p.do("() => window.__small(true)")
    p.wait(0.8)
    assert p.do("() => getComputedStyle(document.querySelector('.bar4')).display") == "none", "the bar in the small window"
    p.do("() => window.__small(false)")
    p.close()


def touch(play):
    """fingers: gestures in the show, five lanes at once, the numbers and the new year"""
    p = Page(play, size=(412, 892), phone=True)
    cdp = p.page.context.new_cdp_session(p.page)
    T = lambda kind, *at: cdp.send("Input.dispatchTouchEvent", dict(type=kind, touchPoints=[dict(x=x, y=y, id=i) for i, (x, y) in enumerate(at)]))
    tap = lambda x, y: (T("touchStart", (x, y)), T("touchEnd"))
    p.go(6)
    p.wait(1)
    tap(200, 300)
    p.wait(0.4)
    assert p.do("() => document.body.classList.contains('awake')"), "a tap brings the bar"
    a = p.do("() => window.__lyr.re")
    tap(380, 300)
    tap(381, 301)
    p.wait(1.2)
    assert p.do("() => window.__lyr.re") - a > 8, "two taps go on"
    T("touchStart", (200, 600))
    for i in range(1, 8):
        T("touchMove", (200, 600 - i * 30))
    T("touchEnd")
    p.wait(0.4)
    assert p.do("() => !!window.__in.Mods.list[0].api.parts.WholeText.el"), "up: all the words"
    p.do("() => window.__in.Mods.list[0].api.parts.WholeText.close()")
    # several fingers on the road
    p.set(party=2)
    p.wait(1.5)
    y = p.do("() => { const b = document.querySelector('.f5'); return parseFloat(b.style.getPropertyValue('--ys')); }")
    T("touchStart", (60, y), (206, y), (352, y))
    p.wait(0.2)
    assert p.do("() => document.querySelector('.f5').classList.contains('tall82')"), "the road for thumbs"
    T("touchEnd")
    p.set(party=0)
    p.wait(0.6)
    # what was heard is counted
    n = p.do("() => { const N = window.__in.Mods.list[0].api.parts.Numbers; N.was -= 14000; N.tick(); N.was -= 14000; N.tick(); N.was -= 14000; N.tick(); return N.sum(); }")
    assert n["plays"] == 1 and n["songs"][0][0] == "Paper Lanterns" and n["row"] == 1, n
    # the year turns
    p.do("() => { const Y = window.__in.Mods.list[0].api.parts.NewYear, t = new Date(2027, 0, 1).getTime() - 5200 - performance.now(); Y.now = () => t + performance.now(); }")
    p.wait(1)
    assert p.do("() => document.querySelector('.ny82').dataset.m") == "near"
    p.wait(5.5)
    assert "2027" in p.do("() => document.querySelector('.ny82').innerText")
    p.close()


def typing(play):
    """Type along: the words can be typed on a keyboard and picked with a finger, and signs, accents and Korean are understood"""
    parts = "window.__in.Mods.list[0].api.parts"
    p = Page(play)
    made = p.do("() => { const T = window.__arc.list.type, k = (s) => { const m = T.make(s); return m && m.keys.join(''); }; return [k(\"Don't\"), k('Café'), k('안녕'), k('夜に'), k('...'), k('Straße'), k('Привет')]; }")
    assert made == ["dont", "cafe", "annyeong", None, None, "strase", "привет"], "other letters: %r" % made
    p.go(1)
    p.set(party=p.do("() => window.__arc.IDS.indexOf('type')"))
    p.page.wait_for_function("() => window.__arc.G && window.__arc.G.things && window.__arc.G.things.length", timeout=20000)
    nxt = "() => { const A = window.__arc, G = A.G, o = A.d.next(G); if (!o) return null; while (o.i < o.keys.length && !o.keys[o.i]) o.i++; return o.keys[o.i] || null; }"
    p.page.keyboard.press("9")
    assert p.do("() => window.__arc.G.typos") == 1, "a wrong key counts"
    for _ in range(600):
        c = p.do(nxt)
        c and p.page.keyboard.press(c)
        p.wait(0.02)
        if p.do("() => window.__arc.G.typed") >= 6:
            break
    got = p.do("() => { const G = window.__arc.G; return [G.typed, G.typos, G.score, G.playing, document.querySelector('.mn4.on') === null]; }")
    assert got[0] >= 6 and got[1] == 1 and got[2] > 300 and got[3], "typing: %r" % got
    p.page.keyboard.press("Space")
    p.page.wait_for_function("() => !window.__player_.on", timeout=5000)
    p.close()
    # one press of P in the other games is one pause
    p = Page(play)
    p.go(3)
    p.set(party=5)
    p.wait(1.5)
    p.page.keyboard.press("p")
    p.wait(0.5)
    assert not p.do("() => window.__player_.on"), "P makes a break, and it stays"
    p.close()
    # with a finger: four letters, one of them is right
    p = Page(play, size=(412, 892), phone=True)
    p.go(1)
    p.set(party=p.do("() => window.__arc.IDS.indexOf('type')"))
    for _ in range(600):
        at = p.do("() => { const A = window.__arc, G = A.G, o = A.d && G.things && A.d.next(G); if (!o) return null; const l = A.d.four(G, o), w = A.d.wide(G); return [G.W / 2 + w * ((l.indexOf(o.keys[o.i]) + 0.5) / 4 - 0.5), G.H * 0.85]; }")
        at and p.page.touchscreen.tap(*at)
        p.wait(0.03)
        if p.do("() => window.__arc.G && window.__arc.G.typed") >= 2:
            break
    got = p.do("() => [window.__arc.G.typed, window.__arc.G.typos]")
    assert got[0] >= 2 and got[1] == 0, "tapping: %r" % got
    p.close()


def files(play):
    """the words can be saved with their times, and a file of one's own is used for its song, also after a restart"""
    p = Page(play)
    P = "window.__in.Mods.list[0].api.parts"
    out = p.do("() => { const W = %s.WordsFile, l = W.lines(window.__lyr), m = window.__lyr.meta; return [l.length, W.write('lrc', l, m), W.write('words', l, m), W.write('srt', l, m), W.write('txt', l, m)]; }" % P)
    assert out[0] == 12 and out[1].startswith("[ti:Paper Lanterns]\n[ar:The Testers]\n") and out[4].split("\n")[0] == WORDS[0], "the files: %r" % out[:2]
    assert re.search(r"^\[\d\d:\d\d\.\d\d\]<\d\d:\d\d\.\d\d>Paper <\d\d:\d\d\.\d\d>lanterns ", out[2], re.M), out[2][:200]
    t = [x.split(" --> ") for x in re.findall(r"^\d\d:.*-->.*$", out[3], re.M)]
    assert len(t) == 12 and all(a < b for a, b in t) and all(t[i][1] <= t[i + 1][0] for i in range(11)), "subtitles overlap: %r" % t
    # what was saved can be read again
    back = p.do("(l) => l.map((x) => %s.WordsFile.read(x))" % P, out[1:4])
    assert all(WORDS[0] in re.sub(r"<[^>]*>", "", b) for b in back), "%r" % back
    got = p.do("() => { const W = %s.WordsFile; return [W.srtTime(3661.0456), W.lrcTime(59.999), W.read('1\\n00:00:05,000 --> 00:00:07,000\\n<i>One</i>\\ntwo\\n\\n2\\n00:00:12,500 --> 00:00:14,000\\nThree'), W.read('   ')]; }" % P)
    assert got == ["01:01:01,046", "01:00.00", "[00:05.00]One two\n[00:07.00]\n[00:12.50]Three", ""], "%r" % got
    p.do("() => %s.WordsFile.use('[00:02.00]My own words\\n[00:09.00]are on the screen\\n[00:30.00]until the end', window.__lyr.meta)" % P)
    mine = "() => window.__lyr && window.__lyr.lines && window.__lyr.lines.some((l) => /own/.test(l.text))"
    p.page.wait_for_function(mine, timeout=15000)
    p.page.reload()
    p.page.wait_for_function(mine, timeout=40000)
    p.do("() => %s.WordsFile.drop()" % P)
    p.page.wait_for_function("() => window.__lyr.lines.some((l) => /lanterns/.test(l.text))", timeout=15000)
    # a screen reader gets the line
    p.do("() => { localStorage.setItem('lyr_readout', 'true'); window.__player_.go(4); }")
    p.page.wait_for_function("() => /lanterns/.test((document.querySelector('.said79') || {}).textContent)", timeout=8000)
    p.close()


def year(play):
    """a year of music: 53 weeks, records and badges, also over the days on which the clocks change, and a safe table"""
    p = Page(play, lyr_count=json.dumps(dict(d={}, s={"a": ["=1+1", 'Kim, "K"', 24, 5400, "", 1767268800000]}, h=[0] * 21 + [5400, 0, 0])))
    got = p.do("""() => { const { Year, Numbers } = window.__in.Mods.list[0].api.parts, d = {};
      const today = new Date(2026, 10, 3, 0, 30); // (two days after the clocks went back in America)
      for (let i = 0; i < 40; i++) d[Numbers.day(Year.back(i, today))] = [i === 5 ? 9000 : 600, 3];
      const y = Year.sum({ d, s: {}, h: Numbers.load().h }, today);
      return [Object.keys(d).length, y.days[y.days.length - 1][0], new Date(y.days[0][0] + 'T12:00').getDay(), y.longest, y.on, y.best[1], y.hour, Year.shade(0, y), Year.shade(9000, y), Year.csv(Numbers.sum().songs).split('\\r\\n')[1], Year.badges().find((b) => b[0] === 'On repeat')[2]]; }""")
    assert got[:9] == [40, "2026-11-03", 0, 40, 40, 9000, 21, 0, 4] and got[9].startswith('\'=1+1,"Kim, ""K""",24,90.0,') and got[10] == 24, "%r" % got
    p.do("() => window.__menu('Songs')")
    p.wait(0.8)
    assert p.do("() => document.querySelectorAll('.yr79-d i').length") > 364 and p.do("() => document.querySelectorAll('.yr79-b .on').length") >= 1
    # the same song once more counts once more
    n = p.do("""() => { const N = window.__in.Mods.list[0].api.parts.Numbers, L = window.__lyr, go = (re) => { Object.defineProperty(L, 're', { value: re, configurable: true, writable: true }); N.was -= 14000; N.tick(); };
      [5, 20, 34, 48, 3, 17, 31, 45].forEach(go); return Object.values(N.all.s).find((x) => x[0] === 'Paper Lanterns')[2]; }""")
    assert n == 2, "heard twice, counted %r" % n
    p.close()


CHECKS = [words, lyrics, themes, menu, controller, games, layout, looks, speed, engine, linking, styles, shows, mods, additions, mistakes, packs, versions, updates, handy, parlor, android, touch, typing, files, year]

# without these nobody could use the app. A release waits for them, whatever happens
VITAL = ("words", "lyrics", "menu", "games", "mistakes", "updates")


def told(failed):
    """on GitHub the reason stands on the page of the run, so nobody has to look for it in the log"""
    if not os.environ.get("GITHUB_ACTIONS"):
        return
    with open(os.environ.get("GITHUB_STEP_SUMMARY", os.devnull), "a", encoding="utf-8") as f:
        for name, why in failed:
            print("::%s title=The check %s failed::%s" % ("error" if name in VITAL else "warning", name, why[:900].replace("%", "%25").replace("\r", "").replace("\n", "%0A")))
            f.write("### The check `%s` failed\n\n```\n%s\n```\n\n" % (name, why[:4000]))


if __name__ == "__main__":
    wanted = [a for a in sys.argv[1:] if not a.startswith("-")]
    failed = []
    with sync_playwright() as play:
        for c in CHECKS:
            if wanted and c.__name__ not in wanted:
                continue
            for last in (False, True) if "--again" in sys.argv else (True,):
                t = time.time()
                try:
                    c(play)
                    print(f"ok      {c.__name__:10} {c.__doc__}  ({time.time() - t:.0f} s)", flush=True)
                    break
                except Exception as e:
                    if last:
                        failed.append((c.__name__, str(e)))
                    print(f"{'FAILED  ' if last else 'again   '}{c.__name__:10} {c.__doc__}\n    {e}", flush=True)
    told(failed)
    if failed and "--release" in sys.argv and len(failed) < 3 and not any(n in VITAL for n, _ in failed):
        print("The release goes on: every finished app is tried on its own system as well")
        failed = []
    sys.exit(1 if failed else 0)
