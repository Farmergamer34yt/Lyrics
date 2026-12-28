// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The small bar for the timing of the words
var syncBar = document.createElement("div");
syncBar.className = "syncbar";
syncBar.style.cssText =
  "position:fixed;right:22px;top:44px;z-index:100001;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;background:rgba(12,12,20,.85);color:#fff;font:12px -apple-system, system-ui, sans-serif;opacity:0;transition:opacity .4s;pointer-events:auto";
// ---- the SYNC bar: the Auto sync switch, the timing slider, and a drawer with the finer tools
syncBar.style.flexDirection = "column";
syncBar.style.alignItems = "stretch";
syncBar.innerHTML =
  '<div class="syr"><b style="letter-spacing:.2em;font-size:10px">SYNC</b>' +
  '<button class="au" title="On: every song gets synced to the singing by itself, from its first second (key: \\)"><i></i><span></span></button>' +
  '<span style="opacity:.6">later</span><input class="of" type="range" min="-3" max="3" step="0.05" style="width:150px"><span style="opacity:.6">earlier</span><span class="v" style="width:52px;text-align:right"></span>' +
  '<button class="tl" title="More sync tools">Tools</button></div>' +
  '<div class="syd"><canvas width="1160" height="176"></canvas><p></p><div class="syr">' +
  '<button class="re" title="Forget the timing of this song and listen to it again (key: |)">Listen again</button>' +
  '<button class="fi" title="Look for other lyrics that fit this recording">Other lyrics</button>' +
  '<button class="ln" title="The next line starts right now (key: K)">Line starts now</button>' +
  '<button class="un" title="Back to the timing or the lyrics from before">Undo</button></div>' +
  '<div class="syr"><span style="opacity:.6">Sound arrives later</span><input class="dl" type="range" min="-0.3" max="0.8" step="0.01" style="width:190px" title="For headphones and speakers that lag behind. 0 is what the system says about them"><span class="dv" style="width:60px;text-align:right"></span></div></div>';
document.body.appendChild(syncBar);
var syncOffset = syncBar.querySelector(".of");
var syncOffsetText = syncBar.querySelector(".v");
var syncAuto = syncBar.querySelector(".au");
var syncBarSay = () => {
  let e = offsetFor(window.__syncKey || "");
  ((syncOffset.value = e), (syncOffsetText.textContent = (e > 0 ? "+" : "") + e.toFixed(2) + "s"));
};
syncOffset.oninput = () => {
  (window.__syncKey && setOffset(window.__syncKey, +syncOffset.value), syncBarSay());
};
syncAuto.onclick = () => SYNC.toggle();
syncBar.querySelector(".re").onclick = () => SYNC.redo();
syncBar.querySelector(".fi").onclick = () => SYNC.find();
syncBar.querySelector(".un").onclick = () => SYNC.undo();
syncBar.querySelector(".ln").onclick = () => window.__lyr && window.__lyr.extra && window.__lyr.extra.key({ key: "k", code: "KeyK" });
syncBar.querySelector(".dl").oninput = (e) => SYNC.setDelay(+e.target.value);
syncBar.querySelector(".tl").onclick = () => {
  SYNC.play("strip", syncBar.classList.toggle("open"));
  SYNC.onState();
  syncStrip();
};
SYNC.onState = () => {
  const q = SYNC.state();
  syncAuto.querySelector("span").textContent = q.label;
  syncBar.classList.toggle("wait", q.wait);
  syncBar.classList.toggle("off", !q.auto);
  syncBar.querySelector(".un").style.display = q.on || q.other ? "" : "none";
  syncBar.querySelector(".dl").value = q.delay;
  syncBar.querySelector(".dv").textContent = (q.delay > 0 ? "+" : "") + Math.round(q.delay * 1000) + " ms";
  syncBar.querySelector(".syd p").textContent = !q.auto
    ? "Auto sync is off."
    : q.skip
      ? "This song is left alone. Listen again syncs it after all."
      : q.on
        ? `Synced to the singing, ${Math.round(100 * q.sure)}% of the song heard so far. Filled words were heard, outlined ones are still a guess. Drag a line to move it.`
        : q.act
          ? "Listening for the words."
          : "";
  syncBarSay();
};
// nine seconds of the song around now: how loud the voice is, and where the words sit
const STRIP_SPAN = 9;
const STRIP_NOW = 0.52;
// (one loop, and only while the strip is on the page of the menu)
var stripRaf = 0;
var syncStrip = () => {
  const seen = () => Menu.isOpen && syncBar.parentNode !== document.body && syncBar.classList.contains("open");
  if (stripRaf || !seen()) return;
  let last = 0;
  const step = (at) => {
    stripRaf = 0;
    if (!seen()) return SYNC.play("strip", !1);
    stripRaf = requestAnimationFrame(step);
    // twenty-five pictures per second are plenty for a strip that moves this slowly
    at - last > 38 && ((last = at), stripDraw());
  };
  stripRaf = requestAnimationFrame(step);
};
var stripDraw = () => {
  const c = syncBar.querySelector("canvas"),
    g = c.getContext("2d"),
    S = window.__lyr || {},
    now = S.re || 0,
    W = c.width,
    H = c.height,
    X = (t) => W * STRIP_NOW + ((t - now) / STRIP_SPAN) * W,
    T = SYNC.tune(),
    o = SYNC.cur.out || [],
    hop = 256 / 22050;
  g.clearRect(0, 0, W, H);
  if (T) {
    const tn = T.tn,
      loud = new Path2D(),
      soft = new Path2D();
    for (let x = 0; x < W; x += 4) {
      const i = Math.floor((now + (x / W - STRIP_NOW) * STRIP_SPAN) / hop);
      if (i < 1 || i >= tn.n) continue;
      const sung = tn.sung[i],
        v = sung
          ? Math.max(0, (tn.voice[i * 5 + 2] - 33 - 38) / 46)
          : tn.heard[i]
            ? Math.max(0, (tn.row[i * 9 + 7] - 33 - 38) / 46) * 0.7
            : 0,
        h = Math.min(1, v) ** 1.6 * H * 0.42 + 1;
      (sung ? loud : soft).rect(x, H * 0.45 - h, 3, h * 2);
    }
    ((g.fillStyle = "#ffffff40"), g.fill(soft), (g.fillStyle = "#ff8fbf"), g.fill(loud));
  }
  g.font = "600 21px -apple-system, system-ui, sans-serif";
  g.textBaseline = "middle";
  (S.lines || []).forEach((l) => {
    if (!l.words.length) return;
    const src = o[l.ln],
      d = stripGrab && stripGrab.ln === l.ln ? stripGrab.d : 0;
    if (l.words[l.words.length - 1].b + d < now - STRIP_SPAN || l.t + d > now + STRIP_SPAN) return;
    l.words.forEach((w) => {
      const x = X(w.a + d),
        z = Math.max(x + 8, X(Math.min(w.b, w.a + 2) + d) - 3),
        heard = src && src.auto && src.ends && src.ends.some((v) => v != null);
      g.fillStyle = heard ? "#ff8fbf" : "#14141c";
      g.strokeStyle = "#ff8fbf";
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(x, H * 0.74, z - x, H * 0.22, 7);
      (g.fill(), heard || g.stroke());
      g.save();
      g.clip();
      g.fillStyle = heard ? "#1a0a14" : "#fff";
      g.fillText(w.s, x + 6, H * 0.855);
      g.restore();
    });
  });
  g.fillStyle = "#fff";
  g.fillRect(W * STRIP_NOW - 1.5, 0, 3, H);
};
// dragging a line on the strip sets it by hand
var stripGrab = null;
syncBar.querySelector("canvas").onpointerdown = (e) => {
  const r = e.target.getBoundingClientRect(),
    t = ((e.clientX - r.left) / r.width - STRIP_NOW) * STRIP_SPAN + ((window.__lyr || {}).re || 0),
    l = ((window.__lyr || {}).lines || []).filter(
      (q) => q.words.length && q.ln != null && t > q.t - 0.1 && t < q.words[q.words.length - 1].b + 0.1,
    )[0];
  if (!l) return;
  const a = ((window.__lyr || {}).lines || []).find((q) => q.ln === l.ln);
  stripGrab = { ln: l.ln, d: 0, x: e.clientX, w: r.width, t: a.t };
  e.target.setPointerCapture(e.pointerId);
};
syncBar.querySelector("canvas").onpointermove = (e) => stripGrab && (stripGrab.d = ((e.clientX - stripGrab.x) / stripGrab.w) * STRIP_SPAN);
syncBar.querySelector("canvas").onpointerup = () => {
  const q = stripGrab;
  stripGrab = null;
  q && Math.abs(q.d) > 0.02 && SYNC.pin(q.t + q.d, !1, q.ln);
};
