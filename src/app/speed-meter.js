// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The small meter that shows pictures per second
// ---------- the frame rate in the corner ----------
var SpeedMeter = {
  show(on) {
    if (!on) return SpeedMeter.el && (SpeedMeter.el.remove(), clearInterval(SpeedMeter.iv), (SpeedMeter.el = null));
    if (SpeedMeter.el) return;
    document.body.appendChild((SpeedMeter.el = H("div.hud5")));
    SpeedMeter.iv = setInterval(
      () =>
        (SpeedMeter.el.textContent = `${Math.round(Gfx.fps)} fps, ${Gfx.LEVEL[Gfx.level] ? Gfx.LEVEL[Gfx.level].n : "Custom"}, ${Gfx.busy.toFixed(1)} ms, ${Math.round((Gfx.scale / Gfx.v.res) * 100)}%`),
      500,
    );
  },
};
