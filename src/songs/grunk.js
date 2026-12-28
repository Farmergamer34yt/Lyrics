// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The show for GRUNK
// ---------- GRUNK (Softwilly, void & LEX PAIN): a show made for one song ----------
// Drawn like an anime edit: flat cel colours, ink, halftone, animated "on twos". 153 BPM, about 3:28.
// Section starts are seconds into the album version and stretch with sped-up or slowed versions.
// Press N in the app to say "the next part starts now"; it is remembered.
var isGrunk = (t) =>
  !!window.__grunkForce ||
  (/^\W*grunk\b/i.test((t && t.track) || "") &&
    (!t.artist || /softwilly|void|lex\s*pain|kage|packgod|xanakin|skywok|sadfriend|santana|\btana\b/i.test(t.artist + " " + t.track)));
// the lines of the song that is playing have moved (Auto sync, or a tap): a part that has begun stays on
var stayOn = (times, sec, re) => {
  if (times[sec] > re && times[sec] - re < 12) for (let j = sec; j >= 0; j--) times[j] = Math.min(times[j], re);
};
var GFONT = '"Impact", "Anton", "Haettenschweiler", "Avenir Next Condensed", "Arial Narrow", sans-serif';
var JFONT = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", "IPAGothic", sans-serif';
var GP = {
  fire: ["#7d1405", "#ff4b0c", "#ffb11c", "#fff4bd"],
  void: ["#2a0a5c", "#7c2bff", "#c98aff", "#f7eaff"],
  cold: ["#0a2347", "#1f74d8", "#7cc8ff", "#effaff"],
};
var GSEC = [
  { id: "furnace", at: 0, a: "#ff5a14", b: "#ffc02e", ink: "#120302", who: "SOFTWILLY", tag: "BURN", eye: "flame" },
  { id: "sea", at: 29.5, a: "#ff7a1f", b: "#ffd84a", ink: "#1b0a22", who: "LEX PAIN", tag: "VERSE 1", eye: "rings" },
  { id: "smash", at: 67.8, a: "#ff2f4e", b: "#ffd23a", ink: "#14040f", who: "YUNG KAGE", tag: "READY? FIGHT", eye: "star" },
  { id: "drop", at: 93.7, a: "#ff6a00", b: "#a24bff", ink: "#08060a", who: "VOID", tag: "DROP", eye: "void" },
  { id: "visor", at: 117.6, a: "#27e6ff", b: "#b067ff", ink: "#020a14", who: "PACKGOD", tag: "TARGET LOCKED", eye: "cross" },
  {
    id: "storm",
    at: 142.1,
    a: "#8fb6ff",
    b: "#dfe9ff",
    ink: "#04060c",
    who: "SADFRIENDD",
    tag: "100% CHANCE OF PAIN",
    eye: "tear",
  },
  {
    id: "duel",
    at: 169.1,
    a: "#ff8a1f",
    b: "#b14bff",
    ink: "#0a0314",
    who: "XANAKIN SKYWOK",
    tag: "LAST VERSE",
    eye: "sith",
  },
  { id: "ash", at: 196.5, a: "#ff6a2a", b: "#ffb070", ink: "#050202", who: "", tag: "", eye: "" },
];
var GHITS = [14.7, 67.8, 93.7, 120, 158, 169.1];
var GWORD = (() => {
  let m = {},
    put = (k, s) => s.split(" ").forEach((w) => (m[w] = k));
  put(
    "burn",
    "burn burns burnin burning burned burnt fire flame flames flaming blaze blazing lit hot heat torch ignite smoke smokin heater hell torched ashes",
  );
  put("grunk", "grunk grunks grunked crunk krunk");
  put("nuke", "nuke nukes tactical nuclear incoming");
  put(
    "bang",
    "glock glocks glizzy gun guns choppa choppas chopper choppers stick sticks pole blick blicky draco dracos ak ar uzi shoot shoots shooting shot shots shooter bang brrt grrah pew shooters busting bustin airin aim ar15 hollow tips bullet bullets clip clips pistol strap strapped trigger mag rifle barrel buss bust ammo spray sprayin switch",
  );
  put(
    "beam",
    "beam beams beamin laser super smash smashed kamehameha goku saiyan vegeta gohan ki energy power charge blast ultra instinct sharingan rasengan purple domain gojo",
  );
  put(
    "luffy",
    "luffy straw strawhat pirate pirates zoro sanji piece gum gomu stretch rubber punch punched fist fists devil fruit sea ship sail captain",
  );
  put(
    "bling",
    "gucci prada louis fendi balenciaga designer drip drippin chain chains ice icy iced diamond diamonds rich money profit deposit wrists cash bands racks rack bag bags wrist rollie rolex patek jewelry gold golden grill grills million millions bankroll paid price wealthy ap vvs",
  );
  put("boom", "explode explodes exploded exploding explosion burst boom bomb bombs grenade kaboom dynamite detonate");
  put("blood", "blood bloody bleed bleeding red bled stab stabbed drip-red gore");
  put("dance", "nae dance dancing dab groove shake twerk");
  put("army", "metal army soldier soldiers military war tank troops squad gang gangs mob crew");
  put("storm", "weather rain raining rainin storm stormy cloud clouds cloudy thunder lightning cold forecast winter snow");
  put(
    "drink",
    "henny hennessy drink drinks drinking drinkin drank cup cups liquor sip sipping drunk bottle bottles lean faded wasted poured pour tequila vodka",
  );
  put(
    "ko",
    "die dies died dead dyin dying kill kills killin killed killing killer murder murdered grave body bodies casket rip coffin ko finish finished done end",
  );
  put("dash", "run runs running runnin ran speed fast faster quick zoom whip dash sprint slide sliding chase");
  put("slash", "knife knives blade blades cut cuts cutting slice sliced severed dismembered sword swords katana slit chop chopped");
  put("saber", "xanakin skywok skywalker anakin jedi sith star wars space galaxy saber lightsaber light destiny");
  put("pain", "pain hurt hurts pained suffer ouch");
  put("void", "void abyss darkness cursed curse");
  put("santa", "santana santa babysantana christmas");
  put("game", "game games gaming level win won winner player noob lobby respawn controller");
  put("head", "head brain mind skull face");
  put("rick", "rick morty portal earth");
  put("crossed", "crossedeyed crosseyed");
  put("bowtie", "tie bowtie tuxedo");
  put("showtime", "showtime curtains");
  put("toosie", "toosie");
  put("adrenaline", "adrenaline heartbeat");
  put("eyes", "eye eyes");
  put("smite", "smite wrath");
  put("kerosene", "kerosene gasoline petrol");
  put("alarm", "mayday warning alarm sirens siren");
  put("swat", "swat doors door");
  put("pawns", "pawns pawn chess checkmate");
  put("guac", "guac guacamole avocado");
  put("halo", "halo angel");
  put("mega", "megaman mega");
  put("december", "december frozen freeze freezing");
  put("fitted", "fitted snapback");
  put("pennies", "penny pennies coins");
  put("llama", "llama llamas");
  return m;
})();
var GSFX = {
  burn: "\u30dc\u30c3",
  bang: "\u30d0\u30f3",
  beam: "\u30ba\u30aa\u30aa",
  luffy: "\u30c9\u30f3!!",
  bling: "\u30ad\u30e9\u30fc\u30f3",
  boom: "\u30c9\u30ab\u30f3",
  blood: "\u30d6\u30b7\u30e5",
  ko: "\u7d42",
  dash: "\u30b7\u30e5\u30c3",
  slash: "\u30b9\u30d1\u30c3",
  saber: "\u30f4\u30a9\u30f3",
  pain: "\u75db",
  void: "\u865a\u7121",
  storm: "\u30b6\u30a1\u30a1",
  drink: "\u30b4\u30af\u30ea",
  army: "\u30b4\u30b4\u30b4",
  dance: "\u30ce\u30ea",
  game: "\u30d4\u30b3\u30f3",
  head: "\u30ac\u30f3",
  rick: "\u30ae\u30e5\u30a4\u30fc\u30f3",
  showtime: "\u30b8\u30e3\u30fc\u30f3",
  smite: "\u30d4\u30b7\u30e3\u30a1",
  alarm: "\u30a6\u30a6\u30a6",
  swat: "\u30d0\u30f3!",
};
var eIO = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k));
var makeGrunk = (root, S, X) => {
  let G = { on: !1, sec: 0, took: !1, crowd: 0 },
    bk = root.querySelector(".sgb"),
    fg = root.querySelector(".sgf"),
    T = null,
    t = 0, // seconds, stepped to 14 fps for the hand-drawn look
    sm = 0, // seconds, smooth
    W = 0,
    H = 0,
    u = 0,
    r = (i) => {
      let v = Math.sin((i + 1) * 127.1 + 7.7) * 43758.5453;
      return v - Math.floor(v);
    },
    n1 = (x) => {
      let i = Math.floor(x),
        f = x - i;
      return r(i) + (r(i + 1) - r(i)) * f * f * (3 - 2 * f);
    },
    heat = 0,
    burns = 0,
    words = 0,
    kick = 0,
    wipe = null, // { from, t0 }
    cut = null, // name card
    slam = null, // the GRUNK logo
    items = [], // short effects: { f: front?, t0, d, draw(g, k, t) }
    lastImpact = -9,
    lastHit = -1,
    dmg = [0, 0, 0],
    hitN = 0,
    hitAt = -9,
    bounty = 153e6,
    pour = 0,
    shells = [],
    tone = {},
    artImg = null,
    times = null,
    prevRe = 0;
  const txt = (
      g,
      s,
      x,
      y,
      px,
      { fill = "#fff", line = "#000", lw = 0.09, font = GFONT, italic = !0, align = "center", rot = 0, sx = 1, al = 1 } = {},
    ) => {
      g.save();
      (g.translate(x, y), g.rotate(rot), g.scale(sx, 1), (g.globalAlpha *= al));
      ((g.font = `${italic ? "italic " : ""}900 ${px}px ${font}`),
        (g.textAlign = align),
        (g.textBaseline = "middle"),
        (g.lineJoin = "round"));
      line && ((g.strokeStyle = line), (g.lineWidth = px * lw * 2), g.strokeText(s, 0, 0));
      ((g.fillStyle = fill), g.fillText(s, 0, 0), g.restore());
    },
    // printed dots, cached per colour
    dots = (g, col, step, fn, al = 1) => {
      // fn(x, y) -> 0..1 dot size
      ((g.fillStyle = col), (g.globalAlpha = al), g.beginPath());
      for (let y = 0, j = 0; y < H + step; y += step * 0.866, j++)
        for (let x = j % 2 ? step / 2 : 0; x < W + step; x += step) {
          let k = fn(x, y);
          k > 0.04 && (g.moveTo(x + k * step * 0.62, y), g.arc(x, y, Math.min(0.62, k * 0.62) * step, 0, TAU));
        }
      (g.fill(), (g.globalAlpha = 1));
    },
    cached = (key, draw) => {
      let k = key + W + "x" + H;
      if (!tone[k]) {
        let c = document.createElement("canvas");
        ((c.width = W), (c.height = H), draw(c.getContext("2d")), (tone[k] = c));
      }
      return tone[k];
    },
    // flat, three-tone anime fire along a line
    cel = (g, x0, x1, base, h, seed, pal = GP.fire, n = Math.max(4, Math.round((x1 - x0) / (u * 7))), hump = 0) => {
      let w = (x1 - x0) / n;
      for (let L = 0; L < 4; L++) {
        let hh = h * [1, 0.76, 0.5, 0.27][L];
        if (hump) {
          // free-standing fire: each inner colour is narrower and the bottom is rounded, so no hard edge shows
          let q = L * 0.07 * (x1 - x0);
          (g.save(), g.translate((x0 + x1) / 2, 0), g.scale(1 - (2 * q) / (x1 - x0), 1), g.translate(-(x0 + x1) / 2, 0));
        }
        (g.beginPath(), g.moveTo(x0 - w * 0.5, base + 2));
        for (let i = 0; i <= n; i++) {
          let env = hump ? 0.35 + 0.65 * Math.sin((Math.min(1, Math.max(0, i / n)) * 0.86 + 0.07) * Math.PI) : 1,
            th = hh * env * (0.3 + 0.7 * n1(i * 1.73 + seed + L * 7.3 + t * 2.6)) * (i % 2 ? 0.72 : 1),
            x = x0 + i * w,
            tx = x + Math.sin(t * 6.5 + i * 2.1 + seed + L) * w * 0.42;
          (g.quadraticCurveTo(x - w * 0.42, base - th * 0.42, tx, base - th),
            g.quadraticCurveTo(x + w * 0.1, base - th * 0.45, x + w * 0.5, base - th * (0.12 + 0.1 * L)));
        }
        hump
          ? (g.lineTo(x1 + w * 0.5, base - h * 0.06),
            g.bezierCurveTo(
              x1 - w * 0.4,
              base + h * (0.1 - L * 0.025),
              x0 + w * 0.4,
              base + h * (0.1 - L * 0.025),
              x0 - w * 0.5,
              base - h * 0.06,
            ))
          : g.lineTo(x1 + w * 0.5, base + 2);
        (g.closePath(), (g.fillStyle = pal[L]), g.fill(), hump && g.restore());
      }
    },
    lick = (g, x, y, s, pal = GP.fire, a = 0) =>
      at(g, x, y, a, s, () => {
        shape(g, "M0 10C-7 8 -8 0 -4 -5C-3 -2 -1 -3 -1 -6C-1 -11 2 -15 5 -18C4 -12 9 -8 9 -1C9 6 5 10 0 10Z", pal[1]);
        shape(g, "M1 9C-3 8 -4 3 -1 0C0 2 2 0 2 -4C5 0 6 3 5 6C4 8 3 9 1 9Z", pal[2]);
      }),
    rays = (g, cx, cy, n, inner, col, al, spin = 0, seed = 0) => {
      // manga focus lines: thin wedges from the edge towards the middle
      let D = Math.hypot(W, H);
      ((g.fillStyle = col), (g.globalAlpha = al), g.beginPath());
      for (let i = 0; i < n; i++) {
        let a = ((i + r(i + seed) * 0.9) / n) * TAU + spin,
          w = 0.004 + r(i + seed + 40) * 0.016,
          d = inner * (0.8 + r(i + seed + 90) * 0.75);
        (g.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.72),
          g.lineTo(cx + Math.cos(a - w) * D, cy + Math.sin(a - w) * D),
          g.lineTo(cx + Math.cos(a + w) * D, cy + Math.sin(a + w) * D));
      }
      (g.fill(), (g.globalAlpha = 1));
    },
    burst = (g, x, y, R, n, jag, fill, line, lw, seed, rot = 0) => {
      g.beginPath();
      for (let i = 0; i < n * 2; i++) {
        let a = rot + (i / (n * 2)) * TAU,
          d = R * (i % 2 ? jag * (0.8 + r(seed + i) * 0.4) : 0.8 + r(seed + i) * 0.45);
        g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      g.closePath();
      line && ((g.strokeStyle = line), (g.lineWidth = lw), (g.lineJoin = "miter"), g.stroke());
      ((g.fillStyle = fill), g.fill());
    },
    splat = (g, x, y, R, col, seed, k = 1) => {
      ((g.fillStyle = col), g.beginPath());
      for (let i = 0; i <= 22; i++) {
        let a = (i / 22) * TAU,
          d = R * k * (0.55 + (r(seed + i) > 0.62 ? r(seed + i + 30) * 0.95 : r(seed + i) * 0.25));
        g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      (g.closePath(), g.fill());
      for (let i = 0; i < 16; i++) {
        let a = r(seed + i + 60) * TAU,
          d = R * k * (0.9 + r(seed + i + 80) * 1.1);
        dot(g, x + Math.cos(a) * d, y + Math.sin(a) * d, R * 0.09 * r(seed + i + 90) * k, col);
      }
    },
    swipe = (g, x0, y0, x1, y1, w, col, k0 = 0, k1 = 1) => {
      // a brush stroke that is fat in the middle
      let dx = x1 - x0,
        dy = y1 - y0,
        L = Math.hypot(dx, dy) || 1,
        nx = -dy / L,
        ny = dx / L,
        P = (k, s) => [x0 + dx * k + nx * s * w * Math.sin(k * Math.PI), y0 + dy * k + ny * s * w * Math.sin(k * Math.PI)];
      g.beginPath();
      for (let i = 0; i <= 16; i++) g[i ? "lineTo" : "moveTo"](...P(k0 + ((k1 - k0) * i) / 16, 0.5));
      for (let i = 16; i >= 0; i--) g.lineTo(...P(k0 + ((k1 - k0) * i) / 16, -0.5));
      (g.closePath(), (g.fillStyle = col), g.fill());
    },
    rect = (el) => {
      let b = el && el.isConnected ? el.getBoundingClientRect() : null;
      return b && b.width
        ? { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, l: b.left, t: b.top }
        : { x: W / 2, y: H / 2, w: W * 0.3, h: H * 0.16, l: W * 0.35, t: H * 0.42 };
    },
    add = (d, draw, front = 1, el = null) =>
      items.length < 26 && items.push({ t0: sm, d, draw, f: front, el, s: Math.floor(Math.random() * 900) }),
    sfx = (k, b, col) => {
      // the sound effect, written the manga way beside the word
      let s = GSFX[k];
      if (!s) return;
      let line = rect(root.querySelector(".cam .shot:not(.out)")),
        px = Math.min(u * 15, (W * 0.3) / [...s].length),
        under = H - (line.t + line.h) > line.t && G.sec !== 3 && G.sec !== 2,
        x = Math.max(W * 0.16, Math.min(W * 0.84, b.x + (r(words + 3) - 0.5) * u * 40)),
        y = under ? Math.min(H * 0.86, line.t + line.h + px * 0.75) : Math.max(H * 0.13, line.t - px * 0.55),
        side = x > W / 2 ? 1 : -1;
      add(0.95, (g, k2, q, it) =>
        txt(g, s, x + (r(it.s + Math.floor(sm * 14)) - 0.5) * u * 0.8, y - k2 * u * 2, px * (0.55 + 0.45 * eBack(seg(q, 0, 0.14))), {
          fill: col,
          line: "#0a0508",
          font: JFONT,
          italic: !1,
          rot: side * 0.1,
          al: 1 - seg(k2, 0.7, 1),
          lw: 0.1,
        }),
      );
    },
    impact = (pow = 1) => {
      // one or two frames in negative, the way fight scenes land a blow. Never closer than 1.2 s apart.
      if (sm - lastImpact < 1.2 || S.prefs.power < 40) return;
      lastImpact = sm;
      root.animate([{ filter: "invert(1) grayscale(1) contrast(1.7)" }, { filter: "invert(1) grayscale(1) contrast(1.7)" }], {
        duration: 70 + 30 * pow,
      });
      kick = Math.max(kick, 0.16 * pow);
    };

  // ----- the seven places
  const sky = (g, stops) => {
    let s = g.createLinearGradient(0, 0, 0, H);
    (stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c)), (g.fillStyle = s), g.fillRect(0, 0, W, H));
  };
  const Scene = {
    furnace(g) {
      sky(g, ["#070101", "#170402", "#3a0a03"]);
      let glow = g.createRadialGradient(W / 2, H * 1.1, 0, W / 2, H * 1.1, H * (0.7 + heat * 0.7));
      (glow.addColorStop(0, `rgba(255,96,20,${0.35 + heat * 0.5})`),
        glow.addColorStop(1, "rgba(255,60,0,0)"),
        (g.fillStyle = glow),
        g.fillRect(0, 0, W, H));
      // the character for "burn", branded into the back wall
      txt(g, "\u71c3", W / 2, H * 0.46, H * 0.92, {
        fill: `rgba(255,${Math.round(70 + heat * 90)},20,${0.05 + heat * 0.2})`,
        line: `rgba(255,120,30,${0.08 + heat * 0.3})`,
        lw: 0.006,
        font: JFONT,
        italic: !1,
      });
      // cracks open in the floor and climb with the heat
      for (let c = 0; c < 9; c++) {
        let x = W * (0.06 + c * 0.11),
          y = H,
          n = Math.floor(3 + heat * 12),
          p = [[x, y]];
        for (let i = 0; i < n; i++) ((x += (r(c * 40 + i) - 0.5) * u * 11), (y -= u * (2 + r(c * 40 + i + 20) * 4)), p.push([x, y]));
        (trace(g, p, `rgba(255,70,10,${0.25 + heat * 0.3})`, u * 1.5), trace(g, p, `rgba(255,214,120,${0.35 + heat * 0.55})`, u * 0.3));
      }
      // bars of the furnace door
      g.fillStyle = "rgba(6,1,1,.82)";
      for (let i = 0; i < 9; i++) i !== 4 && g.fillRect(W * (i / 8) - u * 1.3, 0, u * 2.6, H);
      (g.fillRect(0, H * 0.08, W, u * 1.8), g.fillRect(0, H * 0.7, W, u * 1.8));
      cel(g, -u * 4, W + u * 4, H + u, u * (9 + heat * 44) * (0.92 + kick * 1.6 + T.beat * 0.08), 3);
      for (let i = 0; i < 9 + heat * 14; i++) {
        let k = (sm * (0.28 + r(i) * 0.3) + r(i + 9)) % 1;
        lick(
          g,
          r(i + 30) * W + Math.sin(sm * 3 + i) * u * 3,
          H * (0.96 - k * (0.35 + heat * 0.5)),
          u * 0.16 * (1 - k) * (0.6 + r(i + 5)),
          GP.fire,
          Math.sin(t * 5 + i) * 0.4,
        );
      }
    },
    sea(g) {
      sky(g, ["#2a0f4a", "#8b2a5e", "#ff7a2a", "#ffd27a"]);
      let cx = W * 0.5,
        hy = H * 0.68;
      // sun with printed rays
      g.save();
      (g.translate(cx, hy), g.rotate(sm * 0.05), (g.fillStyle = "rgba(255,226,140,.3)"), g.beginPath());
      for (let i = 0; i < 16; i++) (g.moveTo(0, 0), g.arc(0, 0, W, (i / 16) * TAU, ((i + 0.5) / 16) * TAU));
      (g.fill(), g.restore());
      dot(g, cx, hy, u * (31 + T.beat * 1.2), "#ffe9a6");
      dot(g, cx, hy, u * 27, "#fff7d8");
      g.drawImage(
        cached("seaTone", (c) => dots(c, "#4a1250", u * 1.7, (x, y) => Math.max(0, 0.85 - y / (H * 0.42)) * 0.8, 0.35)),
        0,
        0,
      );
      // cel clouds
      for (let i = 0; i < 6; i++) {
        let x = ((r(i) * 1.5 + sm * (0.006 + r(i + 3) * 0.006)) % 1.5) * W - W * 0.25,
          y = H * (0.16 + r(i + 5) * 0.3),
          s = u * (0.5 + r(i + 8) * 0.5);
        at(g, x, y, 0, s, () => {
          ["#7d2a5c", "#ffcf9a"].forEach(
            (c, l) => (
              (g.fillStyle = c),
              g.beginPath(),
              [
                [-22, 0, 11],
                [-9, -7, 14],
                [8, -10, 16],
                [22, -2, 12],
                [34, 2, 8],
                [-33, 3, 7],
              ].forEach(([a, b, q]) => (g.moveTo(a + q, b - l * 3), g.arc(a, b - l * 3, q - l * 1.5, 0, TAU))),
              g.rect(-36, 0 - l * 3, 74, 9),
              g.fill()
            ),
          );
        });
      }
      // the ship
      let bob = Math.sin(sm * 1.7) * u * 1.4;
      at(g, W * 0.17, hy + bob - u * 2, Math.sin(sm * 1.7 + 1) * 0.045, u * 0.34, () => {
        let ink = "#1d0a26";
        shape(g, "M-58 6C-50 34 34 38 62 0L74 -8L58 -4L-46 -4L-66 -18Z", ink);
        (box(g, -30, -96, 4, 96, 0, ink), box(g, 14, -110, 4, 110, 0, ink));
        shape(g, "M-58 -84H4C10 -62 10 -44 2 -26H-56C-46 -46 -48 -64 -58 -84Z", "#fff1d4", ink, 3);
        shape(g, "M-10 -98H52C60 -70 58 -46 48 -24H-8C2 -48 2 -72 -10 -98Z", "#fff1d4", ink, 3);
        // a skull with a flame on its head on the main sail
        (dot(g, 22, -58, 12, ink), box(g, 15, -50, 14, 9, 2, ink), dot(g, 17.5, -58, 3, "#fff1d4"), dot(g, 26.5, -58, 3, "#fff1d4"));
        let lick = Math.sin(t * 9) * 2;
        (shape(
          g,
          `M11 -66C6 -76 13 -80 13 -88C19 -84 19 -80 21 -78C22 -86 ${24 + lick} -92 ${23 + lick} -98C31 -90 34 -82 33 -76C36 -76 36 -80 36 -82C40 -76 38 -68 33 -65Z`,
          "#ff7a2a",
          ink,
          1.5,
        ),
          shape(g, `M17 -66C15 -73 21 -76 ${22 + lick * 0.5} -84C28 -77 29 -71 27 -66Z`, "#ffd23a"));
        shape(g, `M16 -110L${44 + Math.sin(t * 7) * 5} ${-118 + Math.cos(t * 6) * 3}L40 -108L16 -101Z`, ink);
      });
      // hand-cut waves
      [
        ["#f2662b", "#ffd9a0", 0.68, 5, 0.9],
        ["#7a2a80", "#ffb98a", 0.76, 7, 1.5],
        ["#301050", "#e88ab8", 0.86, 9.5, 2.3],
      ].forEach(([c, f, y, a, v], l) => {
        let wv = (x) =>
          H * y +
          Math.abs(Math.sin(x / (u * (10 + l * 4)) + sm * v * (l % 2 ? -0.5 : 0.5) + l)) * -u * a * 0.8 +
          Math.sin(sm * 1.6 + l + x / W) * u;
        g.beginPath();
        g.moveTo(0, H);
        for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, wv(x));
        (g.lineTo(W, H), g.closePath(), (g.fillStyle = c), g.fill(), (g.strokeStyle = f), (g.lineWidth = u * 0.7), g.stroke());
      });
      // gulls
      for (let i = 0; i < 5; i++) {
        let x = W * (0.55 + i * 0.07) + Math.sin(sm * 0.6 + i) * u * 6,
          y = H * (0.2 + r(i) * 0.12) + Math.cos(sm + i) * u * 2,
          f = Math.sin(t * 6 + i * 2) * 5;
        at(g, x, y, 0, u * 0.13, () => shape(g, `M-16 ${-f}Q-7 -8 0 0Q7 -8 16 ${-f}`, null, "#1d0a26", 3));
      }
      // the wanted poster, bounty climbing with every word
      at(g, W * 0.885, H * 0.29, 0.07 + Math.sin(sm * 2.2) * 0.02, u * 0.36, () => {
        (box(g, -37, -47, 78, 104, 1, "rgba(0,0,0,.35)"),
          box(g, -40, -50, 78, 104, 1, "#e8c88e"),
          shape(g, "M-40 -50L-34 -50L-40 -42Z M38 54L30 54L38 46Z", "#b98d4e"));
        ((g.fillStyle = "#4a2412"),
          (g.textAlign = "center"),
          (g.textBaseline = "middle"),
          (g.font = `900 17px ${GFONT}`),
          g.fillText("WANTED", -1, -38));
        (box(g, -32, -28, 62, 48, 0, "#4a2412"),
          artImg && artImg.width ? g.drawImage(artImg, -30, -26, 58, 44) : txt(g, "GRUNK", -1, -4, 18, { fill: "#ff8a2a" }));
        ((g.fillStyle = "#4a2412"),
          (g.font = `900 12px ${GFONT}`),
          g.fillText("GRUNK", -1, 28),
          (g.font = `900 9.5px ${GFONT}`),
          g.fillText("$" + Math.round(bounty).toLocaleString("en-US") + "-", -1, 42),
          dot(g, -1, -48, 2, "#7a1a12"));
      });
    },
    smash(g) {
      sky(g, ["#1a0424", "#5a0a2c", "#b3163a"]);
      g.globalAlpha = 0.5;
      for (let i = 0; i < 40; i++) {
        let k = (sm * (0.5 + r(i) * 0.9) + r(i + 9)) % 1,
          x = r(i + 20) * W;
        box(g, x, H * (1.1 - k * 1.3), u * (0.2 + r(i) * 0.5), u * (6 + r(i + 4) * 16), 0, i % 3 ? "#ff4f6a" : "#ffd23a");
      }
      g.globalAlpha = 1;
      // spinning emblem: a circle crossed by two bars
      g.save();
      (g.translate(W / 2, H * 0.42), g.rotate(sm * 0.12), g.scale(1 + T.beat * 0.03, 1 + T.beat * 0.03));
      (g.beginPath(),
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].forEach(([a, b]) => {
          let x0 = -H * 0.1 + (a > 0 ? u * 2 : -u * 2),
            y0 = H * 0.07 + (b > 0 ? u * 2 : -u * 2);
          g.rect(a > 0 ? x0 : x0 - H, b > 0 ? y0 : y0 - H, H, H);
        }),
        g.clip(),
        dot(g, 0, 0, H * 0.4, "rgba(255,196,58,.34)"));
      g.restore();
      g.drawImage(
        cached("smTone", (c) =>
          dots(c, "#1a0424", u * 1.8, (x, y) => Math.max(0, Math.hypot(x / W - 0.5, y / H - 0.45) * 1.7 - 0.35), 0.8),
        ),
        0,
        0,
      );
      // stage: one long platform and two ledges
      let slab = (x, y, w, h, s) => {
        shape2(
          g,
          [
            [x - w / 2, y],
            [x + w / 2, y],
            [x + w / 2 - s, y + h],
            [x - w / 2 + s, y + h],
          ],
          "#210a30",
        );
        (box(g, x - w / 2, y, w, u * 1.1, 0, "#ffb83a"), box(g, x - w / 2, y + u * 1.1, w, u * 0.7, 0, "#ff5a3a"));
        for (let i = 0; i < 7; i++)
          shape2(
            g,
            [
              [x - w / 2 + s + (i / 7) * (w - 2 * s), y + u * 1.8],
              [x - w / 2 + s + ((i + 0.5) / 7) * (w - 2 * s), y + u * 1.8],
              [x - w / 2 + s * 1.4 + ((i + 0.4) / 7) * (w - 2.8 * s), y + h],
            ],
            "rgba(255,80,110,.16)",
          );
      };
      let fl = Math.sin(sm * 1.4) * u;
      (slab(W * 0.5, H * 0.77 + fl * 0.5, W * 0.74, u * 14, u * 14),
        slab(W * 0.15, H * 0.56 - fl, W * 0.17, u * 3, u * 2),
        slab(W * 0.85, H * 0.5 + fl, W * 0.17, u * 3, u * 2));
    },
    drop(g) {
      ((g.fillStyle = "#07050a"), g.fillRect(0, 0, W, H));
      let b = T.beat;
      rays(g, W / 2, H * 0.48, 90, H * (0.5 - b * 0.12), "#ff6a00", 0.55, 0, Math.floor(t * 7) * 13);
      rays(g, W / 2, H * 0.48, 60, H * (0.62 - b * 0.1), "#a24bff", 0.6, 0.2, Math.floor(t * 7) * 29);
      // tape crossing the whole frame, both ways
      let tape = (y, rot, col, ink, sp, s) =>
        at(g, W / 2, y, rot, 1, () => {
          let h = u * 9,
            L = W * 1.3;
          ((g.fillStyle = col), g.fillRect(-L / 2, -h / 2, L, h), (g.fillStyle = ink));
          for (let i = -2; i < L / (u * 3) + 2; i++) {
            let x = -L / 2 + ((i * u * 3 + sm * sp * 2) % (L + u * 6));
            shape2(
              g,
              [
                [x, -h / 2],
                [x + u * 1.4, -h / 2],
                [x + u * 0.8, -h / 2 + u * 1.1],
                [x - u * 0.6, -h / 2 + u * 1.1],
              ],
              ink,
            );
            shape2(
              g,
              [
                [x, h / 2 - u * 1.1],
                [x + u * 1.4, h / 2 - u * 1.1],
                [x + u * 0.8, h / 2],
                [x - u * 0.6, h / 2],
              ],
              ink,
            );
          }
          g.font = `italic 900 ${u * 5.4}px ${GFONT}`;
          let step = g.measureText(s + " ").width + u * 1.5;
          for (let i = -Math.ceil(L / step / 2) - 1; i <= L / step / 2 + 1; i++)
            txt(g, s, i * step + ((((sm * sp) % step) + step) % step), u * 0.2, u * 5.4, { fill: ink, line: null });
        });
      tape(H * 0.2 - b * u, -0.1, "#ff7a10", "#0a0508", u * 22, "GRUNK \u2726 BURN \u2726 GRUNK \u2726");
      tape(H * 0.8 + b * u, 0.08, "#a24bff", "#0a0508", -u * 26, "I'M GRUNK \u2726 153 BPM \u2726");
      tape(H * 0.93, -0.05, "#ffd23a", "#0a0508", u * 30, "CAUTION \u2726 HOT \u2726 CAUTION \u2726");
      cel(g, -u * 4, W + u * 4, H + u, u * (8 + b * 8), 5, GP.void);
    },
    visor(g) {
      sky(g, ["#020812", "#04152a", "#0a2a3c"]);
      let hy = H * 0.6;
      // wireframe ground rushing in
      g.strokeStyle = "rgba(39,230,255,.4)";
      g.lineWidth = Math.max(1, u * 0.14);
      g.beginPath();
      for (let i = -14; i <= 14; i++) (g.moveTo(W / 2 + i * u * 3, hy), g.lineTo(W / 2 + i * u * 34, H));
      for (let i = 0; i < 12; i++) {
        let k = Math.pow((i + ((sm * 1.6) % 1)) / 12, 2.4),
          y = hy + (H - hy) * k;
        (g.moveTo(0, y), g.lineTo(W, y));
      }
      g.stroke();
      let sk = [];
      for (let i = 0; i <= 40; i++) sk.push([(i / 40) * W, hy - Math.pow(n1(i * 0.9 + 4), 2) * u * 20 * Math.abs(i / 20 - 1)]);
      (shape2(
        g,
        sk.concat([
          [W, hy],
          [0, hy],
        ]),
        "#041a2c",
      ),
        trace(g, sk, "rgba(176,103,255,.9)", u * 0.3));
      // hex cells that wake up near the word
      let R = u * 5.2;
      for (let j = 0; j < 12; j++)
        for (let i = 0; i < W / (R * 1.74) + 1; i++) {
          let x = (i + (j % 2) / 2) * R * 1.74,
            y = j * R * 1.5,
            a = Math.pow(n1(i * 3.1 + j * 7.7 + Math.floor(t * 2) * 0.7 + 60), 5) * 0.55;
          if (y > hy || a < 0.03) continue;
          (g.beginPath(),
            [0, 1, 2, 3, 4, 5].forEach((q) =>
              g[q ? "lineTo" : "moveTo"](x + Math.sin((q / 6) * TAU) * R * 0.92, y + Math.cos((q / 6) * TAU) * R * 0.92),
            ),
            g.closePath(),
            (g.fillStyle = `rgba(39,230,255,${a})`),
            g.fill());
        }
      // little square snow
      for (let i = 0; i < 46; i++) {
        let k = (sm * (0.05 + r(i) * 0.07) + r(i + 9)) % 1,
          s = Math.round(u * (0.4 + r(i + 5) * 0.6));
        ((g.fillStyle = `rgba(214,250,255,${0.25 + r(i) * 0.5})`),
          g.fillRect(Math.round((r(i + 40) * W + Math.sin(t + i) * u * 3) / s) * s, Math.round((k * H) / s) * s, s, s));
      }
      let sy = ((sm * 0.35) % 1.3) * H,
        s = g.createLinearGradient(0, sy - u * 14, 0, sy);
      (s.addColorStop(0, "rgba(39,230,255,0)"),
        s.addColorStop(1, "rgba(39,230,255,.26)"),
        (g.fillStyle = s),
        g.fillRect(0, sy - u * 14, W, u * 14));
    },
    storm(g) {
      sky(g, ["#070b16", "#182744", "#3d5480"]);
      let fl = G.bolt ? Math.max(0, 1 - (sm - G.bolt) / 0.5) : 0;
      fl && ((g.globalAlpha = fl * 0.5), (g.fillStyle = "#cfe0ff"), g.fillRect(0, 0, W, H), (g.globalAlpha = 1));
      for (let i = 0; i < 9; i++)
        soft(g, ((r(i) * 1.4 + sm * 0.012) % 1.4) * W - W * 0.2, H * (0.05 + r(i + 5) * 0.14), u * 34, "44,56,82", 0.75);
      if (fl > 0.1) {
        let s = Math.floor(sm * 16) * 31;
        bolt(
          g,
          zapLine(W * (0.2 + r(Math.floor(G.bolt * 7)) * 0.6), 0, W * (0.25 + r(Math.floor(G.bolt * 5)) * 0.5), H * 0.72, u * 12, r, s, 16),
          "#a9c6ff",
          u * 0.5 * fl,
        );
      }
      // the town, one window still lit
      let x = -u * 4;
      for (let i = 0; x < W; i++) {
        let w = u * (9 + r(i) * 10),
          h = u * (12 + r(i + 40) * 22);
        ((g.fillStyle = "#0b1220"), g.fillRect(x, H * 0.8 - h, w + 1, h));
        i === 6 &&
          ((g.fillStyle = Math.sin(t * 9) > -0.92 ? "#ffcf6a" : "#3a3020"),
          g.fillRect(x + w * 0.4, H * 0.8 - h * 0.62, u * 2, u * 2.6),
          soft(g, x + w * 0.4 + u, H * 0.8 - h * 0.62 + u, u * 7, "255,200,100", 0.3));
        x += w;
      }
      shape2(
        g,
        [
          [0, H * 0.8],
          [W * 0.6, H * 0.79],
          [W * 0.8, H * 0.74],
          [W, H * 0.78],
          [W, H],
          [0, H],
        ],
        "#060a13",
      );
      // someone in a hood, waiting on the hill. Breath in the cold, head dips on the beat
      at(g, W * 0.9, H * 0.93, 0, u * 0.25, () => {
        let n = T.beat * 3,
          ink = "#03050c",
          rim = "#86a6e6";
        soft(g, 0, -70, 70, "130,160,225", 0.3);
        (shape(g, `M-15 0L-13 -34H13L15 0H4L1 -26L-2 0Z`, ink),
          shape(g, `M-25 -26C-25 -60 -20 -76 -8 -80H10C22 -76 27 -58 27 -26C10 -20 -8 -20 -25 -26Z`, ink),
          shape(
            g,
            `M-16 ${-74 + n}C-22 ${-102 + n} -10 ${-116 + n} 1 ${-116 + n}C15 ${-116 + n} 23 ${-100 + n} 17 ${-72 + n}C6 ${-66 + n} -6 ${-66 + n} -16 ${-74 + n}Z`,
            ink,
          ));
        // rain-lit edges
        (shape(g, `M-25 -26C-25 -60 -20 -74 -13 -78`, null, rim, 1.8),
          shape(
            g,
            `M-16 ${-76 + n}C-22 ${-102 + n} -10 ${-116 + n} 1 ${-116 + n}C15 ${-116 + n} 23 ${-100 + n} 18 ${-78 + n}`,
            null,
            rim,
            1.8,
          ),
          shape(
            g,
            `M-9 ${-82 + n}C-12 ${-98 + n} -4 ${-106 + n} 2 ${-106 + n}C10 ${-106 + n} 13 ${-96 + n} 10 ${-80 + n}`,
            null,
            "#26375c",
            2.4,
          ));
        (trace(
          g,
          [
            [-9, -52],
            [-4, -38],
            [4, -38],
            [9, -52],
          ],
          "#26375c",
          2,
        ),
          box(g, 24, -60, 5, 7, 2, "#c98f6a"));
        (box(g, 25.4, -128, 2.4, 74, 0, "#0b1120"),
          shape(
            g,
            "M-22 -120C-14 -154 66 -154 74 -120C66 -127 58 -127 50 -120C42 -127 34 -127 26 -120C18 -127 10 -127 2 -120C-6 -127 -14 -127 -22 -120Z",
            "#0a1122",
            rim,
            1.8,
          ),
          shape(g, "M26 -144C10 -140 4 -132 2 -120M26 -144C42 -140 48 -132 50 -120", null, "#33497a", 1.4),
          box(g, 25, -151, 3, 7, 1, rim));
        // drops running off the umbrella, breath in the cold
        [-22, 2, 50, 74].forEach((x, q) =>
          trace(
            g,
            [
              [x, -119 + ((sm * 90 + q * 40) % 118)],
              [x, -113 + ((sm * 90 + q * 40) % 118)],
            ],
            "#a9c6ff",
            1.6,
          ),
        );
        for (let i = 0; i < 3; i++) {
          let k = (sm * 0.4 + i / 3) % 1;
          soft(g, -20 - k * 26, -88 + n - k * 10, 5 + k * 13, "190,208,240", 0.36 * (1 - k));
        }
      });
      g.lineCap = "butt";
      [
        [90, 0.9, 0.35, 0.22],
        [70, 1.35, 0.6, 0.34],
        [34, 2, 1.1, 0.5],
      ].forEach(([n, v, w, al], l) => {
        ((g.strokeStyle = `rgba(178,204,255,${al})`), (g.lineWidth = u * w * 0.3), g.beginPath());
        for (let i = 0; i < n; i++) {
          let k = (sm * v * (0.9 + r(i + l * 99) * 0.3) + r(i + l * 50)) % 1,
            xx = r(i + l * 70) * W * 1.2 - k * u * 12,
            len = u * (5 + l * 5);
          (g.moveTo(xx, k * H * 1.15 - len), g.lineTo(xx - len * 0.16, k * H * 1.15));
        }
        g.stroke();
      });
      for (let i = 0; i < 18; i++) {
        let k = (sm * 1.4 + r(i + 11)) % 1;
        ((g.globalAlpha = 0.5 * (1 - k)),
          g.beginPath(),
          g.ellipse(
            r(i + 60 + Math.floor(sm * 1.4 + r(i + 11)) * 7) * W,
            H * (0.84 + r(i + 90) * 0.14),
            u * 3.4 * k,
            u * 0.8 * k,
            0,
            0,
            TAU,
          ),
          (g.strokeStyle = "#a9c0ee"),
          (g.lineWidth = u * 0.2),
          g.stroke());
      }
      g.globalAlpha = 1;
    },
    duel(g) {
      sky(g, ["#0b0322", "#3a0f56", "#c2415a", "#ff9a4a"]);
      for (let i = 0; i < 90; i++)
        ((g.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(sm * 1.3 + i))),
          dot(g, r(i) * W, r(i + 200) * H * 0.55, u * (0.1 + r(i + 90) * 0.2), "#fff"));
      g.globalAlpha = 1;
      // two suns
      (soft(g, W * 0.3, H * 0.5, u * 34, "255,190,90", 0.5),
        dot(g, W * 0.3, H * 0.5, u * 13, "#ffe2a0"),
        soft(g, W * 0.44, H * 0.58, u * 22, "255,90,120", 0.5),
        dot(g, W * 0.44, H * 0.58, u * 7.5, "#ffb0a0"));
      g.drawImage(
        cached("duTone", (c) => dots(c, "#0b0322", u * 1.8, (x, y) => Math.max(0, 0.8 - y / (H * 0.5)), 0.5)),
        0,
        0,
      );
      [
        ["#8a2a5a", 0.7, 5, 0.004],
        ["#521a4a", 0.77, 7, 0.009],
        ["#1f0a2c", 0.86, 6, 0.02],
      ].forEach(([c, y, a, v], l) => {
        (g.beginPath(), g.moveTo(0, H));
        for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, H * y - n1((x / W) * (3 + l) + l * 9 + sm * v * 6) * u * a);
        (g.lineTo(W, H), g.closePath(), (g.fillStyle = c), g.fill());
      });
      // dome house on the horizon with a tiny lamp
      at(
        g,
        W * 0.72,
        H * 0.705,
        0,
        u * 0.1,
        () => (shape(g, "M-40 14C-40 -34 40 -34 40 14Z", "#521a4a"), box(g, -8, -8, 16, 22, 8, "#ffcf7a")),
      );
      // blades swing on every other beat and meet above the words
      let lit = eOut(seg(sm - (G.secAt || 0), 0.45, 0.95)),
        bt = Math.floor((T.re * T.bpm) / 120),
        ph = ((T.re * T.bpm) / 120) % 1,
        sw = eOut(Math.min(1, ph * 3.2)),
        tilt = (i) => (r(bt + i) - 0.5) * 0.5,
        blade = (x, y, a, c, L) => {
          L *= lit;
          g.globalCompositeOperation = "lighter";
          for (let q = 5; q >= 1; q--)
            at(
              g,
              x,
              y,
              a - (1 - sw) * q * 0.13 * Math.sign(a),
              1,
              () => ((g.globalAlpha = 0.09 * (1 - sw)), box(g, -u * 1.3, -L, u * 2.6, L, u, c)),
            );
          at(g, x, y, a, 1, () => {
            ((g.globalAlpha = 0.22),
              box(g, -u * 3.2, -L - u * 2, u * 6.4, L + u * 3, u * 3.2, c),
              (g.globalAlpha = 0.4),
              box(g, -u * 1.8, -L - u, u * 3.6, L + u, u * 1.8, c));
            ((g.globalAlpha = 1), box(g, -u * 0.75, -L, u * 1.5, L, u * 0.75, "#fff"));
          });
          g.globalCompositeOperation = "source-over";
          at(
            g,
            x,
            y,
            a,
            1,
            () => (
              box(g, -u * 1.1, -u * 0.6, u * 2.2, u * 11, u * 0.5, "#23242e"),
              box(g, -u * 1.4, -u * 0.9, u * 2.8, u * 1.6, u * 0.3, "#9aa0b0"),
              [2, 4, 6].forEach((q) => box(g, -u * 1.1, u * q, u * 2.2, u * 0.7, 0, "#565b6c"))
            ),
          );
        },
        hum = Math.sin(sm * 40) * 0.003;
      (blade(W * 0.14, H * 0.86, 0.95 + tilt(1) * sw + hum, "#ff8a1f", H * 0.86),
        blade(W * 0.86, H * 0.86, -0.95 + tilt(1) * sw - hum, "#b14bff", H * 0.86));
      let cl = Math.max(0, 1 - ph * 3);
      if (cl > 0 && lit === 1 && T.playing) {
        let cx = W / 2 + tilt(1) * u * 14,
          cy = H * 0.3;
        (soft(g, cx, cy, u * 20 * cl, "255,255,255", 0.9 * cl), burst(g, cx, cy, u * 9 * cl, 8, 0.24, "#fff", null, 0, bt * 9));
        for (let i = 0; i < 18; i++) {
          let a = r(i + bt * 20) * TAU,
            d = u * 34 * (1 - cl) * (0.4 + r(i + bt * 20 + 9));
          trace(
            g,
            [
              [cx + Math.cos(a) * d, cy + Math.sin(a) * d + (1 - cl) * u * 6],
              [cx + Math.cos(a) * d * 0.8, cy + Math.sin(a) * d * 0.8],
            ],
            i % 2 ? "#ffd27a" : "#e6b8ff",
            u * 0.4 * cl,
          );
        }
      }
      // the wok (of course), tossing noodles on the beat
      at(g, W * 0.12, H * 0.9, -0.12 - T.beat * 0.16, u * 0.26, () => {
        cel(g, -34, 34, 34, 34, 11, GP.fire, 6, 1);
        for (let i = 0; i < 7; i++) {
          let y = -12 - Math.max(0, Math.sin(T.phase * Math.PI)) * (24 + r(i) * 22);
          shape(g, `M${-26 + i * 8} ${y}q6 -9 10 0t10 0`, null, i % 3 ? "#ffd98a" : "#ff5a3a", 3.4);
        }
        (shape(g, "M-46 -10C-40 26 40 26 46 -10Z", "#16121c", "#5a4a66", 2.4), shape(g, "M44 -8L92 -24L94 -17L46 0Z", "#6a3a22"));
      });
      // and a glass that fills up through the verse
      at(g, W * 0.9 - u * 21.4, H * 0.885, 0, u * 0.26, () => {
        let f = Math.min(1, pour);
        (shape(g, "M-20 -28H20L16 26H-16Z", "rgba(255,255,255,.12)", "rgba(255,255,255,.75)", 2.4),
          shape2(
            g,
            [
              [-16.5 - f * 2.6, 22 - f * 42],
              [16.5 + f * 2.6, 22 - f * 42 + Math.sin(sm * 6) * 2],
              [15, 23],
              [-15, 23],
            ],
            "#d9791a",
          ));
        (box(g, -9, 2 - f * 20, 11, 11, 2, "rgba(255,255,255,.55)"), box(g, 1, 9 - f * 26, 10, 10, 2, "rgba(255,255,255,.45)"));
      });
    },
    ash(g) {
      sky(g, ["#020101", "#080302", "#1c0803"]);
      for (let i = 0; i < 16; i++) {
        let k = (sm * 0.07 + r(i)) % 1;
        soft(
          g,
          W * (0.3 + r(i + 4) * 0.4) + Math.sin(k * 6 + i) * u * 12,
          H * (1 - k),
          u * (8 + k * 26),
          "86,74,72",
          0.22 * Math.sin(k * Math.PI),
        );
      }
      for (let i = 0; i < 46; i++) {
        let k = (sm * (0.05 + r(i) * 0.08) + r(i + 9)) % 1;
        soft(
          g,
          r(i + 30) * W + Math.sin(sm + i) * u * 4,
          H * (1.02 - k),
          u * (0.5 + r(i + 3)),
          i % 3 ? "255,110,40" : "255,200,110",
          (1 - k) * (0.5 + 0.5 * Math.sin(sm * 5 + i)),
        );
      }
      cel(g, -u * 4, W + u * 4, H + u, u * 7 * Math.max(0.15, 1 - (sm - (G.secAt || 0)) / 6), 3);
    },
  };
  const shape2 = (g, p, fill) => (
    g.beginPath(),
    p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))),
    g.closePath(),
    (g.fillStyle = fill),
    g.fill()
  );

  // ----- things that sit in front of the words
  const mm = (s) => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0"),
    mono = (g, s, x, y, px, col, align = "left") => (
      (g.font = `700 ${px}px Menlo, "DejaVu Sans Mono", monospace`),
      (g.textAlign = align),
      (g.textBaseline = "middle"),
      (g.fillStyle = col),
      g.fillText(s, x, y)
    ),
    nowEl = () => root.querySelector('.cam .shot:not(.out) .w[data-s="now"]');
  const Front = {
    furnace(g) {
      // thermometer on the left, four torches for the chant along the bottom
      let x = W * 0.055,
        y0 = H * 0.76,
        h = H * 0.46;
      (box(g, x - u * 1.7, y0 - h - u, u * 3.4, h + u * 2, u * 1.7, "rgba(0,0,0,.7)"),
        dot(g, x, y0 + u * 2.4, u * 3.4, "rgba(0,0,0,.8)"),
        dot(g, x, y0 + u * 2.4, u * 2.4, "#ff4b0c"),
        box(
          g,
          x - u * 0.8,
          y0 - h * Math.min(1, 0.06 + heat * 0.94),
          u * 1.6,
          h * Math.min(1, 0.06 + heat * 0.94) + u * 2,
          u * 0.8,
          "#ff4b0c",
        ));
      for (let i = 0; i <= 8; i++) box(g, x + u * 2.2, y0 - (h * i) / 8, u * (i % 2 ? 0.9 : 1.6), u * 0.25, 0, "rgba(255,255,255,.65)");
      mono(
        g,
        heat > 0.98 ? "MELTING" : Math.round(98.6 + Math.pow(heat, 2) * 2700) + "\u00b0F",
        x,
        y0 - h - u * 3.4,
        u * 2.2,
        heat > 0.98 && Math.floor(sm * 3) % 2 ? "#ff4b0c" : "#ffe2b0",
        "center",
      );
      if (burns && sm - (G.burnAt || -9) < 2.2) {
        let lit = ((burns - 1) % 4) + 1;
        for (let i = 0; i < 4; i++) {
          let tx = W / 2 + (i - 1.5) * u * 13,
            ty = H * 0.86;
          (shape2(
            g,
            [
              [tx - u * 1.5, ty],
              [tx + u * 1.5, ty],
              [tx + u * 0.7, ty + u * 9],
              [tx - u * 0.7, ty + u * 9],
            ],
            "#1a0b06",
          ),
            box(g, tx - u * 2, ty - u * 0.8, u * 4, u * 1.6, u * 0.4, "#5a2a12"));
          i < lit &&
            cel(
              g,
              tx - u * 2.6,
              tx + u * 2.6,
              ty - u * 0.4,
              u * (9 + (i === lit - 1 ? 7 * Math.max(0, 1 - (sm - G.burnAt) * 4) : 0)),
              i * 7,
              GP.fire,
              4,
              1,
            );
        }
      }
    },
    sea() {},
    smash(g) {
      // damage cards: every word lands a hit on somebody
      ["LEX", "KAGE", "VOID"].forEach((n, i) => {
        let x = W * (0.27 + i * 0.23),
          y = H * 0.9,
          d = dmg[i],
          k = Math.max(0, 1 - (sm - (G["d" + i] || -9)) * 4),
          c = ["#ff8a1f", "#ff2f4e", "#a24bff"][i],
          heatc = `rgb(255,${Math.round(255 - Math.min(1, d / 120) * 200)},${Math.round(255 - Math.min(1, d / 70) * 235)})`;
        (shape2(
          g,
          [
            [x - u * 14, y - u * 5],
            [x + u * 15, y - u * 5],
            [x + u * 12.5, y + u * 5],
            [x - u * 16.5, y + u * 5],
          ],
          "rgba(8,3,12,.82)",
        ),
          shape2(
            g,
            [
              [x - u * 14, y - u * 5],
              [x - u * 11.6, y - u * 5],
              [x - u * 14.1, y + u * 5],
              [x - u * 16.5, y + u * 5],
            ],
            c,
          ));
        txt(g, n, x - u * 10.4, y + u * 3, u * 2.5, { align: "left", line: null, fill: c });
        txt(
          g,
          Math.round(d) + "%",
          x + u * 11 + (r(Math.floor(sm * 30) + i) - 0.5) * u * 3 * k,
          y - u * 0.6 + (r(Math.floor(sm * 30) + i + 9) - 0.5) * u * 3 * k,
          u * ((d < 99.5 ? 7.6 : 6.4) + k * 2),
          { align: "right", fill: heatc, lw: 0.08 },
        );
        for (let q = 0; q < 3; q++)
          dot(g, x - u * 9.6 + q * u * 2.3, y - u * 2.6, u * 0.8, q < (G.stock || [3, 3, 3])[i] ? c : "rgba(255,255,255,.16)");
      });
      let k = sm - hitAt;
      if (k < 1.1 && hitN > 1) {
        let p = eBack(Math.min(1, k * 7));
        (txt(g, String(hitN), W * 0.9, H * 0.24, u * 13 * p, { fill: "#ffd23a", rot: -0.1, al: 1 - seg(k, 0.8, 1.1) }),
          txt(g, "HITS!", W * 0.905, H * 0.33, u * 5.2 * p, { fill: "#fff", rot: -0.1, al: 1 - seg(k, 0.8, 1.1) }));
      }
    },
    drop(g) {
      // five dancers rocking on the beat with one arm up
      let base = H * 1.0,
        bt = (T.re * T.bpm) / 120;
      for (let i = 0; i < 5; i++) {
        let x = W * (0.1 + i * 0.2),
          s = Math.sin(bt * Math.PI + (i % 2) * Math.PI) * 9,
          dn_ = Math.abs(Math.sin(bt * Math.PI * 2)) * 6,
          c = "#050307",
          rim = i % 2 ? "#ff7a10" : "#a24bff";
        at(g, x, base + u * 3, 0, u * 0.21, () => {
          ((g.lineCap = g.lineJoin = "round"),
            [
              [rim, 1.6],
              [c, 0],
            ].forEach(([col, o]) => {
              let L = (p, w) => trace(g, p, col, w + o * 2);
              (L(
                [
                  [-13, 0],
                  [-15 + s * 0.3, -30 + dn_],
                  [s * 0.7, -56 + dn_],
                ],
                20,
              ),
                L(
                  [
                    [17, 0],
                    [16 + s * 0.3, -30 + dn_],
                    [s * 0.7, -56 + dn_],
                  ],
                  20,
                ),
                L(
                  [
                    [s * 0.7, -54 + dn_],
                    [s * 1.5, -98 + dn_],
                  ],
                  40,
                ),
                L(
                  [
                    [s * 1.5 + 10, -108 + dn_],
                    [30 + s, -132 + dn_],
                    [26 + s * 2.4, -164 + dn_],
                  ],
                  14,
                ),
                L(
                  [
                    [s * 1.5 - 10, -106 + dn_],
                    [-30 + s, -88 + dn_],
                    [-26 - s * 0.4, -62 + dn_],
                  ],
                  14,
                ));
              dot(g, s * 1.8, -134 + dn_, 18 + o, col);
              shape(g, `M${s * 1.8 - 19 - o} ${-139 + dn_}h${38 + o * 2}l14 5v4h-${52 + o * 2}Z`, col);
            }));
        });
      }
    },
    visor(g) {
      let c = "#27e6ff",
        m = u * 5,
        L = u * 9,
        fr = Math.floor((T.re * 24) % 24);
      [
        [m * 1.4, m * 1.7, 1, 1],
        [W - m * 1.4, m * 1.7, -1, 1],
        [m * 1.4, H - m * 1.7, 1, -1],
        [W - m * 1.4, H - m * 1.7, -1, -1],
      ].forEach(([x, y, a, b]) =>
        trace(
          g,
          [
            [x + a * L, y],
            [x, y],
            [x, y + b * L],
          ],
          c,
          u * 0.45,
        ),
      );
      Math.floor(sm * 1.6) % 2 && dot(g, m * 2.4, m * 2.9, u, "#ff3b4d");
      mono(g, "REC  00:" + mm(T.re) + ":" + String(fr).padStart(2, "0"), m * 2.9, m * 2.9, u * 2.2, "#dffaff");
      mono(g, "CAM 04 / GRUNK", W - m * 2.2, m * 2.9, u * 2.2, "#dffaff", "right");
      // heart monitor ticking at the song's own tempo
      let pts = [],
        x0 = m * 2.2,
        w = W * 0.15,
        y = H - m * 2.9;
      for (let i = 0; i <= 60; i++) {
        let p = (((T.re - (1 - i / 60) * 1.6) * T.bpm) / 60) % 1;
        p < 0 && (p += 1);
        pts.push([
          x0 + (i / 60) * w,
          y -
            (p < 0.08
              ? -p * 12
              : p < 0.16
                ? 5.4 - Math.abs(p - 0.12) * 60
                : p < 0.24
                  ? -(0.24 - p) * 16
                  : p > 0.42 && p < 0.56
                    ? Math.sin(((p - 0.42) / 0.14) * Math.PI)
                    : 0) *
              u,
        ]);
      }
      (trace(g, pts, "rgba(39,230,255,.3)", u * 0.9),
        trace(g, pts, c, u * 0.3),
        mono(g, Math.round(T.bpm) + " BPM", x0 + w + u * 1.6, y, u * 2.1, "#dffaff"));
      // brackets hunt the word being rapped
      let el = nowEl(),
        b = el ? rect(el) : null;
      if (b) {
        let q = (G.lk = G.lk || { ...b });
        ["x", "y", "w", "h"].forEach((k) => (q[k] += (b[k] - q[k]) * (1 - Math.exp(-T.dt * 16))));
        let p = u * 1.6 + T.beat * u * 0.8,
          l = q.x - q.w / 2 - p,
          R = q.x + q.w / 2 + p,
          tp = q.y - q.h / 2 - p,
          B = q.y + q.h / 2 + p,
          z = u * 3;
        [
          [l, tp, 1, 1],
          [R, tp, -1, 1],
          [l, B, 1, -1],
          [R, B, -1, -1],
        ].forEach(([x, yy, a, d]) =>
          trace(
            g,
            [
              [x + a * z, yy],
              [x, yy],
              [x, yy + d * z],
            ],
            "#ff3b4d",
            u * 0.5,
          ),
        );
        mono(g, "LOCK " + (90 + (words % 10)) + "%", R + u, tp + u, u * 1.8, "#ff8a96");
      }
    },
    storm(g) {
      // rumble characters creeping in from the sides
      for (let i = 0; i < 3; i++) {
        let sd = 0,
          j = i,
          s = Math.floor(sm * 12) + i * 9;
        txt(
          g,
          "\u30b4",
          (sd ? W * 0.945 - j * u * 3.4 : W * 0.05 + j * u * 3.4) + (r(s) - 0.5) * u * 0.7,
          H * ((sd ? 0.44 : 0.3) + j * 0.15) + (r(s + 5) - 0.5) * u * 0.7,
          u * (11 - j * 1.8),
          { font: JFONT, italic: !1, fill: "#0a0d18", line: "#7f9fdc", lw: 0.035, rot: sd ? 0.1 : -0.1, al: 0.8 },
        );
      }
      // the forecast
      let k = eOut(seg(sm - (G.secAt || 0), 1.4, 2.1));
      if (k > 0) {
        g.save();
        (g.translate(W * 0.045 - (1 - k) * u * 60, H * 0.71),
          (g.fillStyle = "rgba(10,16,32,.78)"),
          g.beginPath(),
          g.roundRect(0, 0, u * 40, u * 13.5, u * 2),
          g.fill());
        (soft(g, u * 7, u * 6, u * 6, "120,150,210", 0.3),
          dot(g, u * 5.4, u * 6, u * 2, "#c9d8f6"),
          dot(g, u * 8, u * 5, u * 2.7, "#c9d8f6"),
          dot(g, u * 10.4, u * 6.4, u * 1.8, "#c9d8f6"),
          box(g, u * 5, u * 6, u * 5.8, u * 2.1, u, "#c9d8f6"));
        [5.4, 7.8, 10.2].forEach((x, i) =>
          trace(
            g,
            [
              [x * u, u * (9 + ((sm * 2 + i * 0.3) % 1) * 1.6)],
              [x * u - u * 0.3, u * (10 + ((sm * 2 + i * 0.3) % 1) * 1.6)],
            ],
            "#6fa4ff",
            u * 0.4,
          ),
        );
        ((g.font = `800 ${u * 4}px -apple-system, system-ui, sans-serif`),
          (g.textAlign = "left"),
          (g.textBaseline = "middle"),
          (g.fillStyle = "#fff"),
          g.fillText("GRUNK", u * 14.4, u * 4.7),
          (g.font = `500 ${u * 2.1}px -apple-system, system-ui, sans-serif`),
          (g.fillStyle = "#b9c9ea"),
          g.fillText("100% chance of pain", u * 14.4, u * 9));
        g.restore();
      }
      // a sad face somebody drew on the wet glass
      let f = seg(sm - (G.secAt || 0), 4, 6.4);
      if (f > 0) {
        ((g.globalAlpha = 0.34), (g.lineCap = "round"), (g.strokeStyle = "#dbe8ff"), (g.lineWidth = u * 0.9));
        let x = W * 0.89,
          y = H * 0.27,
          R = u * 7;
        (g.beginPath(), g.arc(x, y, R, -1.2, -1.2 + TAU * Math.min(1, f * 1.8)), g.stroke());
        f > 0.55 &&
          (trace(
            g,
            [
              [x - R * 0.36, y - R * 0.32],
              [x - R * 0.36, y - R * 0.08],
            ],
            "#dbe8ff",
            u * 0.9,
          ),
          trace(
            g,
            [
              [x + R * 0.36, y - R * 0.32],
              [x + R * 0.36, y - R * 0.08],
            ],
            "#dbe8ff",
            u * 0.9,
          ));
        f > 0.75 &&
          (g.beginPath(), g.arc(x, y + R * 0.72, R * 0.45, Math.PI * 1.18, Math.PI * (1.18 + 0.64 * seg(f, 0.75, 1))), g.stroke());
        f === 1 &&
          trace(
            g,
            [
              [x + R * 0.36, y + R * 0.1],
              [x + R * 0.38, y + R * 0.1 + Math.min(R * 2.2, (sm - G.secAt - 6.4) * u * 0.9)],
            ],
            "#dbe8ff",
            u * 0.5,
          );
        for (let i = 0; i < 26; i++) {
          let q = (sm * 0.05 * (0.5 + r(i)) + r(i + 7)) % 1;
          dot(g, r(i + 700) * W, q * H, u * (0.25 + r(i + 3) * 0.55), "#dbe8ff");
        }
        g.globalAlpha = 1;
      }
    },
    duel() {},
    ash(g) {
      let k = sm - (G.secAt || 0);
      k > 1.2 &&
        txt(g, "YOU GOT GRUNKED", W / 2, H * 0.84, u * 6, {
          fill: "rgba(255,190,130,.85)",
          line: null,
          al: seg(k, 0.8, 1.6) * (1 - seg(k, 5.5, 6.5)),
        });
    },
  };

  // ----- anime eyes for the name cards
  const eyes = (g, x, y, s, kind, c) => {
    [-1, 1].forEach((q) =>
      at(g, x + q * 34 * s, y, 0, [q * s, s], () => {
        let sclera = kind === "void" ? "#08040c" : "#fff";
        (g.save(),
          g.beginPath(),
          g.moveTo(-22, 2),
          g.quadraticCurveTo(-4, -15, 24, -9),
          g.quadraticCurveTo(20, 9, 0, 11),
          g.quadraticCurveTo(-14, 11, -22, 2),
          g.closePath(),
          (g.fillStyle = sclera),
          g.fill(),
          g.clip());
        let iris =
          {
            flame: "#ff5a14",
            rings: "#a98ad8",
            void: "#0c0612",
            cross: "#27e6ff",
            star: "#ff2f4e",
            tear: "#5b8cff",
            sith: "#ffb21a",
          }[kind] || c;
        (dot(g, 1, -1, 11, "#0a0508"), dot(g, 1, -1, 9.8, iris));
        if (kind === "rings") [8, 5.6, 3.2].forEach((R) => hoop(g, 1, -1, R, "#38264f", 1));
        if (kind === "void") (hoop(g, 1, -1, 7.4, "#fff", 1.7), dot(g, 1, -1, 2, "#fff"));
        if (kind === "star")
          at(g, 1, -1, 0.4 + sm * 1.4, 1, () => shape(g, "M0 -9Q1.6 -1.6 9 0Q1.6 1.6 0 9Q-1.6 1.6 -9 0Q-1.6 -1.6 0 -9Z", "#0a0508"));
        if (kind === "cross")
          (trace(
            g,
            [
              [1, -11],
              [1, 9],
            ],
            "#02222c",
            1.3,
          ),
            trace(
              g,
              [
                [-9, -1],
                [11, -1],
              ],
              "#02222c",
              1.3,
            ),
            hoop(g, 1, -1, 5, "#02222c", 1.3));
        if (kind === "sith") (hoop(g, 1, -1, 9.4, "#e0221a", 2.4), shape(g, "M1 -8Q3.4 -1 1 6Q-1.4 -1 1 -8Z", "#0a0508"));
        if (kind === "flame")
          at(g, 1, 0, 0, 0.42, () =>
            shape(g, "M0 12C-9 10 -10 0 -5 -6C-4 -2 -1 -4 -1 -8C-1 -13 2 -17 5 -20C4 -13 11 -9 11 0C11 8 6 12 0 12Z", "#fff0b0"),
          );
        if (kind === "tear") (dot(g, 1, -1, 4.6, "#0f1c40"), shape(g, "M-24 12C-8 4 12 4 24 9V20H-24Z", "rgba(190,220,255,.85)"));
        (dot(g, -3, -6, 2.5, "#fff"), dot(g, 5, 4, 1.2, "rgba(255,255,255,.8)"), g.restore());
        shape(g, "M-25 4Q-6 -19 27 -12L30 -17L26 -8Q-4 -13 -20 4Z", "#0a0508");
        kind === "tear"
          ? shape(g, "M-20 -17Q0 -27 24 -17L23 -13Q0 -21 -18 -13Z", "#0a0508")
          : shape(g, "M-26 -8L22 -25L25 -20L-22 -3Z", "#0a0508");
      }),
    );
  };
  const drawCut = (g) => {
    let q = sm - cut.t0,
      D = 1.75;
    if (q > D) return (cut = null);
    let a = eOut(seg(q, 0, 0.2)),
      z = eIn(seg(q, 1.45, D)),
      game = X.inGame(), // its score sits in the lower corners
      h = u * (game ? 27 : cut.busy ? 29 : 34) * (1 - z * 0.96),
      y = H * (game ? 0.45 : cut.busy ? 0.82 : 0.5),
      sl = u * 9;
    g.save();
    g.beginPath();
    let L = -W * 0.05,
      R = L + W * 1.1 * a;
    (g.moveTo(L, y - h / 2 + sl), g.lineTo(R, y - h / 2 - sl), g.lineTo(R, y + h / 2 - sl), g.lineTo(L, y + h / 2 + sl), g.closePath());
    ((g.strokeStyle = "#fff"), (g.lineWidth = u * 1.4), g.stroke(), g.clip());
    ((g.fillStyle = cut.a), g.fillRect(0, 0, W, H));
    for (let i = 0; i < 34; i++) {
      let k = (t * (1.8 + r(i) * 2.4) + r(i + 7)) % 1.3;
      box(
        g,
        W * (1.15 - k * 1.2),
        y + (r(i + 20) - 0.5) * u * 46,
        u * (20 + r(i + 3) * 46),
        u * (0.3 + r(i + 5) * 1.3),
        0,
        i % 3 ? "rgba(0,0,0,.4)" : "rgba(255,255,255,.7)",
      );
    }
    g.drawImage(
      cached("cutTone", (c) => dots(c, "#0a0508", u * 1.9, (x) => Math.max(0, 0.75 - x / (W * 0.62)), 0.9)),
      0,
      0,
    );
    let sh = (r(Math.floor(sm * 14)) - 0.5) * u * 0.6;
    cut.eye && eyes(g, W * 0.21 + (1 - a) * W * 0.2 + sh + q * u * 1.5, y + u * 1.6, u * 0.42, cut.eye, cut.a);
    let nx = W * 0.95 + (1 - a) * W * 0.4 - q * u * 2,
      px = u * 15;
    g.font = `italic 900 ${px}px ${GFONT}`;
    px = Math.min(px, (px * W * 0.5) / g.measureText(cut.who).width);
    (txt(g, cut.who, nx + u * 0.8, y - u * 3.6, px, { align: "right", fill: "#0a0508", line: null, rot: -0.04 }),
      txt(g, cut.who, nx, y - u * 4.4, px, { align: "right", rot: -0.04, lw: 0.05 }));
    txt(g, cut.tag, nx - u, y + u * 6.6, u * 4.6, { align: "right", fill: cut.b, rot: -0.04, lw: 0.1 });
    g.restore();
  };

  // ----- the logo
  const drawSlam = (g) => {
    let q = sm - slam.t0,
      D = slam.d;
    if (q > D) return ((slam = null), root.classList.remove("gslam"));
    let k = Math.min(1, q / 0.16),
      z = 3.4 - 2.4 * eIn(k),
      out = seg(q, D - 0.35, D),
      px = Math.min(H * 0.56, W * 0.33),
      sh = q > 0.16 ? Math.exp(-(q - 0.16) * 6) : 0,
      jx = (r(Math.floor(sm * 40)) - 0.5) * u * 9 * sh,
      jy = (r(Math.floor(sm * 40) + 5) - 0.5) * u * 9 * sh;
    ((g.globalAlpha = 0.55 * (1 - out)), (g.fillStyle = "#0a0202"), g.fillRect(0, 0, W, H), (g.globalAlpha = 1));
    q > 0.16 && rays(g, W / 2, H / 2, 110, H * 0.5, "#ff5a14", 0.85 * (1 - out), 0, Math.floor(t * 10) * 17);
    q > 0.16 && burst(g, W / 2 + jx, H / 2 + jy, px * 1.05, 17, 0.72, "#0a0508", "#ffd23a", u * 1.6, 40 + Math.floor(t * 5));
    g.save();
    (g.translate(W / 2 + jx, H / 2 + jy),
      g.rotate(-0.07),
      g.scale(z * (1 + out * 0.5), z * (1 + out * 0.5)),
      (g.globalAlpha = Math.min(1, k * 2) * (1 - out)));
    ((g.font = `italic 900 ${px}px ${GFONT}`), (g.textAlign = "center"), (g.textBaseline = "middle"), (g.lineJoin = "round"));
    let word = "GRUNK",
      w = g.measureText(word).width,
      sc = Math.min(1.12, (W * 0.84) / w);
    g.scale(sc, 1);
    q > 0.16 && cel(g, -w * 0.52, w * 0.52, px * 0.4, px * 1.75 * (0.85 + T.beat * 0.15), 21, GP.fire, 13, 1);
    for (let i = 11; i > 0; i--)
      ((g.fillStyle = i > 9 ? "#0a0508" : i % 2 ? "#6a1604" : "#8f2106"), g.fillText(word, i * u * 0.32, i * u * 0.42));
    ((g.strokeStyle = "#0a0508"), (g.lineWidth = px * 0.075), g.strokeText(word, 0, 0));
    let f = g.createLinearGradient(0, -px * 0.45, 0, px * 0.45);
    (f.addColorStop(0, "#fff6cf"),
      f.addColorStop(0.42, "#ffc02e"),
      f.addColorStop(0.56, "#ff6a14"),
      f.addColorStop(1, "#c4160a"),
      (g.fillStyle = f),
      g.fillText(word, 0, 0));
    ((g.globalCompositeOperation = "source-atop"), (g.globalCompositeOperation = "source-over"));
    // cracks through the letters
    for (let c = 0; c < 5; c++) {
      let x = (-0.4 + c * 0.2) * w,
        y = -px * 0.3,
        p = [[x, y]];
      for (let i = 0; i < 6; i++) ((x += (r(c * 9 + i) - 0.5) * u * 8), (y += px * 0.1), p.push([x, y]));
      trace(g, p, "rgba(60,8,0,.75)", u * 0.45);
    }
    g.restore();
    slam.pre && txt(g, slam.pre, W * 0.2 + jx, H * 0.17 + jy, u * 12, { rot: -0.12, al: (1 - out) * k });
    if (q > 0.2)
      (txt(g, "\u30c9\u30f3!!", W * 0.86 + jx, H * 0.2 + jy, u * 15 * eBack(seg(q, 0.2, 0.36)), {
        font: JFONT,
        italic: !1,
        rot: 0.14,
        fill: "#fff",
        al: 1 - out,
      }),
        txt(g, "\u30b4\u30b4\u30b4", W * 0.13 - jx, H * 0.83 - jy, u * 10, {
          font: JFONT,
          italic: !1,
          rot: -0.1,
          fill: "#ffd23a",
          al: 1 - out,
        }));
  };

  // ----- what the words do
  const Fx = {
    burn(el, b) {
      ((burns = sm - (G.burnAt || -9) < 2.6 ? burns + 1 : 1),
        (G.burnAt = sm),
        (heat = Math.min(1, heat + 0.075)),
        S.stats && (S.stats.burns = (S.stats.burns || 0) + 1));
      el.classList.add("gburn");
      setTimeout(() => el.classList.remove("gburn"), 2200);
      let pal = G.sec === 3 || G.sec === 6 ? GP.void : GP.fire;
      add(
        1.7,
        (g, k, q, it) => (
          (b = el.isConnected ? rect(el) : b),
          (g.globalAlpha = 1 - seg(k, 0.75, 1)),
          cel(
            g,
            b.l - u,
            b.l + b.w + u,
            b.t + b.h * 0.86,
            b.h * (1.35 + 0.55 * Math.sin(Math.min(1, q * 3) * Math.PI * 0.5)) * (burns % 4 === 0 ? 1.45 : 1.1),
            it.s,
            pal,
            Math.max(4, Math.round(b.w / (u * 5))),
            1,
          ),
          (g.globalAlpha = 1)
        ),
        0,
        el,
      );
      add(1.4, (g, k, q, it) => {
        for (let i = 0; i < 9; i++) {
          let p = (q * (0.8 + r(it.s + i) * 0.6) + r(it.s + i + 20)) % 1;
          lick(g, b.l + r(it.s + i + 40) * b.w, b.t + b.h * (0.6 - p * 1.6), u * 0.13 * (1 - p) * (1 - k), pal, (r(it.s + i) - 0.5) * 0.8);
        }
      });
      // every fourth burn flares
      burns % 4 === 0 &&
        (sfx("burn", b, "#ffb11c"),
        (kick = Math.max(kick, 0.09)),
        add(0.5, (g, k) => ((g.globalAlpha = (1 - k) * 0.5), (g.fillStyle = "#ff6a14"), g.fillRect(0, 0, W, H), (g.globalAlpha = 1)), 0));
      kick = Math.max(kick, 0.045);
    },
    grunk(el) {
      if (slam || sm - (G.slamAt || -99) < 7) return ((kick = 0.12), sfx("luffy", rect(el), "#ffd23a"));
      G.slam();
    },
    nuke(el, b) {
      if (sm - (G.nukeAt || -99) < 12) return;
      G.nukeAt = sm;
      add(3.2, (g, k, q) => {
        let on = eOut(seg(q, 0, 0.2)) * (1 - seg(q, 2.9, 3.2)),
          n = Math.max(0, 3 - q / 0.55);
        ((g.globalAlpha = on),
          (g.fillStyle = "rgba(10,6,2,.78)"),
          g.fillRect(W / 2 - u * 46 * on, H * 0.13, u * 92 * on, u * 13),
          (g.fillStyle = "#ffd23a"),
          g.fillRect(W / 2 - u * 46 * on, H * 0.13, u * 92 * on, u * 0.5),
          g.fillRect(W / 2 - u * 46 * on, H * 0.13 + u * 12.5, u * 92 * on, u * 0.5));
        at(
          g,
          W / 2 - u * 36,
          H * 0.13 + u * 6.5,
          sm * 1.5,
          u * 0.42,
          () => (
            dot(g, 0, 0, 11, "#ffd23a"),
            [0, 1, 2].forEach(
              (i) => (
                g.beginPath(),
                g.moveTo(0, 0),
                g.arc(0, 0, 9.4, (i / 3) * TAU - 0.52, (i / 3) * TAU + 0.52),
                g.closePath(),
                (g.fillStyle = "#15100a"),
                g.fill()
              ),
            ),
            dot(g, 0, 0, 2.7, "#ffd23a"),
            dot(g, 0, 0, 1.6, "#15100a")
          ),
        );
        (txt(g, "TACTICAL NUKE", W / 2 + u * 2, H * 0.13 + u * 4.7, u * 5.6, { fill: "#ffd23a", line: null }),
          mono(
            g,
            n > 0 ? "DETONATION IN 00:0" + n.toFixed(2).replace(".", ":") : "IT WAS FUN WHILE IT LASTED",
            W / 2 + u * 2,
            H * 0.13 + u * 9.7,
            u * 2.3,
            "#fff",
            "center",
          ),
          (g.globalAlpha = 1));
      });
      setTimeout(() => G.on && S.stage.play("nuke", innerWidth / 2, innerHeight / 2, !0), 1650);
      setTimeout(() => G.on && (impact(1), (heat = Math.max(heat, 0.35)), S.react && S.react("blast", G.sec ? 3200 : 500)), 1700);
    },
    bang(el, b) {
      kick = Math.max(kick, 0.07);
      let s = r(words) > 0.5 ? 1 : -1,
        x = b.x + (s * b.w) / 2 + s * u * 3,
        y = b.y - b.h * 0.1;
      add(
        0.34,
        (g, k, q, it) => (
          burst(g, x, y, u * 17 * (1 - k * 0.4), 9, 0.36, "#ffd23a", "#0a0508", u * 1.3, it.s + Math.floor(q * 14), it.s),
          burst(g, x, y, u * 10 * (1 - k * 0.5), 8, 0.4, "#fff", null, 0, it.s + 30 + Math.floor(q * 14), it.s)
        ),
      );
      add(1.7, (g, k, q, it) => {
        g.globalAlpha = 1 - seg(k, 0.6, 1);
        for (let i = 0; i < 2; i++) {
          let hx = W * (0.12 + r(it.s + i) * 0.76),
            hy = H * (0.18 + r(it.s + i + 5) * 0.6);
          for (let c = 0; c < 9; c++) {
            let a = (c / 9) * TAU + r(it.s + c + i) * 0.5,
              d = u * (3 + r(it.s + c + 20 + i) * 6);
            trace(
              g,
              [
                [hx, hy],
                [hx + Math.cos(a) * d * 0.5, hy + Math.sin(a + 0.16) * d * 0.5],
                [hx + Math.cos(a) * d, hy + Math.sin(a) * d],
              ],
              "rgba(255,255,255,.75)",
              u * 0.18,
            );
          }
          (dot(g, hx, hy, u * 1.7, "#cfd3dd"), dot(g, hx, hy, u * 1.2, "#0a0508"));
        }
        g.globalAlpha = 1;
      });
      for (let i = 0; i < 3; i++)
        shells.push({
          x: x,
          y: y,
          vx: -s * W * (0.05 + Math.random() * 0.12),
          vy: -H * (0.5 + Math.random() * 0.4),
          r: Math.random() * 6,
          vr: 14,
          n: 0,
          life: 2.4,
        });
      r(words + 5) > 0.4 && sfx("bang", b, "#ffd23a");
    },
    beam(el, b) {
      if (sm - (G.beamAt || -9) < 3) return ((kick = 0.08), sfx("beam", b, "#7cc8ff"));
      G.beamAt = sm;
      let pal = [GP.cold, GP.void, GP.fire][words % 3];
      add(
        2,
        (g, k, q, it) => {
          let cy = b.y,
            c = seg(q, 0, 0.6),
            f = seg(q, 0.6, 0.74),
            e = seg(q, 1.6, 2);
          // gather
          if (q < 0.7)
            for (let i = 0; i < 26; i++) {
              let p = (c * 1.6 + r(it.s + i)) % 1,
                a = r(it.s + i + 40) * TAU,
                d = u * 34 * (1 - p);
              trace(
                g,
                [
                  [W * 0.1 + Math.cos(a) * d, cy + Math.sin(a) * d],
                  [W * 0.1 + Math.cos(a) * d * 1.2, cy + Math.sin(a) * d * 1.2],
                ],
                pal[2],
                u * 0.5 * p,
              );
            }
          let R = u * (3 + c * 7) * (1 - e);
          if (f) {
            let h = u * 17 * (f + Math.sin(sm * 60) * 0.05) * (1 - e);
            [
              [1.5, pal[1], 0.5],
              [1, pal[2], 1],
              [0.62, "#fff", 1],
            ].forEach(([m, col, al]) => {
              ((g.globalAlpha = al), g.beginPath(), g.moveTo(W * 0.1, cy - h * 0.3 * m));
              for (let i = 0; i <= 20; i++)
                g.lineTo(W * 0.1 + (W * i) / 20, cy - (h / 2) * m * (0.85 + 0.22 * n1(i * 1.3 - t * 22 + m * 9)));
              for (let i = 20; i >= 0; i--)
                g.lineTo(W * 0.1 + (W * i) / 20, cy + (h / 2) * m * (0.85 + 0.22 * n1(i * 1.3 - t * 22 + m * 9 + 50)));
              (g.closePath(), (g.fillStyle = col), g.fill());
            });
            g.globalAlpha = 1;
            for (let i = 0; i < 4; i++) {
              let p = (sm * 2.4 + i / 4) % 1;
              ((g.globalAlpha = (1 - p) * (1 - e)),
                g.beginPath(),
                g.ellipse(W * (0.14 + p * 0.8), cy, u * 3, Math.max(0, h * (0.7 + p * 0.5)), 0, 0, TAU),
                (g.strokeStyle = pal[2]),
                (g.lineWidth = u * 0.6),
                g.stroke(),
                (g.globalAlpha = 1));
            }
          }
          (dot(g, W * 0.1, cy, R * 1.5, pal[1]), dot(g, W * 0.1, cy, R * 1.2, pal[2]), dot(g, W * 0.1, cy, R * 0.9, "#fff"));
        },
        0,
      );
      (sfx("beam", b, pal[2]), setTimeout(() => G.on && (kick = 0.16), 620));
    },
    luffy(el, b) {
      if (sm - (G.punchAt || -9) < 2.2) return;
      G.punchAt = sm;
      let y = H * (b.y > H * 0.5 ? 0.3 : 0.72);
      add(1.05, (g, k, q) => {
        // a rubber arm crosses the whole screen and snaps back
        let e = q < 0.3 ? eIn(q / 0.3) : q < 0.52 ? 1 + Math.sin((q - 0.3) * 50) * 0.01 : 1 - eIn((q - 0.52) / 0.5),
          x = -u * 20 + (W * 0.9 + u * 20) * e;
        ((g.lineCap = "butt"),
          trace(
            g,
            [
              [-u * 6, y + u * 3],
              [x * 0.5, y + Math.sin(sm * 30) * u * (1 - Math.abs(e)) * 3],
              [x, y],
            ],
            "#0a0508",
            u * 7.4,
          ),
          trace(
            g,
            [
              [-u * 6, y + u * 3],
              [x * 0.5, y + Math.sin(sm * 30) * u * (1 - Math.abs(e)) * 3],
              [x, y],
            ],
            "#ffd2a4",
            u * 5.6,
          ));
        at(g, x, y, 0, u * 0.42, () => {
          (shape(g, "M-16 -17C-6 -24 18 -24 24 -14C30 -4 30 12 22 18C12 24 -8 24 -16 17Z", "#ffd2a4", "#0a0508", 3),
            [-9, 0, 9].forEach((d) =>
              trace(
                g,
                [
                  [8, d],
                  [25, d + 0.5],
                ],
                "#0a0508",
                2.4,
              ),
            ),
            shape(g, "M-10 12C0 4 12 8 14 14C10 22 -4 22 -10 18Z", "#ffc08a", "#0a0508", 2.4),
            box(g, -34, -15, 16, 30, 2, "#e0302a"),
            trace(
              g,
              [
                [-34, -15],
                [-34, 15],
              ],
              "#0a0508",
              2.4,
            ),
            trace(
              g,
              [
                [-18, -15],
                [-18, 15],
              ],
              "#0a0508",
              2.4,
            ));
        });
        if (q > 0.27 && q < 0.5)
          (burst(g, x + u * 12, y, u * 17, 11, 0.45, "#fff", "#0a0508", u, Math.floor(q * 28)),
            rays(g, x + u * 12, y, 44, u * 24, "#fff", 0.8, 0, Math.floor(q * 28) * 5));
      });
      setTimeout(() => G.on && ((kick = 0.14), sfx("luffy", { x: W * 0.7, y: H * 0.45, w: u * 10, h: u * 10 }, "#ffd23a")), 290);
      // the hat drifts down afterwards
      add(
        3,
        (g, k, q) =>
          q > 0.5 &&
          at(g, W * (0.3 + k * 0.4) + Math.sin(q * 3) * u * 10, -u * 10 + k * H * 1.2, Math.sin(q * 3 + 1) * 0.5, u * 0.42, () => hat(g)),
      );
      bounty += 5e6;
    },
    bling(el, b) {
      el.classList.add("gbling");
      setTimeout(() => el.classList.remove("gbling"), 2600);
      bounty += 1e6;
      add(1.6, (g, k, q, it) => {
        for (let i = 0; i < 7; i++) {
          let p = seg(q, i * 0.13, i * 0.13 + 0.55),
            s = Math.sin(p * Math.PI) * u * (3.4 + r(it.s + i) * 4),
            x = b.l + r(it.s + i + 9) * b.w,
            y = b.t + r(it.s + i + 19) * b.h;
          s > 0.5 &&
            at(g, x, y, p * 0.6, s / 10, () => shape(g, "M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10Z", "#fff", "#ffcf3a", 0.8));
        }
      });
      if (sm - (G.chainAt || -9) < 6) return;
      G.chainAt = sm;
      add(3, (g, k, q) => {
        // a heavy chain swings in from the top with the logo hanging off it
        let d = eBack(seg(q, 0, 0.5)) * (1 - eIn(seg(q, 2.5, 3))),
          sw = Math.sin(q * 3.4) * 0.12 * Math.exp(-q * 0.5),
          n = 26,
          P = (i) => {
            let a = (i / (n - 1)) * 2 - 1;
            return [W / 2 + a * W * 0.27 + sw * u * 60 * (1 - a * a), -u * 14 + d * (u * 21 * (1 - a * a) + u * 8)];
          };
        for (let i = 0; i < n; i++) {
          let [x, y] = P(i),
            [x2, y2] = P(Math.min(n - 1, i + 1));
          at(
            g,
            x,
            y,
            Math.atan2(y2 - y, x2 - x),
            1,
            () => (
              g.beginPath(),
              g.ellipse(0, 0, u * 1.9, i % 2 ? u * 1.25 : u * 0.6, 0, 0, TAU),
              (g.strokeStyle = "#5a3200"),
              (g.lineWidth = u * 1.1),
              g.stroke(),
              (g.strokeStyle = (i + Math.floor(t * 10)) % 9 ? "#ffc02e" : "#fffbe0"),
              (g.lineWidth = u * 0.7),
              g.stroke()
            ),
          );
        }
        let [x, y] = P((n - 1) / 2);
        at(g, x, y + u * 5.5, sw * 1.5, 1, () => {
          (box(g, -u * 11.5, -u * 4.4, u * 23, u * 8.8, u * 1.4, "#5a3200"),
            box(g, -u * 10.8, -u * 3.7, u * 21.6, u * 7.4, u, "#ffc02e"),
            txt(g, "GRUNK", 0, u * 0.2, u * 6.4, { fill: "#fff8dc", line: "#8a4a00", lw: 0.07 }));
          for (let i = 0; i < 22; i++)
            dot(g, -u * 10.2 + (i % 11) * u * 2.04, i < 11 ? -u * 3 : u * 3, u * 0.42, (i + Math.floor(t * 12)) % 5 ? "#e8f6ff" : "#fff");
        });
      });
      sfx("bling", b, "#fff1a8");
    },
    boom(el, b) {
      (impact(0.7), sfx("boom", b, "#ffb11c"), (kick = 0.15));
      add(
        1.1,
        (g, k, q, it) => {
          let R = u * 46 * eOut(seg(q, 0, 0.35)),
            h = seg(q, 0.35, 1.05);
          [
            ["#0a0508", 1.06, 0],
            ["#ff4b0c", 1, 0.0],
            ["#ffb11c", 0.78, 0.25],
            ["#fff4bd", 0.52, 0.5],
          ].forEach(([c, m, hole], l) => {
            ((g.fillStyle = c), g.beginPath());
            for (let i = 0; i < 11; i++) {
              let a = (i / 11) * TAU + l,
                d = R * m * 0.55,
                s = R * m * (0.3 + r(it.s + i + l * 11) * 0.22) * (1 - h * (0.75 + hole * 0.5));
              s > 0 &&
                (g.moveTo(b.x + Math.cos(a) * d + s, b.y + Math.sin(a) * d),
                g.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, s, 0, TAU));
            }
            (h < 0.8 && (g.moveTo(b.x + R * m * 0.6, b.y), g.arc(b.x, b.y, R * m * 0.6 * (1 - h), 0, TAU)), g.fill());
          });
        },
        0,
      );
      add(0.7, (g, k, q, it) => rays(g, b.x, b.y, 70, u * (20 + k * 60), "#fff", 0.8 * (1 - k), 0, Math.floor(q * 14) * 9 + it.s));
    },
    blood(el, b) {
      (el.classList.add("gred"), setTimeout(() => el.classList.remove("gred"), 2200));
      add(
        2.2,
        (g, k, q, it) => {
          g.globalAlpha = 1 - seg(k, 0.7, 1);
          (splat(g, b.x, b.y, u * 21, "#a3060f", it.s, eOut(seg(q, 0, 0.12))),
            splat(g, b.x + u * 26, b.y - u * 12, u * 9, "#c40a14", it.s + 50, eOut(seg(q, 0.05, 0.2))));
          for (let i = 0; i < 5; i++) {
            let x = b.x + (r(it.s + i) - 0.5) * u * 34;
            trace(
              g,
              [
                [x, b.y + u * 6],
                [x, b.y + u * 6 + eOut(seg(q, 0.15, 2)) * u * (8 + r(it.s + i + 9) * 20)],
              ],
              "#a3060f",
              u * 1.1,
            );
          }
          g.globalAlpha = 1;
        },
        0,
      );
      sfx("blood", b, "#ff3b4d");
    },
    dance(el) {
      (X.move("shimmy", el, !0), (G.crowdUntil = sm + 5), (X.cheer = 1), sfx("dance", rect(el), "#c98aff"));
    },
    army(el, b) {
      if (sm - (G.armyAt || -9) < 5) return;
      G.armyAt = sm;
      sfx("army", b, "#d7e0b0");
      add(2.6, (g, k, q) => {
        let d = eBack(seg(q, 0, 0.45)) * (1 - eIn(seg(q, 2.1, 2.6)));
        [-1, 1].forEach((s, i) =>
          at(g, W / 2 + s * W * 0.43, -u * 4, Math.sin(q * 4 + i) * 0.16 * Math.exp(-q * 0.6), 1, () => {
            for (let c = 0; c < 15; c++)
              (dot(g, 0, c * u * 1.9 * d, u * 0.55, "#4a4f5a"), dot(g, -u * 0.14, c * u * 1.9 * d - u * 0.14, u * 0.34, "#e8ecf4"));
            at(g, 0, u * 28.5 * d + u * 7, 0.05 * s, 1, () => {
              (box(g, -u * 5.4, -u * 8.4, u * 10.8, u * 17.4, u * 5, "#3a3f4a"),
                box(g, -u * 4.9, -u * 7.9, u * 9.8, u * 16.4, u * 4.6, "#c3c9d6"),
                dot(g, 0, -u * 6, u * 0.9, "#3a3f4a"));
              (s < 0 ? ["GRUNK", "153 BPM", "BLOOD: HOT", "02 15 22"] : ["SOFTWILLY", "VOID", "LEX PAIN", "NO REFUNDS"]).forEach((l, j) =>
                mono(g, l, 0, -u * 2.6 + j * u * 2.7, u * 1.42, "#2a2e38", "center"),
              );
            });
          }),
        );
      });
    },
    storm(el, b) {
      ((G.bolt = sm), sfx("storm", b, "#a9c6ff"), (kick = 0.08));
      G.sec !== 5 && S.stage.play("storm", b.x, b.y, !0);
    },
    drink(el, b) {
      ((pour = Math.min(1, pour + 0.34)), sfx("drink", b, "#ffcf7a"));
      // the picture goes a little drunk
      root.animate(
        [
          { rotate: "0deg", scale: 1 },
          { rotate: "2.4deg", scale: 1.08, offset: 0.25 },
          { rotate: "-2deg", scale: 1.08, offset: 0.6 },
          { rotate: "0deg", scale: 1 },
        ],
        { duration: 2200, easing: "ease-in-out" },
      );
      (el.classList.add("gdouble"), setTimeout(() => el.classList.remove("gdouble"), 2200));
      if (sm - (G.pourAt || -9) < 5) return;
      G.pourAt = sm;
      add(2.6, (g, k, q) => {
        let d = eBack(seg(q, 0, 0.4)) * (1 - eIn(seg(q, 2.2, 2.6)));
        at(
          g,
          W * 0.9 + (1 - d) * u * 50,
          H * 0.24,
          -1.9 + 0.5 * (1 - d) + Math.sin(q * 5) * 0.03,
          u * 0.4,
          () => (
            shape(g, "M-13 40V-6C-13 -18 -5 -20 -5 -30V-46H5V-30C5 -20 13 -18 13 -6V40Z", "#7a3208", "#0a0508", 2.6),
            box(g, -6.4, -50, 12.8, 8, 1, "#ffc02e"),
            box(g, -13, 2, 26, 24, 0, "#fff1d4"),
            (g.fillStyle = "#7a1a12"),
            (g.textAlign = "center"),
            (g.textBaseline = "middle"),
            (g.font = `900 8.6px ${GFONT}`),
            g.fillText("GRUNK", 0, 14)
          ),
        );
        q > 0.45 &&
          q < 2.1 &&
          trace(
            g,
            [
              [W * 0.9 - u * 18, H * 0.3],
              [W * 0.9 - u * 21, H * 0.36],
              [W * 0.9 - u * 21.5, H * (G.sec === 6 ? 0.9 : 1)],
            ],
            "#e08a2a",
            u * (1 + 0.25 * Math.sin(sm * 24)),
          );
      });
    },
    ko(el, b) {
      if (sm - (G.koAt || -9) < 4) return ((kick = 0.08), sfx("ko", b, "#ff3b4d"));
      ((G.koAt = sm), impact(0.8));
      if (G.sec === 2) {
        G.stock = G.stock || [3, 3, 3];
        let i = dmg.indexOf(Math.max(...dmg));
        ((G.stock[i] = G.stock[i] > 1 ? G.stock[i] - 1 : 3), (dmg[i] = 0));
      }
      let y = b.y > H * 0.5 ? H * 0.24 : H * 0.76;
      add(1.5, (g, k, q, it) => {
        let z = 3 - 2 * eIn(Math.min(1, q / 0.13)),
          o = 1 - seg(q, 1.15, 1.5);
        q > 0.12 && splat(g, W / 2, y, u * 19, `rgba(10,5,8,${0.85 * o})`, it.s, eOut(seg(q, 0.12, 0.25)));
        (txt(g, "K.O.", W / 2, y, u * 25 * z, { rot: -0.09, fill: "#ff2f3f", line: "#fff", lw: 0.035, al: o }),
          q > 0.13 && txt(g, "K.O.", W / 2, y, u * 25, { rot: -0.09, fill: "rgba(0,0,0,0)", line: "#0a0508", lw: 0.012, al: o }));
      });
      (el.classList.add("gdead"), setTimeout(() => el.classList.remove("gdead"), 2400));
    },
    dash(el, b) {
      (sfx("dash", b, "#fff"), (kick = 0.06));
      add(0.75, (g, k, q, it) => {
        for (let i = 0; i < 40; i++) {
          let p = (q * (2.4 + r(it.s + i) * 2) + r(it.s + i + 7)) % 1.4;
          ((g.globalAlpha = (1 - k) * 0.8),
            box(
              g,
              W * (1.3 - p * 1.5),
              r(it.s + i + 20) * H,
              W * (0.1 + r(it.s + i + 3) * 0.35),
              u * (0.15 + r(it.s + i + 5) * 0.55),
              0,
              i % 4 ? "#fff" : GSEC[G.sec].a,
            ));
        }
        g.globalAlpha = 1;
      });
      (el.classList.add("gdash"), setTimeout(() => el.classList.remove("gdash"), 900));
    },
    slash(el, b) {
      (sfx("slash", b, "#fff"), (kick = 0.1));
      add(0.95, (g, k, q) =>
        [0, 1, 2].forEach((i) => {
          let p = seg(q, i * 0.08, i * 0.08 + 0.13),
            o = seg(q, 0.4 + i * 0.06, 0.9),
            d = (i - 1) * u * 17;
          if (!p) return;
          let a = [b.x - W * 0.42 + d, b.y - H * 0.42, b.x + W * 0.3 + d, b.y + H * 0.42];
          (swipe(g, ...(i === 1 ? [a[2], a[1], a[0], a[3]] : a), u * 5 * (1 - o), "#0a0508", 0, p),
            swipe(g, ...(i === 1 ? [a[2], a[1], a[0], a[3]] : a), u * 3.2 * (1 - o), "#fff", 0, p));
        }),
      );
      (el.classList.add("gcut"), setTimeout(() => el.classList.remove("gcut"), 1300));
    },
    saber(el, b) {
      sfx("saber", b, "#ffb870");
      let c = words % 2 ? "255,138,31" : "177,75,255";
      add(
        0.9,
        (g, k, q) => {
          g.globalCompositeOperation = "lighter";
          for (let i = 0; i < 14; i++) {
            let a = -2.4 + (eOut(seg(q, 0, 0.45)) - i * 0.035) * 3.1;
            ((g.globalAlpha = (1 - k) * (1 - i / 14) * (i ? 0.22 : 1)),
              trace(
                g,
                [
                  [b.x, b.y + u * 26],
                  [b.x + Math.cos(a) * u * 62, b.y + u * 26 + Math.sin(a) * u * 62],
                ],
                `rgb(${c})`,
                u * 3.4,
              ),
              i ||
                trace(
                  g,
                  [
                    [b.x, b.y + u * 26],
                    [b.x + Math.cos(a) * u * 62, b.y + u * 26 + Math.sin(a) * u * 62],
                  ],
                  "#fff",
                  u * 1.3,
                ));
          }
          ((g.globalAlpha = 1), (g.globalCompositeOperation = "source-over"));
        },
        0,
      );
    },
    pain(el, b) {
      (sfx("pain", b, "#ff3b4d"), (kick = 0.09));
      add(
        1.3,
        (g, k, q) => {
          for (let i = 0; i < 6; i++) {
            let p = (q * 0.9 + i / 6) % 1;
            hoop(g, b.x, b.y, u * 62 * p, `rgba(169,138,216,${(1 - p) * 0.8 * (1 - k)})`, u * 1.1);
          }
        },
        0,
      );
    },
    void(el, b) {
      (sfx("void", b, "#c98aff"), S.stage.play("hole", b.x, b.y, !0));
    },
    santa(el) {
      add(2.4, (g, k, q) => {
        let b = rect(el),
          y = b.t + b.h * 0.1 - (1 - eBack(seg(q, 0, 0.4))) * H * 0.4;
        at(
          g,
          b.l + b.w * 0.14,
          y,
          -0.24,
          b.h / 62,
          () => (
            (g.globalAlpha = 1 - seg(q, 2, 2.4)),
            shape(g, "M-20 0C-16 -26 2 -38 30 -30C22 -22 18 -12 20 0Z", "#e0202c", "#0a0508", 2),
            box(g, -25, -5, 50, 11, 5.5, "#fff"),
            dot(g, 31, -27, 6.4, "#fff")
          ),
        );
      });
    },
    game(el, b) {
      sfx("game", b, "#8ff0a4");
      add(1.1, (g, k, q) => {
        // a square coin pops out of the word
        let s = u * 0.9,
          y = b.t - u * 4 - Math.sin(Math.min(1, q * 1.7) * Math.PI) * u * 20,
          f = Math.max(0.15, Math.abs(Math.cos(q * 11)));
        q < 0.6 &&
          ["..####..", ".#oooo#.", "#oo##oo#", "#oo##oo#", "#oo##oo#", "#oo##oo#", ".#oooo#.", "..####.."].forEach((row, j) =>
            [...row].forEach(
              (c, i) =>
                c !== "." &&
                ((g.fillStyle = c === "#" ? "#b86a00" : "#ffd23a"), g.fillRect(b.x + (i - 4) * s * f, y + (j - 4) * s, s * f + 1, s + 1)),
            ),
          );
        q > 0.45 && mono(g, "+153", b.x, b.t - u * (6 + (q - 0.45) * 12), u * 4.4, `rgba(255,255,255,${1 - seg(q, 0.8, 1.1)})`, "center");
      });
    },
    // ---- one-off details for single lines of this song
    rick(el, b) {
      sfx("rick", b, "#b6ff5a");
      add(
        2.6,
        (g, k, q, it) => {
          // a green swirling portal opens behind the word
          let R = u * 27 * eBack(seg(q, 0, 0.35)) * (1 - eIn(seg(q, 2.2, 2.6)));
          if (R < 1) return;
          g.translate(b.x, b.y);
          g.scale(1.25, 0.86);
          [
            ["#0d3b12", 1.1],
            ["#2fd34a", 1],
            ["#8dff5e", 0.8],
            ["#e9ffc4", 0.42],
          ].forEach(([c, m], l) => {
            ((g.fillStyle = c), g.beginPath());
            for (let i = 0; i <= 40; i++) {
              let a = (i / 40) * TAU,
                d = R * m * (0.9 + 0.16 * n1(i * 0.9 + it.s + l * 9 + t * 3));
              g[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d);
            }
            g.fill();
          });
          for (let s = 0; s < 4; s++) {
            let p = [];
            for (let i = 0; i <= 26; i++) {
              let a = (s / 4) * TAU + i * 0.17 + q * 5;
              p.push([Math.cos(a) * R * (1 - i / 28), Math.sin(a) * R * (1 - i / 28)]);
            }
            trace(g, p, s % 2 ? "#1fae3a" : "#d9ffb0", u * 0.9);
          }
        },
        0,
      );
      add(2.2, (g, k, q, it) => {
        for (let i = 0; i < 10; i++) {
          let a = r(it.s + i) * TAU,
            d = u * (30 + q * 16 * r(it.s + i + 9));
          dot(g, b.x + Math.cos(a) * d * 1.2, b.y + Math.sin(a) * d * 0.8, u * (0.4 + r(it.s + i + 3)) * (1 - k), "#6dff5a");
        }
      });
    },
    crossed(el) {
      add(2.2, (g, k, q) => {
        // the word goes cross-eyed
        let b = rect(el),
          R = Math.min(b.h * 0.3, b.w * 0.12) * eBack(seg(q, 0, 0.25)) * (1 - seg(q, 2, 2.2)),
          c = eOut(seg(q, 0.4, 0.8));
        [-1, 1].forEach((s) => {
          let x = b.x + s * R * 1.12,
            y = b.t - R * 0.15;
          (dot(g, x, y, R * 1.1, "#0a0508"),
            dot(g, x, y, R, "#fff"),
            dot(
              g,
              x - s * R * 0.5 * c + Math.sin(q * 30) * R * 0.12 * (1 - c),
              y + R * 0.22 * c + Math.cos(q * 26) * R * 0.2 * (1 - c),
              R * 0.42,
              "#0a0508",
            ));
        });
      });
    },
    bowtie(el) {
      add(2.4, (g, k, q) => {
        let b = rect(el),
          y = b.t + b.h * 1.02 + (1 - eBack(seg(q, 0, 0.3))) * u * 40,
          f = 1 + 0.12 * Math.sin(q * 22) * Math.exp(-q * 3);
        at(g, b.x, y, Math.sin(q * 4) * 0.05, u * 0.34, () => {
          ((g.globalAlpha = 1 - seg(q, 2.1, 2.4)), g.scale(f, 1 / f));
          (shape(g, "M-6 0C-20 -20 -38 -20 -42 -14V14C-38 20 -20 20 -6 0Z", "#d4142a", "#0a0508", 3),
            shape(g, "M6 0C20 -20 38 -20 42 -14V14C38 20 20 20 6 0Z", "#d4142a", "#0a0508", 3),
            box(g, -8, -9, 16, 18, 4, "#ff4a5a"),
            shape(g, "M-34 -9L-14 -2M-34 9L-14 2M34 -9L14 -2M34 9L14 2", null, "#7a0614", 2.4));
        });
      });
    },
    showtime(el, b) {
      (sfx("showtime", b, "#ffe27a"), (X.cheer = 1), (G.crowdUntil = sm + 3));
      add(2.6, (g, k, q) => {
        // two spotlights and a chasing marquee around the line
        let l = rect(root.querySelector(".cam .shot:not(.out)")),
          on = eOut(seg(q, 0, 0.2)) * (1 - seg(q, 2.2, 2.6)),
          w = W * 0.45,
          h = Math.min(H * 0.33, b.h * 1.1 + u * 9),
          n = 44;
        [-1, 1].forEach(
          (s) => (
            (g.globalAlpha = 0.2 * on),
            shape2(
              g,
              [
                [W / 2 + s * W * 0.56, -u * 6],
                [W / 2 + s * W * 0.46, -u * 6],
                [b.x - u * 34 + s * Math.sin(q * 3) * u * 16, H],
                [b.x + u * 34 + s * Math.sin(q * 3) * u * 16, H],
              ],
              "#fff4c4",
            )
          ),
        );
        g.globalAlpha = on;
        for (let i = 0; i < n; i++) {
          let p = (i / n) * 4,
            e = p % 1,
            x = p < 1 ? -w + 2 * w * e : p < 2 ? w : p < 3 ? w - 2 * w * e : -w,
            y = p < 1 ? -h : p < 2 ? -h + 2 * h * e : p < 3 ? h : h - 2 * h * e,
            lit = (i + Math.floor(q * 9)) % 3 === 0;
          (dot(g, W / 2 + x, l.y + y, u * 1.25, "#3a1602"),
            dot(g, W / 2 + x, l.y + y, u * 0.95, lit ? "#fffbe0" : "#ffa21a"),
            lit && soft(g, W / 2 + x, l.y + y, u * 3.4, "255,214,110", 0.5));
        }
      });
    },
    toosie(el, b) {
      (X.move("shimmy", el, !0), sfx("dance", b, "#ffd23a"));
      add(2.6, (g, k, q) => {
        // left foot, right foot, slide
        for (let i = 0; i < 12; i++) {
          let on = seg(q, i * 0.13, i * 0.13 + 0.1),
            s = i % 2 ? 1 : -1,
            gl = i % 4 > 1 ? eOut(seg(q, i * 0.13, i * 0.13 + 0.45)) * u * 9 : 0;
          on &&
            at(
              g,
              W * (0.1 + i * 0.068) + gl,
              H * 0.87 + s * u * 2.6,
              1.35 + s * 0.12,
              u * 0.16 * (2 - on),
              () => (
                (g.globalAlpha = on * (1 - seg(q, 1.9, 2.6))),
                shape(g, "M-9 -4C-11 -20 -8 -30 0 -30C8 -30 11 -20 9 -4C8 2 -8 2 -9 -4Z", i % 4 > 1 ? "#ffd23a" : "#fff", "#0a0508", 2),
                shape(g, "M-7 6H7C9 16 6 20 0 20C-6 20 -9 16 -7 6Z", i % 4 > 1 ? "#ffd23a" : "#fff", "#0a0508", 2)
              ),
            );
        }
      });
    },
    adrenaline(el, b) {
      kick = Math.max(kick, 0.08);
      add(
        1.9,
        (g, k, q) => {
          let p = [],
            head = eIO(seg(q, 0, 1.1)) * W * 1.1;
          for (let i = 0; i <= 90; i++) {
            let x = (i / 90) * W,
              f = (x / (u * 30)) % 1;
            x < head &&
              p.push([
                x,
                b.y +
                  (f < 0.1
                    ? -Math.sin(f * 31.4) * 4
                    : f > 0.3 && f < 0.4
                      ? -26 * (1 - Math.abs(f - 0.35) * 20)
                      : f >= 0.4 && f < 0.48
                        ? 12 * (1 - Math.abs(f - 0.44) * 25)
                        : 0) *
                    u,
              ]);
          }
          g.globalAlpha = 1 - seg(q, 1.3, 1.9);
          p.length > 1 &&
            (trace(g, p, "rgba(255,30,60,.4)", u * 3),
            trace(g, p, "#ff3b5a", u * 1.1),
            trace(g, p, "#fff", u * 0.35),
            dot(g, ...p[p.length - 1], u * 1.6, "#fff"));
          g.globalAlpha = 1;
        },
        0,
      );
    },
    eyes(el, b) {
      if (sm - (G.eyesAt || -9) < 2.5) return;
      G.eyesAt = sm;
      (sfx("beam", b, "#ff5a5a"), (kick = 0.09));
      add(1.9, (g, k, q) => {
        // somebody opens their eyes above the line and the beams come out of them
        let o = eBack(seg(q, 0, 0.22)) * (1 - seg(q, 1.6, 1.9)),
          f = seg(q, 0.3, 0.42) * (1 - seg(q, 1.3, 1.55)),
          ey = H * 0.15;
        [-1, 1].forEach((s) => {
          let x = W / 2 + s * u * 13,
            a = Math.PI / 2 - s * (0.95 - 0.5 * eIO(seg(q, 0.4, 1.4))),
            D = H * 1.3;
          f &&
            [
              ["rgba(255,40,40,.4)", 9],
              ["#ff3b3b", 5],
              ["#fff", 2],
            ].forEach(([c, w]) =>
              trace(
                g,
                [
                  [x, ey],
                  [x + Math.cos(a) * D, ey + Math.sin(a) * D],
                ],
                c,
                u * w * f * (0.9 + 0.2 * Math.sin(sm * 70)),
              ),
            );
          at(
            g,
            x,
            ey,
            0,
            [s * u * 0.3, u * 0.3 * Math.max(0.05, o)],
            () => (
              shape(g, "M-26 4Q-4 -20 30 -12Q22 14 -2 14Q-16 14 -26 4Z", "#fff", "#0a0508", 3),
              dot(g, 2, 0, 10, "#ff2a2a"),
              dot(g, 2, 0, 5, "#fff"),
              shape(g, "M-30 0L30 -24L34 -17L-24 7Z", "#0a0508")
            ),
          );
        });
      });
    },
    smite(el, b) {
      if (sm - (G.smiteAt || -9) < 1.4) return;
      G.smiteAt = sm;
      (impact(0.8), sfx("smite", b, "#ffe27a"), (kick = 0.15));
      add(
        1.2,
        (g, k, q, it) => {
          let s = it.s + Math.floor(q * 18) * 7,
            o = 1 - seg(q, 0.35, 0.75);
          o > 0 &&
            (soft(g, b.x, b.y, u * 46, "255,214,90", 0.6 * o),
            bolt(g, zapLine(b.x + u * 12, -u * 6, b.x, b.t + b.h * 0.3, u * 9, r, s, 14), "#ffcf3a", u * 1.5 * o),
            bolt(g, zapLine(b.x - u * 30, -u * 6, b.x - u * 4, b.t + b.h * 0.3, u * 11, r, s + 99, 14), "#ffe9a0", u * 0.7 * o));
          [0, 0.12].forEach((d) => {
            let p = seg(q, d, d + 0.8);
            p &&
              p < 1 &&
              ((g.globalAlpha = 1 - p),
              g.beginPath(),
              g.ellipse(b.x, b.t + b.h, u * 60 * p, u * 12 * p, 0, 0, TAU),
              (g.strokeStyle = "#ffe27a"),
              (g.lineWidth = u),
              g.stroke(),
              (g.globalAlpha = 1));
          });
        },
        0,
      );
    },
    kerosene(el, b) {
      ((heat = Math.min(1, heat + 0.3)), sfx("drink", b, "#ffb11c"));
      add(3, (g, k, q) => {
        // a jerry can splashes a line along the floor, and the fire follows it
        let d = eBack(seg(q, 0, 0.35)) * (1 - eIn(seg(q, 1.5, 1.9))),
          x = W * (0.12 + 0.76 * eIO(seg(q, 0.3, 1.5))),
          y = H * 0.93,
          f = W * (0.12 + 0.76 * eIO(seg(q, 1, 2.1)));
        q > 0.3 &&
          trace(
            g,
            [
              [W * 0.12, y],
              [x, y],
            ],
            "rgba(255,170,60,.75)",
            u * 1.4 * (1 - seg(q, 2.6, 3)),
          );
        q > 1 && cel(g, W * 0.12, Math.max(W * 0.12 + u * 12, f), H + u, u * 34 * (1 - seg(q, 2.4, 3)), 9);
        d > 0 &&
          at(
            g,
            x,
            H * 0.72 - (1 - d) * -u * 40,
            0.85 + Math.sin(q * 14) * 0.06,
            u * 0.34,
            () => (
              box(g, -30, -36, 52, 66, 5, "#0a0508"),
              box(g, -27, -33, 46, 60, 4, "#d4231a"),
              shape(g, "M-20 -24L12 20M12 -24L-20 20", null, "#7a0f0a", 5),
              shape(g, "M-14 -36V-46H8V-36", null, "#0a0508", 6),
              shape(g, "M16 -34L36 -52", null, "#0a0508", 8),
              txt(g, "GRUNK", -4, -2, 13, { lw: 0.12 })
            ),
          );
        q > 0.3 &&
          q < 1.5 &&
          trace(
            g,
            [
              [x + u * 13, H * 0.72 + u * 3],
              [x + u * 9, H * 0.84],
              [x + u * 4, y],
            ],
            "#ffb84a",
            u * 0.9,
          );
      });
    },
    alarm(el, b) {
      if (sm - (G.alarmAt || -9) < 4) return;
      G.alarmAt = sm;
      let storm = G.sec === 5,
        s = storm ? "SEVERE GRUNK WARNING" : "MAYDAY \u2726 MAYDAY";
      (sfx("alarm", b, "#ff5a5a"), storm && ((G.bolt = sm), impact(1)));
      add(3, (g, k, q) => {
        let o = seg(q, 0, 0.15) * (1 - seg(q, 2.6, 3)),
          a = q * 4.2;
        // two turning beacons, slow enough not to strobe
        [0.05, 0.95].forEach((x, i) => {
          let A = a + i * Math.PI;
          g.globalAlpha = 0.34 * o;
          [0, Math.PI].forEach((c) =>
            shape2(
              g,
              [
                [W * x, u * 5],
                [W * x + Math.cos(A + c - 0.24) * W, u * 5 + Math.sin(A + c - 0.24) * W],
                [W * x + Math.cos(A + c + 0.24) * W, u * 5 + Math.sin(A + c + 0.24) * W],
              ],
              "#ff2030",
            ),
          );
          ((g.globalAlpha = o),
            box(g, W * x - u * 3.4, u * 6, u * 6.8, u * 2, u * 0.5, "#1a1a22"),
            dot(g, W * x, u * 5.4, u * 2.8, "#ff3b4a"),
            dot(g, W * x + Math.cos(A) * u, u * 5, u, "#ffd6d6"));
        });
        // the crawl along the bottom
        let h = u * 8 * o,
          y = H * 0.95 - h;
        ((g.globalAlpha = o),
          (g.fillStyle = "#c40d1c"),
          g.fillRect(0, y, W, h),
          (g.fillStyle = "#ffd23a"),
          g.fillRect(0, y - u * 0.7, W, u * 0.7));
        ((g.font = `italic 900 ${u * 5}px ${GFONT}`), (g.textAlign = "left"));
        let st = g.measureText(s + " \u2726 ").width;
        for (let i = -1; i < W / st + 1; i++)
          txt(g, s + " \u2726", i * st - ((q * u * 34) % st), y + h / 2, u * 5, { align: "left", line: null });
        g.globalAlpha = 1;
      });
    },
    swat(el, b) {
      if (sm - (G.doorAt || -9) < 3) return;
      ((G.doorAt = sm), sfx("swat", b, "#fff"), impact(0.7), (kick = 0.15));
      add(
        1.7,
        (g, k, q) => {
          // both doors come off their hinges
          let p = eOut(seg(q, 0.05, 0.7)),
            o = 1 - seg(q, 1.1, 1.7),
            dw = u * 38,
            dh = u * 78;
          ((g.globalAlpha = 0.75 * o * (1 - p * 0.5)),
            shape2(
              g,
              [
                [W / 2 - dw, H * 0.12],
                [W / 2 + dw, H * 0.12],
                [W / 2 + dw * 1.7, H],
                [W / 2 - dw * 1.7, H],
              ],
              "#fff6d0",
            ),
            (g.globalAlpha = o));
          [-1, 1].forEach((s) =>
            at(g, W / 2 + s * (dw / 2 + p * W * 0.36), H * 0.5 + p * p * u * 26, s * p * 0.9, [1 + p * 0.25, 1 + p * 0.25], () => {
              (box(g, -dw / 2, -dh / 2, dw, dh, u, "#0a0508"),
                box(g, -dw / 2 + u, -dh / 2 + u, dw - u * 2, dh - u * 2, u * 0.5, "#46506a"));
              [-1, 1].forEach((v) => box(g, -dw / 2 + u * 5, v * dh * 0.23 - dh * 0.17, dw - u * 10, dh * 0.34, u * 0.5, "#38415a"));
              dot(g, -s * dw * 0.38, 0, u * 1.7, "#ffc83a");
            }),
          );
          for (let i = 0; i < 16; i++) {
            let a = r(i) * TAU,
              d = u * 70 * p * (0.5 + r(i + 9));
            at(g, W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d * 0.7, q * 9 + i, 1, () =>
              box(g, -u * 1.6, -u * 0.4, u * 3.2, u * 0.8, 0, i % 2 ? "#9a6b3a" : "#46506a"),
            );
          }
          g.globalAlpha = 1;
        },
        0,
      );
    },
    pawns(el, b) {
      add(2.6, (g, k, q) => {
        // a row of pawns goes down like dominoes
        for (let i = 0; i < 9; i++) {
          let f = eIn(seg(q, 0.35 + i * 0.09, 0.65 + i * 0.09)),
            up = eBack(seg(q, i * 0.02, 0.25 + i * 0.02));
          at(
            g,
            W * (0.18 + i * 0.08),
            H * 0.95 + (1 - up) * u * 24,
            f * 1.32,
            u * 0.3,
            () => (
              (g.globalAlpha = 1 - seg(q, 2.1, 2.6)),
              shape(
                g,
                "M-16 0V-7C-10 -10 -8 -14 -7 -30H-10V-35H-6C-13 -42 -11 -56 0 -56C11 -56 13 -42 6 -35H10V-30H7C8 -14 10 -10 16 -7V0Z",
                i === 8 ? "#ffd23a" : i % 2 ? "#e9e2f4" : "#2b2438",
                i === 8 || i % 2 ? "#0a0508" : "#b9aee0",
                2.4,
              )
            ),
          );
        }
      });
    },
    guac(el, b) {
      bounty += 1e6;
      add(2.4, (g, k, q) => {
        let o = 1 - seg(q, 2, 2.4),
          x = b.x > W / 2 ? W * 0.2 : W * 0.8,
          y = H * 0.93 + (1 - eBack(seg(q, 0, 0.35))) * u * 40,
          dip = Math.max(0, Math.sin(Math.min(q * 3.2, Math.PI * 2)));
        g.globalAlpha = o;
        at(g, x, y, 0, u * 0.36, () => {
          (shape(g, "M-44 -20C-30 -38 30 -38 44 -20Z", "#8fc93a", "#0a0508", 3),
            [
              [-18, -27],
              [4, -31],
              [20, -25],
            ].forEach(([a, c]) => box(g, a, c, 5, 4, 1, "#e0302a")),
            shape(g, "M-48 -21H48C46 8 26 16 0 16C-26 16 -46 8 -48 -21Z", "#5a4038", "#0a0508", 3),
            shape(g, "M-42 -10L-32 -2L-22 -10L-12 -2L-2 -10L8 -2L18 -10L28 -2L38 -10", null, "#ffb11c", 2.6));
          at(g, 16, -72 + dip * 34, 0.5, 1, () => shape(g, "M-16 -14L18 -10L-2 20Z", "#ffd36a", "#0a0508", 2.6));
          at(
            g,
            -64,
            -10,
            -0.3,
            1,
            () => (
              shape(g, "M0 -30C10 -16 18 -8 16 6C14 20 -14 20 -16 6C-18 -8 -10 -16 0 -30Z", "#2f5a1c", "#0a0508", 2.6),
              shape(g, "M0 -22C7 -12 12 -6 11 5C10 14 -10 14 -11 5C-12 -6 -7 -12 0 -22Z", "#d9ee8a"),
              dot(g, 0, 3, 6.4, "#7a4a22")
            ),
          );
        });
        g.globalAlpha = 1;
      });
    },
    halo(el) {
      add(2.8, (g, k, q) => {
        let b = rect(el),
          y = b.t - u * 2 + Math.sin(q * 3) * u * 0.8 - (1 - eBack(seg(q, 0, 0.4))) * H * 0.3,
          o = 1 - seg(q, 2.4, 2.8),
          rx = b.w * 0.42,
          ring = (from, to) =>
            [
              ["rgba(39,230,255,.35)", 3.4],
              ["#9af4ff", 1.6],
              ["#fff", 0.6],
            ].forEach(
              ([c, w]) => (
                g.beginPath(),
                g.ellipse(b.x, y, rx, u * 2.6, 0, from, to),
                (g.strokeStyle = c),
                (g.lineWidth = u * w),
                g.stroke()
              ),
            );
        ((g.globalAlpha = o), ring(0, TAU));
        // little segments race around the ring world
        for (let i = 0; i < 10; i++) {
          let a = (i / 10) * TAU + q * 1.8;
          dot(g, b.x + Math.cos(a) * rx, y + Math.sin(a) * u * 2.6, u * (0.45 + 0.3 * Math.sin(a)), "#0a2b3a");
        }
        g.globalAlpha = 1;
      });
    },
    mega(el, b) {
      (sfx("game", b, "#7cc8ff"), (kick = 0.07));
      add(1.7, (g, k, q) => {
        // an arm cannon and four fat pixel shots
        let y = Math.min(H * 0.84, b.t + b.h + u * 11),
          d = eBack(seg(q, 0, 0.18)) * (1 - eIn(seg(q, 1.35, 1.7))),
          rec = Math.max(0, 1 - ((q * 4) % 1) * 3) * (q < 1.05 ? 1 : 0),
          x = -u * 34 + d * u * 48 - rec * u * 3,
          s = u * 1.1;
        for (let i = 0; i < 4; i++) {
          let p = (q - i * 0.25 - 0.12) * W * 1.25;
          p > 0 &&
            ["..##..", ".#oo#.", "#oooo#", "#oooo#", ".#oo#.", "..##.."].forEach((row, j) =>
              [...row].forEach(
                (c, m) =>
                  c !== "." &&
                  ((g.fillStyle = c === "#" ? "#ffb11c" : "#fffbe0"),
                  g.fillRect(x + u * 16 + p + (m - 3) * s, y + (j - 3) * s, s + 0.6, s + 0.6)),
              ),
            );
        }
        at(
          g,
          x,
          y,
          0,
          u * 0.34,
          () => (
            box(g, -90, -15, 70, 30, 6, "#0a0508"),
            box(g, -87, -12, 66, 24, 5, "#7cc8ff"),
            box(g, -34, -24, 66, 48, 20, "#0a0508"),
            box(g, -31, -21, 60, 42, 18, "#1f74d8"),
            box(g, 20, -17, 18, 34, 6, "#0a0508"),
            box(g, 23, -14, 12, 28, 4, "#7cc8ff"),
            dot(g, -6, -7, 5, "#ffd23a"),
            rec && burst(g, 48, 0, 24 * rec + 6, 8, 0.45, "#fff", null, 0, 3)
          ),
        );
      });
    },
    december(el, b) {
      add(3.4, (g, k, q, it) => {
        let o = seg(q, 0, 0.3) * (1 - seg(q, 2.8, 3.4));
        g.globalAlpha = o;
        // icicles grow along the top, a gust carries snow across
        for (let i = 0; i < 26; i++) {
          let x = (i / 25) * W,
            h = u * (5 + r(it.s + i) * 17) * eOut(seg(q, r(i) * 0.4, 0.9 + r(i) * 0.4)),
            w = u * (1.4 + r(it.s + i + 30) * 1.6);
          (shape2(
            g,
            [
              [x - w, 0],
              [x + w, 0],
              [x + w * 0.15, h + u * 3],
            ],
            "#bfe4ff",
          ),
            shape2(
              g,
              [
                [x - w * 0.5, 0],
                [x, 0],
                [x + w * 0.1, h + u * 1.4],
              ],
              "#f4fbff",
            ));
        }
        for (let i = 0; i < 90; i++) {
          let p = (q * (0.5 + r(it.s + i) * 0.7) + r(it.s + i + 9)) % 1.2;
          dot(g, W * (p * 1.2 - 0.1), H * (r(it.s + i + 50) + 0.12 * Math.sin(p * 9 + i)), u * (0.3 + r(it.s + i + 70) * 0.9), "#fff");
        }
        g.globalAlpha = 1;
      });
    },
    fitted(el) {
      add(2.4, (g, k, q) => {
        let b = rect(el),
          y = b.t + b.h * 0.12 - (1 - eBack(seg(q, 0, 0.35))) * H * 0.4;
        at(
          g,
          b.x - b.w * 0.18,
          y,
          -0.16,
          b.h / 74,
          () => (
            (g.globalAlpha = 1 - seg(q, 2, 2.4)),
            shape(g, "M-34 0C-36 -34 -14 -44 4 -44C26 -44 38 -28 36 0Z", "#5a1fb8", "#0a0508", 3),
            shape(g, "M10 -2C34 -8 66 -4 74 6C56 10 30 8 8 6Z", "#ff7a10", "#0a0508", 3),
            shape(g, "M2 -44C-4 -30 -6 -14 -4 0M4 -44C16 -32 20 -16 18 -2", null, "rgba(0,0,0,.35)", 2),
            dot(g, 3, -45, 3.4, "#ff7a10"),
            txt(g, "G", 6, -20, 24, { fill: "#ff7a10", line: "#0a0508", lw: 0.08 })
          ),
        );
      });
    },
    pennies(el, b) {
      add(2.4, (g, k, q, it) => {
        for (let i = 0; i < 26; i++) {
          let t0 = r(it.s + i) * 0.7,
            p = q - t0;
          if (p < 0) continue;
          let y = -u * 6 + p * p * H * 1.1,
            fl = H * 0.93;
          if (y > fl) {
            let e = p - Math.sqrt((fl + u * 6) / (H * 1.1));
            y = fl - Math.abs(Math.sin(Math.min(Math.PI, e * 7))) * u * 9 * (e * 7 < Math.PI ? 1 : 0);
          }
          let w = Math.max(0.12, Math.abs(Math.cos(p * 9 + i)));
          at(
            g,
            W * (0.06 + r(it.s + i + 40) * 0.88),
            y,
            0,
            [u * 0.2 * w, u * 0.2],
            () => (
              (g.globalAlpha = 1 - seg(q, 1.9, 2.4)),
              dot(g, 0, 0, 11, "#5a2208"),
              dot(g, 0, 0, 9.6, "#d9793a"),
              hoop(g, 0, 0, 7.4, "#8f4516", 1.4),
              box(g, -1.4, -4.5, 2.8, 9, 0.6, "#8f4516")
            ),
          );
        }
      });
    },
    llama() {
      add(3.4, (g, k, q) => {
        // ...a llama
        let x = -u * 24 + (W + u * 48) * k,
          hop = Math.abs(Math.sin(q * 9)) * u * 4,
          l = Math.sin(q * 18) * 0.5;
        at(g, x, H * 0.93 - hop, Math.sin(q * 9) * 0.05, u * 0.36, () => {
          [
            [-22, l],
            [-14, -l],
            [14, l],
            [22, -l],
          ].forEach(([a, w]) => at(g, a, -22, w, 1, () => (box(g, -4.5, 0, 9, 24, 3, "#0a0508"), box(g, -2.6, 0, 5.2, 21, 2, "#e8d2a8"))));
          (shape(
            g,
            "M-34 -34C-40 -52 -26 -56 -16 -54H12C18 -58 18 -76 20 -92C20 -104 40 -106 44 -96L58 -92C62 -90 62 -82 56 -82L42 -80C40 -62 42 -44 34 -30C26 -18 -26 -16 -34 -34Z",
            "#fff3da",
            "#0a0508",
            3,
          ),
            shape(g, "M24 -100L22 -116L31 -104M36 -103L38 -118L44 -101", "#fff3da", "#0a0508", 3),
            dot(g, 42, -92, 2.4, "#0a0508"));
          // blanket and shades
          (shape(g, "M-20 -55H8L6 -34H-18Z", "#ff5a14", "#0a0508", 2.4),
            shape(g, "M-19 -48H7M-18 -41H6", null, "#ffd23a", 3),
            shape(g, "M34 -97H52L50 -89H40Z", "#0a0508"));
        });
      });
    },
    head(el, b) {
      (sfx("head", b, "#fff"), X.move("knock", el, !0));
    },
  };
  const hat = (g) => {
    // a captain's hat with three corners
    (shape(g, "M-46 -4C-34 -4 -26 -26 0 -30C26 -26 34 -4 46 -4C40 12 18 14 0 14C-18 14 -40 12 -46 -4Z", "#2a1420", "#0a0508", 2.6),
      shape(g, "M-42 -2C-28 0 -18 -16 0 -18C18 -16 28 0 42 -2", null, "#ffc83a", 3),
      shape(g, "M0 -12C7 -6 9 0 0 9C-9 0 -7 -6 0 -12Z", "#ff7a2a", "#0a0508", 1.6));
  };

  G.slam = (pre = "I'M") => {
    ((slam = { t0: sm, d: 1.6, pre }), (G.slamAt = sm), root.classList.add("gslam"), (heat = 1));
    setTimeout(() => G.on && (impact(1), (kick = 0.22), S.flash && S.flash(0.3), (X.cheer = 1), Finds.add("g_grunk", S.stats)), 160);
  };
  G.card = (i) => {
    let s = GSEC[i];
    let busy = S.lines.some((l) => l.words.some((w) => w.a > T.re - 0.2 && w.a < T.re + 1.4));
    s && s.who && (cut = { busy, t0: sm, who: s.who, tag: s.tag, a: s.a, b: s.b, eye: s.eye });
  };
  // called for every sung word. true = this show handled it
  G.word = (y, el) => {
    if (!G.on) return !1;
    let w = bareWord(y.s),
      k = GWORD[w];
    (words++, (bounty += 153e3), S.stats && (S.stats.bounty = bounty), kick < 0.03 && (kick = 0.03));
    if (G.sec === 2) {
      let i = words % 3;
      ((dmg[i] = Math.min(999, dmg[i] + 3 + r(words) * 14 + (k ? 18 : 0))),
        (G["d" + i] = sm),
        (hitN = sm - hitAt < 1.1 ? hitN + 1 : 1),
        (hitAt = sm));
    }
    if (!k || !Fx[k]) return !1;
    G.seen && G.seen(k, w);
    Fx[k](el, rect(el));
    return !0;
  };
  G.debug = (k) => {
    let el = nowEl() || root.querySelector(".cam .shot:not(.out) .w");
    k === "grunk"
      ? G.slam()
      : el &&
        (["eyesAt", "smiteAt", "alarmAt", "doorAt", "koAt", "beamAt", "nukeAt", "punchAt", "chainAt", "armyAt", "pourAt"].forEach(
          (q) => delete G[q],
        ),
        Fx[k](el, rect(el)));
  };
  G.kinds = Object.keys(Fx);
  // whole-screen scenes that would paint over the artwork
  G.skip = new Set("laser sunrise skyline mountain crowd disco hypno hyper rainbow smile reel planet flood constel".split(" "));
  // section starts, in seconds of this version of the song
  const loadTimes = () => {
    let q = S.dur > 60 ? S.dur / 209 : 1;
    times = GSEC.map((s) => s.at * q);
    G.q = q;
    // each part starts exactly on a line, whatever version of the lyrics this is
    let sung = S.lines.filter((l) => l.words.length);
    for (let i = 2; i < 7; i++) {
      let n = sung.reduce((m, l) => (Math.abs(l.t - times[i]) < Math.abs(m - times[i]) ? l.t : m), -99);
      Math.abs(n - times[i]) < 2.2 && (times[i] = n - 0.08);
    }
    if (sung.length) {
      let l = sung[sung.length - 1],
        e = l.words[l.words.length - 1].b + 0.8;
      Math.abs(e - times[7]) < 14 * q && (times[7] = e);
    }
    try {
      let m = JSON.parse(localStorage.getItem("lyr_grunk") || "{}")[Math.round(S.dur || 0)];
      m && m.forEach((v, i) => v != null && (times[i] = v));
    } catch {}
    // when the fuse at the start reaches the bomb
    G.boomAt = 14.1 * q;
    for (let l of sung)
      for (let w of l.words) if (l.t < 30 * q && G.boomAt === 14.1 * q && GWORD[bareWord(w.s)] === "nuke") G.boomAt = w.a + 1.66;
    G.beat = null;
    // the song's real tempo, lined up with where the lines start
    if (!localStorage.getItem(S.tkey) && !window.__grunkForce) {
      let bpm = 153 / q,
        x = 0,
        y = 0;
      S.lines.forEach((l) => l.words.length && ((x += Math.cos((l.t * bpm * TAU) / 60)), (y += Math.sin((l.t * bpm * TAU) / 60))));
      G.beat = S.beat = { bpm, off: ((Math.atan2(y, x) / TAU) * 60) / bpm, r: 1 };
    }
    // the chant ends when the lyrics first say the name, if they do so early on
    for (let l of S.lines)
      for (let w of l.words)
        if (GWORD[bareWord(w.s)] === "grunk" && w.a > 12 * q && w.a < 45 * q) return ((times[1] = w.a + 1.5), (G.nameAt = w.a));
  };
  G.next = () => {
    // "the next part starts now"
    let i = Math.min(GSEC.length - 1, G.sec + 1);
    times[i] = Math.max(0.1, T.re - 0.15);
    for (let j = i + 1; j < times.length; j++) times[j] = Math.max(times[j], times[j - 1] + 2);
    try {
      let all = JSON.parse(localStorage.getItem("lyr_grunk") || "{}");
      ((all[Math.round(S.dur || 0)] = times), localStorage.setItem("lyr_grunk", JSON.stringify(all)));
    } catch {}
  };
  G.start = () => {
    ((G.on = !0),
      (heat = 0),
      (burns = 0),
      (words = 0),
      (items = []),
      (dmg = [0, 0, 0]),
      (bounty = 153e6),
      (pour = 0),
      (shells = []),
      (G.stock = [3, 3, 3]),
      (G.sec = -1),
      (lastHit = -1),
      (cut = slam = wipe = null),
      (G.lines = null));
    (root.classList.add("grunk"), (window.__songOwn = !0));
  };
  G.stop = () => {
    if (!G.on) return;
    ((G.on = !1),
      root.classList.remove("grunk", "gslam"),
      (window.__songOwn = !1),
      GSEC.forEach((s) => root.classList.remove("g-" + s.id)));
    [bk, fg].forEach((c) => c && ((c.style.opacity = 0), (c.width = c.height = 2)));
    ["--g1", "--g2", "--gk"].forEach((v) => root.style.removeProperty(v));
  };
  const paint = (g, q) => {
    g.save();
    try {
      q.draw(g, (sm - q.t0) / q.d, sm - q.t0, q);
    } catch (e) {
      ((q.d = 0), console.error("grunk effect: " + e.message));
    }
    g.restore();
  };
  const size = (c) => {
    let q = Gfx.cv(),
      w = Math.round(innerWidth * q),
      h = Math.round(innerHeight * q);
    (c.width !== w || c.height !== h) && ((c.width = w), (c.height = h));
    let g = c.getContext("2d");
    (g.setTransform(q, 0, 0, q, 0, 0),
      g.clearRect(0, 0, innerWidth, innerHeight),
      (g.globalAlpha = 1),
      (g.globalCompositeOperation = "source-over"));
    return g;
  };
  G.tick = (tk) => {
    T = tk;
    G.beat && S.beat !== G.beat && !(S.taps && S.taps.length > 3) && (S.beat = G.beat);
    T.bpm < 110 && T.bpm > 50 && (T.bpm *= 2);
    ((W = innerWidth), (H = innerHeight), (u = H / 100));
    ((sm = T.now / 1e3), (t = Math.floor(sm * 14) / 14));
    if (G.lines !== S.lines || G.dur !== S.dur) {
      let on = G.lines && G.dur === S.dur && Math.abs(T.re - prevRe) < 2.5 ? G.sec : -1;
      ((G.lines = S.lines), (G.dur = S.dur), loadTimes());
      on >= 0 && stayOn(times, on, T.re);
    }
    root.classList.contains("grunk") || root.classList.add("grunk");
    let art = window.__np && window.__np.art;
    art && (!artImg || artImg._s !== art) && ((artImg = new Image()), (artImg._s = art), (artImg.src = art));
    // where are we?
    let i = 0;
    while (i + 1 < times.length && T.re >= times[i + 1]) i++;
    G.force != null && (i = G.force);
    if (i !== G.sec) {
      let from = G.sec,
        jumped = Math.abs(T.re - prevRe) > 2.5;
      ((G.sec = i),
        (G.secAt = sm),
        (G.cols = [GSEC[i].a, GSEC[i].b, "#fff4e0"].map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255))),
        (G.tint = ["#ff7a2a", "#ffd9a0", "#ff5a6a", "#ff8a3a", "#27e6ff", "#cfe0ff", "#c98aff", "#ff8a3a"][i]));
      GSEC.forEach((s, j) => root.classList.toggle("g-" + s.id, j === i));
      (root.style.setProperty("--g1", GSEC[i].a), root.style.setProperty("--g2", GSEC[i].b), root.style.setProperty("--gk", GSEC[i].ink));
      if (from >= 0) {
        wipe = { from, t0: sm };
        i > 0 &&
          !jumped &&
          ((from === 0 && sm - (G.slamAt || -9) > 6 && (G.slam(), setTimeout(() => G.on && G.card(i), 1620))) || G.card(i));
        i === 3 && !jumped && ((X.dropAt = -1e9), X.drop(1));
      }
      i === 0 && (heat = Math.max(heat, 0.05));
    }
    // the moments the whole song leans on
    GHITS.forEach((h, j) => {
      let at_ = h * G.q;
      if (prevRe < at_ && T.re >= at_ && T.re - prevRe < 1 && lastHit !== j)
        ((lastHit = j),
          impact(1),
          (kick = 0.2),
          (G.bolt = sm),
          (j === 4 || i === 3) &&
            add(0.9, (g, k, q) => rays(g, W / 2, H / 2, 90, H * 0.4, "#fff", 0.8 * (1 - k), 0, Math.floor(q * 14) * 7)));
    });
    T.re < prevRe - 2 && (lastHit = -1);
    prevRe = T.re;
    heat = i === 0 ? Math.max(0.04, heat - T.dt * 0.012) : Math.max(0.1, heat - T.dt * 0.1);
    i === 6 && (pour = Math.min(1, pour + T.dt / 45));
    kick *= Math.pow(0.006, T.dt);
    // a push on every other beat keeps the half-time bounce
    X.kick = Math.max(X.kick || 0, kick * 0.8, (i === 3 || i === 6 ? 0.03 : 0.014) * T.beat * (T.playing ? 1 : 0));
    G.crowd = i !== 3 && sm < (G.crowdUntil || 0) ? 1 : 0;

    let g = size(bk);
    bk.style.opacity = 1;
    let k = wipe ? seg(sm - wipe.t0, 0, 0.55) : 1;
    if (k < 1) {
      (g.save(), Scene[GSEC[wipe.from].id](g), g.restore());
      // the new scene slices in along a diagonal
      let x = W * 1.45 * eOut(k) - W * 0.22;
      (g.save(),
        g.beginPath(),
        g.moveTo(-u, -u),
        g.lineTo(x + u * 20, -u),
        g.lineTo(x - u * 20, H + u),
        g.lineTo(-u, H + u),
        g.closePath(),
        g.clip());
      (Scene[GSEC[i].id](g), g.restore());
      (swipe(g, x + u * 24, -u * 20, x - u * 24, H + u * 20, u * 9 * (1 - k), "#0a0508"),
        swipe(g, x + u * 24, -u * 20, x - u * 24, H + u * 20, u * 5.5 * (1 - k), "#fff"));
    } else ((wipe = null), Scene[GSEC[i].id](g));
    // keep the words readable whatever is behind them
    let v = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.46);
    (v.addColorStop(0, `rgba(4,2,6,${[0.34, 0.08, 0.3, 0.4, 0.34, 0.2, 0.14, 0.2][i]})`),
      v.addColorStop(1, "rgba(4,2,6,0)"),
      (g.fillStyle = v),
      g.fillRect(0, 0, W, H));
    items = items.filter((q) => sm - q.t0 < q.d);
    items.forEach((q) => q.f || paint(g, q));

    g = size(fg);
    fg.style.opacity = 1;
    slam || (g.save(), k === 1 && Front[GSEC[i].id](g), g.restore());
    items.forEach((q) => q.f && paint(g, q));
    // spent shells bounce along the bottom
    shells = shells.filter((q) => (q.life -= T.dt) > 0);
    shells.forEach((q) => {
      ((q.vy += H * 2.4 * T.dt), (q.x += q.vx * T.dt), (q.y += q.vy * T.dt), (q.r += q.vr * T.dt));
      q.y > H * 0.94 && q.vy > 0 && ((q.y = H * 0.94), (q.vy *= -0.42), (q.vr *= 0.5), (q.vx *= 0.7));
      at(
        g,
        q.x,
        q.y,
        q.r,
        u * 0.2,
        () => (
          (g.globalAlpha = Math.min(1, q.life * 2)),
          box(g, -9, -3.4, 18, 6.8, 1, "#ffc02e"),
          box(g, -9, -3.4, 3, 6.8, 0, "#8a4a00"),
          box(g, -4, -2, 11, 1.8, 0, "#fff1a8")
        ),
      );
    });
    // a match lights a fuse at the very start. It burns all through the intro and reaches the bomb when the nuke lands
    if (i === 0 && G.boomAt && T.re < G.boomAt + 0.5 && !slam) {
      let q = T.re,
        fy = (x) => H * 0.905 + Math.sin(x / (u * 9)) * u * 1.5,
        x0 = W * 0.13,
        x1 = W * 0.9,
        k0 = seg(q, 0.7, G.boomAt),
        sx = x0 + (x1 - u * 6 - x0) * k0,
        s = eOut(seg(q, 0.1, 0.55)),
        fl = seg(q, 0.5, 0.7),
        done = seg(q, G.boomAt, G.boomAt + 0.5),
        p = [];
      if (!done) {
        for (let x = sx; x <= x1 - u * 5; x += u * 1.5) p.push([x, fy(x)]);
        p.push([x1 - u * 4.6, H * 0.905 - u * 5.4]);
        (trace(g, p, "#0a0508", u * 1.5), trace(g, p, "#d8b98a", u * 0.8));
        let puff = 1 + 0.09 * Math.max(0, Math.sin(sm * (4 + k0 * 16))) * k0;
        at(
          g,
          x1,
          H * 0.9,
          0,
          [u * 0.42 * puff, u * 0.42 * puff],
          () => (
            dot(g, 0, 0, 19, "#5a1a0a"),
            dot(g, 0, 0, 17.4, "#17121c"),
            dot(g, -6, -7, 4, "rgba(255,255,255,.5)"),
            box(g, -14, -20, 9, 7, 1.5, "#4a4450"),
            txt(g, Math.max(0, Math.ceil(G.boomAt - q)), 1, 2, 17, { fill: k0 > 0.75 ? "#ff3b3b" : "#ffb11c", line: null })
          ),
        );
        if (fl) {
          soft(g, sx, fy(sx), u * 9, "255,190,80", 0.7);
          burst(g, sx, fy(sx), u * 3, 8, 0.35, "#fff4bd", "#ff8a1a", u * 0.5, Math.floor(sm * 20), sm * 9);
          for (let j = 0; j < 9; j++) {
            let e = (sm * 2.6 + r(j)) % 1,
              a = r(j + Math.floor(sm * 2.6 + r(j)) * 11) * TAU;
            dot(g, sx + Math.cos(a) * e * u * 8, fy(sx) + Math.sin(a) * e * u * 6 + e * e * u * 5, u * 0.34 * (1 - e), "#ffd27a");
          }
        }
        let my = q > 0.9 ? eIn(seg(q, 0.9, 1.4)) * u * 40 : 0;
        my < u * 40 &&
          at(
            g,
            x0 - u * 14 + s * u * 13,
            H * 0.88 + my,
            -0.9 + s * 0.35,
            u * 0.42,
            () => (
              box(g, -2.4, 0, 4.8, 58, 1, "#e8c08a"),
              dot(g, 0, 0, 5.4, fl ? "#3a1208" : "#d02a18"),
              fl && lick(g, 0, -8, 1.3 * eBack(fl) * (1 + Math.sin(sm * 20) * 0.04))
            ),
          );
      } else
        ((g.globalAlpha = 1 - done),
          burst(g, x1, H * 0.9, u * 70 * eOut(done), 13, 0.5, "#fff4bd", "#ff6a14", u * 3, 5),
          (g.globalAlpha = 1));
    }
    slam && drawSlam(g);
    cut && !slam && drawCut(g);
  };
  return G;
};
