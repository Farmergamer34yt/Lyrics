// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// How fast the show runs on this computer, as a text to send along with a question
// ---------- the last minutes in numbers ----------
var FrameReport = {
  // the middle and the slow end of the last minutes, for what ran most of the time
  sum(what) {
    let l = Gfx.log.filter((x) => !what || x.what === what),
      f = l.map((x) => x.fps).sort((a, b) => a - b);
    if (l.length < 5) return null;
    return {
      n: l.length,
      fps: f[f.length >> 1],
      low: f[Math.floor(f.length * 0.05)],
      goal: l[l.length - 1].goal,
      ms: l.reduce((a, x) => a + x.ms, 0) / l.length,
      worst: Math.max(...l.map((x) => x.worst)),
      soft: Math.min(...l.map((x) => x.soft)),
    };
  },
  text() {
    let t = Gfx.mem.t || {},
      dpr = devicePixelRatio || 1,
      name = (k) => (Gfx.LEVEL[k] ? Gfx.LEVEL[k].n : "Custom"),
      cards = ((Sys.graphics || {}).cards || []).map(
        (c) => c[0] + (c[1] ? ` (${Math.round(c[1] / 1024)} GB)` : "") + (c[2] ? `, driver ${c[2]}` : ""),
      ),
      s = Gfx.size("liquid"),
      bad = Gfx.trouble(),
      l = [
        `Lyrics ${VERSION}, ${Sys.name || "browser"}, ${(navigator.userAgent.match(/(Edg|Chrome|Version|Firefox)\/[\d.]+/) || [""])[0]}`,
        `Chip in use: ${chipInfo(Engine.chip())}`,
        Engine.info() && `Engine: ${Engine.stamp()}, card ${{ true: "used", false: "not used" }[Engine.info().used] || "unknown"}`,
        cards.length && `Cards: ${cards.join(", ")}`,
        `Processor: ${navigator.hardwareConcurrency || "?"} threads`,
        `Window: ${Math.round(innerWidth * dpr)} x ${Math.round(innerHeight * dpr)} dots at ${Math.round(dpr * 100)}%, screen ${Gfx.hz || t.hz || "?"} Hz`,
        `Level: ${Gfx.auto ? "Auto, " : ""}${name(Gfx.level)}, background ${s[0]} x ${s[1]}, softness ${Math.round((Gfx.scale / Gfx.v.res) * 100)}%, pace ${Gfx.pace}`,
        t.at && `Test: ${t.thr} / ${t.cpu}`,
      ];
    for (let w of [...new Set(Gfx.log.map((x) => x.what))]) {
      let q = FrameReport.sum(w);
      q &&
        l.push(
          `${w}: ${q.fps} per second (goal ${q.goal}, slowest ${q.low}), own work ${q.ms.toFixed(1)} ms, longest ${q.worst} ms, softest ${q.soft}%, ${q.n} s`,
        );
    }
    bad && l.push("Note: " + bad.t);
    return l.filter(Boolean).join("\n");
  },
};
