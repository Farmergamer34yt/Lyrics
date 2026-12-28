// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Runs the scenes: which word starts which, and how many at once
var StageWords = Object.fromEntries(Object.keys(Stage).map((k) => ["s_" + k, Stage[k].w || ""]));
var StageFx = Object.fromEntries(
  Object.keys(Stage).map((k) => {
    let { cls, dur, flash, shake } = Stage[k];
    return ["s_" + k, { fx: k, cls, dur, flash, shake }];
  }),
);
// everyday words: their little scenes step aside when a bigger moment lands
var Quiet = new Set(
  "steps clock skyline door idea smile eyes leaves fireflies mountain planet reel crowd coffee zzz hearts4 stars4 notes4 snow4 rain4 dancers4 updraft dream4 bubbles4 petals smokering streetlamp equalizer paperplane bicycle kite river lantern signpost featherquill teacup catnap windowrain doves polaroids letters4 sneakers tumbleweed telescope heartbeat silk".split(
    " ",
  ),
);
var makeStage = (root) => {
  let now = { fxb: null, fxf: null },
    last = {},
    rnd = (seed) => (i) => {
      let v = Math.sin((i + 1) * 127.1 + seed) * 43758.5453;
      return v - Math.floor(v);
    };
  return {
    play(name, x, y, force) {
      let S = Stage[name],
        t = performance.now(),
        live = Object.keys(now).filter((k) => now[k] && !now[k].out),
        busy = live.map((k) => now[k]).find((n) => t - n.t0 < n.S.d * 650 && (!Quiet.has(n.name) || Quiet.has(name)));
      // one big moment at a time, and the same one not twice in a row. (What a mod puts on a word is wanted there, so it goes first)
      if (!force && ((busy && !(S.must && !busy.S.must)) || t - (last[name] || -1e9) < (S.must ? 2500 : 9000))) return !1;
      last[name] = t;
      // whatever is still playing fades out on its own canvas while the new one starts on the other
      live.forEach((k) => (now[k].out = t));
      let slot = !now.fxb ? "fxb" : !now.fxf ? "fxf" : now.fxb.out <= now.fxf.out ? "fxb" : "fxf",
        cv = root.querySelector("." + slot);
      cv && (cv.style.zIndex = S.front ? 5 : "");
      now[slot] = { S, name, t0: t, x, y, r: rnd((t % 997) + 1) };
      return !0;
    },
    clear() {
      for (let k in now) now[k] && (now[k].t0 = -1e9);
    },
    tick(col) {
      for (let k in now) {
        let n = now[k],
          cv = root.querySelector("." + k);
        // (an empty canvas over the whole window still has to be laid over everything, so it goes away)
        if (cv && cv._on !== !!n) ((cv._on = !!n), (cv.style.visibility = n ? "" : "hidden"));
        if (!n || !cv) continue;
        let t = (performance.now() - n.t0) / 1e3,
          g = cv.getContext("2d"),
          // sharper on Retina screens, but never more dots than this level allows
          q = Gfx.dots(Math.min(1.5, devicePixelRatio || 1)),
          cw = Math.round(innerWidth * q),
          ch = Math.round(innerHeight * q);
        if (cv.width !== cw || cv.height !== ch) ((cv.width = cw), (cv.height = ch));
        else g.clearRect(0, 0, cv.width, cv.height);
        let bye = n.out ? 1 - (performance.now() - n.out) / 450 : 1;
        if (t >= n.S.d || bye <= 0) {
          now[k] = null;
          continue;
        }
        cv.style.opacity = Math.min(1, t / 0.18, (n.S.d - t) / 0.55, bye).toFixed(3);
        g.save();
        g.scale(q, q);
        try {
          n.S.draw(g, t, { W: innerWidth, H: innerHeight, u: innerHeight / 100, x: n.x, y: n.y, c: col, r: n.r });
        } catch (err) {
          (console.warn("stage", err), (now[k] = null));
        }
        g.restore();
      }
    },
  };
};
