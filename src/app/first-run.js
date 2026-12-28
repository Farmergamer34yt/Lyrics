// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The first start
// ---------- the first start: test the graphics while the home screen comes up ----------
var FirstRun = () => {
  Store("lyr_fps") && SpeedMeter.show(1);
  window.addEventListener("gfx-note", () => toast(Gfx.note));
  let warn = () => {
      // say it once a week, not at every start
      let bad = Gfx.trouble(),
        day = Math.floor(Date.now() / 864e5);
      if (!bad || day - (Store("lyr_slow") || 0) < 7) return;
      Store("lyr_slow", day);
      setTimeout(() => toast(bad.t + " Settings, Graphics says what helps."), 2500);
    },
    go = () => {
      if (document.hidden) return setTimeout(go, 2000);
      // once for this computer, and once more with another graphics chip
      let t = Gfx.mem.t;
      if (t ? !t.name || (Gfx.chip() === t.name && (!Engine.info() || t.by === Engine.stamp())) : !Gfx.auto) return warn();
      // (what was too much for the other one says nothing about this one)
      delete Gfx.mem.top;
      Gfx.test().then(() => (Home.on && Home.draw(), Menu.again(), warn()));
      Home.on && Home.draw();
    };
  setTimeout(go, 1500);
};
