// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Palettes, combos and small shapes that came later
// ---------- small things that need the rest of the app to be there ----------
Object.assign(PALETTES, {
  8: [
    [1, 0.42, 0.68],
    [0.46, 0.86, 1],
    [1, 0.86, 0.42],
  ], // candy
  9: [
    [1, 0.78, 0.26],
    [0.86, 0.5, 0.1],
    [1, 0.93, 0.7],
  ], // gold
  10: [
    [0.42, 0.86, 0.42],
    [0.1, 0.52, 0.36],
    [0.95, 0.85, 0.42],
  ], // forest
  11: [
    [0.16, 0.66, 1],
    [0.05, 0.86, 0.78],
    [0.78, 0.95, 1],
  ], // ocean
  12: [
    [1, 0.36, 0.12],
    [0.86, 0.1, 0.18],
    [1, 0.76, 0.32],
  ], // ember
  13: [
    [0.93, 0.93, 0.96],
    [0.42, 0.44, 0.52],
    [0.86, 0.12, 0.2],
  ], // noir
});
// two words that belong together, for the new scenes
Combos.push(
  [["fire", "s_campfire", "s_flames4"], ["notes", "s_banjo", "s_guitarsolo", "s_violin"], "campfire", "Songs by the fire"],
  [["car_fancy", "s_driftcar", "speed", "car_reg"], ["s_streetlamp", "stars", "bright", "s_skyline"], "driftcar", "Night drive"],
  [["s_wineglass", "s_candles"], ["hearts", "s_petals", "s_hearts4"], "petals", "Dinner for two"],
  [["s_bassdrop", "s_reel", "boom", "s_boombox"], ["thunder", "s_sparks"], "pyro", "Loud as thunder"],
  [["ghost", "s_ghosts4"], ["dance", "s_dancers4"], "disco", "Ghost dance"],
  [["rain"], ["s_coffee", "s_teacup", "s_catnap"], "windowrain", "A day in bed"],
  [["crown", "s_crown4"], ["s_flashes", "s_curtain", "camera"], "flashes", "Red carpet"],
  [["ocean", "s_bigwave"], ["bright", "s_palmtree", "s_sunburst"], "palmtree", "Day at the beach"],
  [["snow", "s_snow4"], ["s_bells4", "s_candles", "gift"], "snowman", "Snow day"],
  [["coins", "s_gem"], ["s_chain", "crown"], "gem", "All that glitters"],
  [["s_rockhorns", "s_guitarsolo", "s_amp"], ["fire", "s_pyro", "s_sparks"], "pyro", "Stadium rock"],
  [["hearts", "s_heartbeat"], ["phone", "letter"], "paperplane", "Love letter"],
  [["s_ravens", "ghost"], ["stars", "s_candles"], "ravens", "Dead of night"],
  [["up", "s_wings4"], ["stars", "dream"], "wings4", "Reach the sky"],
);
Combos.forEach((c) => (c[3] = c[3].replace(" + ", " and ").replace(/ [A-Z](?=[a-z])/g, (q) => q.toLowerCase())));
// which instrument is likely in which music

var litGlow = (s, E) => {
  let id = s.old && s.k < 0.5 ? s.old : s.now;
  return !!id && !E.landOn && !window.__songOwn && (Styles[id] || {}).tone === "light";
};
// A small picture of one sign (a heart, a note, a star) in one color. Dozens of them fly at a time, and drawing a letter means
// looking up fonts and styles every time, while a picture costs next to nothing.
var glyphPics = new Map();
var glyphArt = (sign, color, size) => {
  let z = Math.max(8, Math.ceil(size / 8) * 8),
    key = sign + color + z,
    c = glyphPics.get(key);
  if (c) return c;
  glyphPics.size > 160 && glyphPics.clear();
  c = document.createElement("canvas");
  c.width = c.height = z * 2;
  let g = c.getContext("2d");
  g.fillStyle = color;
  g.font = `${z}px "Apple Symbols", "Arial Unicode MS", sans-serif`;
  g.fillText(sign, z - z / 3, z + z / 3);
  glyphPics.set(key, c);
  return c;
};
var coinArt = (g, x, y, w, s, front) => {
  let el = (dx, dy, a, b) => (g.beginPath(), g.ellipse(x + dx, y + dy, Math.max(0.4, a), b, 0, 0, 6.3));
  g.globalCompositeOperation = "source-over";
  ((g.fillStyle = "#a8690c"), el(s * 0.12, 0, w, s), g.fill());
  ((g.fillStyle = front ? "#ffd452" : "#efb331"), el(0, 0, w, s), g.fill());
  ((g.strokeStyle = "#b57a10"), (g.lineWidth = Math.max(1, s * 0.11)), el(0, 0, w * 0.72, s * 0.72), g.stroke());
  ((g.fillStyle = "rgba(255,255,255,.8)"), el(-w * 0.36, -s * 0.42, w * 0.17, s * 0.13), g.fill());
  g.globalCompositeOperation = "lighter";
};
