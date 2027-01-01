#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Takes the pictures for the README again: docs/pictures/*.jpg. The song in them is made up.

    python3 build.py && python3 tests/pictures.py            all of them
    python3 tests/pictures.py show together                  only some of them
"""
import base64, json, os, sys

from playwright.sync_api import sync_playwright

from check import PC, ROOT, Page

FOLDER = os.path.join(ROOT, "docs", "pictures")
SIZE = (1280, 720)
LOOK = dict(party=0, quality=1, size=0, scale=100, power=100, speed=100, hue=200, ways=4, flow=1)


def page(play, title="Paper Lanterns", artist="The Testers", **look):
    return Page(play, title, artist, size=SIZE, hud_stage=json.dumps(dict(LOOK, **look)), lyr_seen=json.dumps(open(os.path.join(ROOT, "VERSION")).read().strip()), lyr_hint6="1", lyr_slow="99999999", lyr_gfx=json.dumps(dict(t=dict(name="test", hz=60), a="ultra")))


def save(p, name):
    p.page.screenshot(path=os.path.join(FOLDER, name + ".jpg"), type="jpeg", quality=84)
    p.browser.close()
    print(name)


def choose(p, **names):
    """a background, lettering and so on by the names in the menu"""
    p.do("(o) => window.dispatchEvent(new CustomEvent('lyrics-set', { detail: window.__in.Names.prefs(o) }))", names)


def show(play):
    p = page(play)
    choose(p, background="Northern lights", lettering="Luxe", effects="Off")
    p.go(21.9)
    p.wait(2.9)
    save(p, "show")


def theme(play):
    p = page(play)
    choose(p, theme="Comic book")
    p.go(2.5)
    p.wait(8.4)
    save(p, "theme")


def parlor(play):
    p = page(play, "Paper Moon (FNAF Song)", quality=2)
    choose(p, theme="Pizza parlor")
    p.go(1)
    p.wait(4)
    p.go(4)
    p.wait(1.9)
    save(p, "parlor")


def together(play):
    p = page(play, quality=2)
    p.set(party=2, players=1)
    p.wait(1)
    p.do("""async () => { const nap = (n) => new Promise((r) => setTimeout(r, n)), hit = (k) => { const b = [...document.querySelectorAll("button")].find((b) => b.dataset.k === k); b && b.click(); };
      for (let i = 0; i < 4; i++) { hit("bot"); await nap(90); } hit("go"); }""")
    p.go(9)
    p.wait(13)
    save(p, "together")


def ride(play):
    p = page(play)
    p.set(party=6)
    p.go(8)
    p.wait(5)
    save(p, "night-ride")


def cut(play):
    p = page(play)
    p.set(party=5)
    p.go(8)
    p.wait(0.5)
    m, cuts = p.page.mouse, 0
    # cut every word when it is sung, and take the picture in the middle of one of them
    for n in range(900):
        at = p.do("""() => { const A = window.__in.Mods.list[0].api.parts.Arcade, G = A.G, i = G.items.find((i) => !i.done && i.k === "word" && Math.abs(i.t - G.t) < 0.09);
          if (!i) return null; const q = A.d.at(i, G.t); return [q.x, q.y]; }""")
        if at:
            for k in range(9):
                m.move(at[0] - 220 + k * 55, at[1] + 90 - k * 22)
            cuts += 1
            if cuts > 16:
                break
        p.wait(0.02)
    p.wait(0.05)
    save(p, "cut-the-words")


# plays Word tower and Orbit well enough for a picture
BOT = """() => setInterval(() => { const A = window.__arc, G = A.G, d = A.d; if (!d || !G.playing) return;
  if (d.id === "tower" && G.cur && Math.abs(G.t - G.cur.t) < 0.05) d.press(G, "ok");
  if (d.id === "orbit") { const o = G.things.filter((o) => o.hold || (!o.gone && o.k !== "stone")).sort((a, b) => a.t - b.t)[0]; if (o) ((G.dev = "mouse"), (G.go = o.a)); } }, 16)"""


def tower(play):
    p = page(play)
    p.set(party=7)
    p.go(2)
    p.do(BOT)
    p.wait(17.5)
    save(p, "word-tower")


def orbit(play):
    p = page(play)
    p.set(party=8)
    p.go(2)
    p.do(BOT)
    p.wait(15.2)
    save(p, "orbit")


def type_along(play):
    p = page(play)
    p.set(party=p.do("() => window.__arc.IDS.indexOf('type')"))
    p.go(2)
    # types the words one after the other, and stops in the middle of one
    for n in range(900):
        got = p.do("""() => { const A = window.__arc, G = A.G, o = A.d && G.things && A.d.next(G); if (!o) return null; while (o.i < o.keys.length && !o.keys[o.i]) o.i++; return [G.typed, o.i, o.n, o.keys[o.i], G.things.length]; }""")
        if got:
            if got[0] > 4 and got[1] >= 3 and got[2] > 5 and got[4] > 1:
                break
            p.page.keyboard.press(got[3])
        p.wait(0.16)
    save(p, "type-along")


def year(play):
    import datetime, random

    r, today, days = random.Random(7), datetime.date.today(), {}
    for i in range(371):
        if r.random() < (0.9 if i < 60 else 0.66):
            days[str(today - datetime.timedelta(i))] = [r.randint(300, 7600), r.randint(2, 26)]
    songs = {str(i): ["Song %d" % (i + 1), "Band %d" % (i % 27), 30 - i // 2, 5000, "", 1767268800000] for i in range(40)}
    look = dict(hud_stage=json.dumps(LOOK), lyr_seen=json.dumps(open(os.path.join(ROOT, "VERSION")).read().strip()), lyr_hint6="1")
    p = Page(play, "Paper Lanterns", "The Testers", size=SIZE, lyr_count=json.dumps(dict(d=days, s=songs, h=[900, 300] + [0] * 6 + [400 * i for i in range(14)] + [3000, 1200])), **look)
    p.do("() => window.__menu('Songs')")
    p.wait(1)
    p.do("() => document.querySelector('.yr79').scrollIntoView()")
    p.wait(0.5)
    save(p, "year")


def jukebox(play):
    p = page(play)
    choose(p, theme="Jukebox")
    p.go(2.5)
    p.wait(8.6)
    save(p, "jukebox")


def song(play):
    p = page(play, "SaWaDiKa", "LISA", quality=1)
    p.page.wait_for_function("() => { const s = window.__lyr.extra.song; return s.info && s.info().secs; }", timeout=15000)
    p.do("() => (window.__lyr.extra.song.force = 2)")
    p.wait(3)
    save(p, "song")


def mods(play):
    p = page(play)
    p.do("""async () => { const { Mods, Editor } = window.__in, m = await Mods.born("my-first-mod", Mods.start_(Mods.KINDS.map((k) => k[0]), "My first mod"));
      window.__menu("Mods"); Editor.open(m); }""")
    p.wait(2)
    save(p, "mods")


def styles(play):
    p = page(play)
    p.do("() => window.__menu('Styles')")
    p.wait(1)
    p.wait(6)
    save(p, "styles")


def menu_page(name, menu, tab=""):
    """a page of the menu, as a picture"""

    def take(play):
        p = page(play)
        p.go(12)
        p.wait(2)
        p.do("""async ([menu, tab]) => { window.__menu(menu); await new Promise((r) => setTimeout(r, 400));
          if (tab) { const P = window.__in.Mods.list[0].api.parts; P.Gfx.trouble = () => null; P.chipInfo = () => "the one in your computer"; }
          tab && [...document.querySelectorAll("button")].filter((b) => b.textContent.trim() === tab).pop().click(); }""", [menu, tab])
        p.wait(1.5)
        save(p, name)

    take.__name__ = name
    return take


def home(play):
    p = page(play)
    p.do("() => Object.assign(window.__player_, { title: '', artist: '', on: false })")
    p.wait(7)
    save(p, "home")


def beat(play):
    p = page(play, quality=2)
    choose(p, background="Northern lights")
    p.set(party=2)
    p.wait(1.2)
    # the app plays it, so that the picture shows somebody who can
    p.do("() => { const b = [...document.querySelectorAll('button')].find((b) => /Watch how/.test(b.textContent)); b && b.click(); }")
    p.go(20)
    p.wait(8)
    save(p, "beat")


def beat_3d(play):
    p = page(play, quality=2, party=2)
    p.wait(1.5)
    p.do("""() => { const all = (s) => [...document.querySelectorAll(s)], press = (l, f) => l.find(f).click();
      all("[data-k=sheet]").pop().click(); all("[data-k=page]")[1].click();
      press(all("[data-k=set]"), (b) => b.textContent === "Night city"); all("[data-k=sec]")[1].click();
      press(all("[data-k=set]"), (b) => b.textContent === "Long bends"); press(all("[data-k=done]"), () => true);
      press(all("button"), (b) => /Watch how/.test(b.textContent)); }""")
    p.go(20)
    p.wait(8)
    save(p, "beat-3d")


def picture(play):
    p = page(play)
    choose(p, theme="Paper lanterns")
    p.go(9)
    p.wait(1)
    p.page.keyboard.press("p")
    p.wait(1)
    save(p, "line")


def maker(play):
    p = page(play)
    p.go(3)
    p.wait(3)
    p.do("""async () => { const nap = (n) => new Promise((r) => setTimeout(r, n)), press = (t) => { const b = [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === t); b && b.click(); };
      window.__menu("Songs"); await nap(500); press("Make my own notes"); await nap(1500);
      const M = window.__in.Maker; Object.assign(M, { bpm: 120, first: 0, lv: 2 }); M.at() && window.__player_.go(12);
      [3, 2, 1, 3, 4, 2, 0, 1, 2, 3, 2, 1].forEach((l, i) => { M.put(11 + i / 2, l, i % 5 === 3 ? 0.9 : 0); i % 4 === 0 && M.put(11 + i / 2, (l + 2) % 5); });
      await nap(300); window.__player_.on = false; window.__player_.pos = 12; M.panel(); }""")
    p.wait(1.5)
    save(p, "maker")


def players(play):
    """the page Players the way it looks on Windows and Linux"""
    p = Page(play, host=PC, size=SIZE, lyr_seen=json.dumps(open(os.path.join(ROOT, "VERSION")).read().strip()), lyr_hint6="1", lyr_slow="99999999", lyr_gfx=json.dumps(dict(t=dict(name="test", hz=60), a="ultra")), lyr_linked=json.dumps(dict(spotify="app", ytmusic="web")))
    p.do("() => __pc.players.push({ app: 'spotify', name: 'Spotify', browser: false, playing: true, title: 'Paper Lanterns', artist: 'The Testers' }, { app: 'chrome', name: 'Chrome', browser: true, playing: false, title: '', artist: '' })")
    p.wait(3)
    p.do("() => window.__menu('Players')")
    p.wait(1.5)
    save(p, "players")


def phone(play):
    """three phones side by side"""
    shots = []

    def one(f, **look):
        p = Page(play, "Paper Lanterns", "The Testers", size=(390, 800), phone=True, hud_stage=json.dumps(dict(LOOK, **look)), lyr_seen=json.dumps(open(os.path.join(ROOT, "VERSION")).read().strip()), lyr_hint6="1", lyr_slow="99999999", lyr_gfx=json.dumps(dict(t=dict(name="test", hz=60), a="ultra")))
        p.go(1)
        p.wait(3)
        f(p)
        shots.append(base64.b64encode(p.page.screenshot(type="jpeg", quality=90)).decode())
        p.browser.close()

    def words(p):
        p.do("() => window.__in.Mods.list[0].api.parts.WholeText.open()")
        p.go(16)
        p.wait(1.5)

    def road(p):
        p.set(party=2)
        p.wait(1.5)
        p.do("() => document.querySelector('[data-k=watch]').click()")
        p.go(9)
        p.wait(4)

    def song(p):
        choose(p, theme="Texting")
        p.go(12)
        p.wait(3)

    one(song)
    one(road)
    one(words)
    b = play.chromium.launch(executable_path=os.environ.get("CHROME"))
    q = b.new_page(viewport=dict(width=SIZE[0], height=SIZE[1]))
    q.set_content('<style>*{margin:0}body{height:100vh;display:flex;justify-content:center;gap:56px;align-items:center;background:#2a1536}img{height:640px;border-radius:38px;border:9px solid #0c0810;box-shadow:0 30px 70px #0009}</style>' + "".join(f'<img src="data:image/jpeg;base64,{s}">' for s in shots))
    q.wait_for_timeout(500)
    q.screenshot(path=os.path.join(FOLDER, "phone.jpg"), type="jpeg", quality=86)
    b.close()
    print("phone")


ALL = [phone, show, theme, parlor, jukebox, together, ride, cut, tower, orbit, type_along, year, song, mods, styles, home, beat, beat_3d, picture, maker, players, menu_page("menu", "Now playing"), menu_page("games", "Games"), menu_page("graphics", "Settings", "Graphics")]
if __name__ == "__main__":
    os.makedirs(FOLDER, exist_ok=True)
    want = sys.argv[1:]
    with sync_playwright() as play:
        for f in ALL:
            if not want or f.__name__ in want:
                f(play)
