// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// A soft shadow or glow that costs nothing
// the picture without a graphics chip: soft clouds of the three song colors, sixteen times nine blocks stretched over the screen
var softBox = (cv) => {
  let g = cv.getContext("2d"),
    now = "";
  return {
    ok: !0,
    soft: !0,
    bad: {},
    styles: () => ({ now, old: "", k: 1 }),
    cut: (id) => ((now = id), !0),
    warm() {},
    draw(x) {
      now = x.id;
      if (!g) return !1;
      if (cv.width !== 96 || cv.height !== 54) ((cv.width = 96), (cv.height = 54));
      let c = (i, o) => `rgba(${x.cols[i].map((v) => Math.round(v * 255))},${o})`,
        s = (x.seed || 0) % 9,
        b = x.beat || 0;
      g.globalCompositeOperation = "source-over";
      g.fillStyle = "#07040d";
      g.fillRect(0, 0, 96, 54);
      g.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) {
        let px = 48 + Math.sin(x.t * (0.11 + i * 0.03) + i * 2.1 + s) * 44,
          py = 27 + Math.cos(x.t * (0.13 + i * 0.021) + i * 1.7 + s) * 22,
          r = (20 + i * 5) * (1 + b * 0.12),
          f = g.createRadialGradient(px, py, 0, px, py, r);
        (f.addColorStop(0, c(i % 3, 0.42 + b * 0.16)), f.addColorStop(1, c(i % 3, 0)), (g.fillStyle = f), g.fillRect(0, 0, 96, 54));
      }
      return !0;
    },
    dispose() {},
  };
};
