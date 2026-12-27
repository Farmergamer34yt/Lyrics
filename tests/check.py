#!/usr/bin/env python3
"""Opens the app in a browser with a pretend player behind it and tries everything once.

    pip install playwright && playwright install chromium
    python3 build.py && python3 tests/check.py            all checks (about four minutes)
    python3 tests/check.py menu games                     only some of them
    python3 tests/check.py --show                         watch it happen
    python3 tests/check.py --webkit                       in WebKit, the engine of Safari, of the Mac window and of Linux
    python3 tests/check.py --again                        what fails gets a second chance (for slow machines)

Any mistake on the page makes a check fail. The song is made up, and nothing is loaded from the internet.
"""
import base64, json, os, sys, time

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
    def __init__(self, play, title="Paper Lanterns", artist="The Testers", size=(1180, 720), **store):
        lines, t = [], 3.0
        for w in WORDS:
            lines.append("[%02d:%05.2f]%s" % (t // 60, t % 60, w))
            t += 3.0 if w else 5.0
        kind = play.webkit if "--webkit" in sys.argv else play.chromium
        args = {} if "--webkit" in sys.argv else {"args": ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"]}
        if os.environ.get("CHROME"):
            args["executable_path"] = os.environ["CHROME"]
        self.browser = kind.launch(headless="--show" not in sys.argv, **args)
        self.page = self.browser.new_page(viewport=dict(width=size[0], height=size[1]))
        self.wrong = []
        self.page.on("pageerror", lambda e: self.wrong.append(str(e)[:300]))
        self.page.on("console", lambda m: self.wrong.append(m.text[:300]) if m.type == "error" and "ERR_" not in m.text and "Failed to load" not in m.text else None)
        self.page.add_init_script("(()=>{const s=%s;for(const k in s)localStorage.getItem(k)===null&&localStorage.setItem(k,s[k])})()" % json.dumps(store))
        self.page.add_init_script(PLAYER % dict(title=json.dumps(title), artist=json.dumps(artist), dur=round(t + 6), lrc=json.dumps("\n".join(lines))))
        self.page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "blob:", "data:")) else r.abort())
        self.page.goto("file://" + ROOT + "/web/index.html")
        self.page.wait_for_function("() => window.__lyr && window.__lyr.lines && window.__lyr.lines.length > 5", timeout=40000)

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
      [...document.querySelectorAll('.tabs4 button')].find((b) => b.textContent === 'Lettering').click(); await nap(900);
      return [...document.querySelectorAll('.gal4 .it4')].filter((e) => { const c = getComputedStyle(e.querySelector('.l'));
        return clear(c.color) && !(c.webkitBackgroundClip === 'text' && c.backgroundImage !== 'none') && !(parseFloat(c.webkitTextStrokeWidth) > 0 && !clear(c.webkitTextStrokeColor)); })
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
      [...document.querySelectorAll('.tabs4 button')].find((x) => x.textContent === 'Moves').click(); await nap(400); out.number = /^Es sind [0-9]+$/.test(document.querySelector('.mn4-in p').textContent);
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


def updates(play):
    """a newer version is noticed, and problems can be reported"""
    p = Page(play)
    got = p.do("""async () => { const U = window.__in.Updates, l = U.later;
      const order = l("7.10", "7.9") && l("8", "7.9.9") && !l("7.1", "7.1.0") && !l("7.0", "7.1");
      if (!U.at) return { order };
      const f = await U.look(true); window.__menu("Settings"); window.__in.Menu.tab5 = "About"; window.__in.Menu.again();
      await new Promise((r) => setTimeout(r, 300)); const text = document.querySelector(".mn4-in").innerText; U.report();
      return { order, v: f.v, text: /Lyrics 99.1 is out/.test(text) && /Report a problem/.test(text), url: window.__opened }; }""")
    assert got["order"], "versions are compared the wrong way"
    if len(got) > 1:  # (only when the app was built for a project on GitHub)
        assert got["v"] == "99.1" and got["text"] and "template=problem.yml" in got["url"], got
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
    assert p.do("() => window.__mark()") == "Play alone", p.do("() => window.__mark()")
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


CHECKS = [words, menu, controller, games, speed, engine, styles, shows, mods, additions, mistakes, packs, versions, updates]

if __name__ == "__main__":
    wanted = [a for a in sys.argv[1:] if not a.startswith("-")]
    failed = 0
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
                    failed += last
                    print(f"{'FAILED  ' if last else 'again   '}{c.__name__:10} {c.__doc__}\n    {e}", flush=True)
    sys.exit(1 if failed else 0)
