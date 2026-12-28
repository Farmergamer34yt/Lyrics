// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Every choice in the settings
var Options = {
  chaos: ["Off", "On"],
  party: ["Off", "Finish the lyric", "Hit the beat", "Fill the gaps", "Name that song", "Cut the words", "Night ride", "Word tower", "Orbit"],
  calm: ["Calm in games", "Everything", "Always calm"],
  turns: ["Often", "Now and then", "Every line", "Off"],
  players: ["Alone", "Together"],
  viz: ["Auto", "Off", "Ring", "Ridges", "Ribbons", "Orb"],
  crowd: ["Auto", "Off", "Always"],
  drops: ["On", "Off"],
  moves: ["On", "Off"],
  songs: ["On", "Off"],
  flow: ["Mix", "Shots only", "Scenes only"],
  piece: ["Auto", "Stairs", "Road trip", "Skywriter", "Night train", "Balloons", "Comet", "Sleigh", "Witch", "Rollercoaster", "Surf"],
  backdrop: ["Auto", "Shaders", "Landscapes"],
  quality: ["Auto", "Ultra", "Medium", "Low", "Potato", "High", "Extreme", "Custom"],
  text: ["Readable", "Glowy"],
  mood: ["Auto", "Hyper", "Melancholy", "Dreamy", "Romantic", "Fierce", "Chill", "Nostalgic", "Uplifting", "Christmas", "Halloween"],
  atmo: ["On", "Off"],
  grade: ["Auto", "Off"],
  extras: ["On", "Off"],
  translate: ["Off", "English", "Romanized", "Both"],
  keywords: ["On", "Off"],
  dressing: ["Auto", "Off", "Lasers", "Equalizer", "Spotlights", "Orbit", "Everything"],
  scene: ["Auto", "Tunnel", "Liquid", "Sunset", "Warp", "Kaleido", "Galaxy", "Lava", "City", "Rainy", "Clouds"],
  look: ["Auto", "Neon", "Chrome", "Fire", "Rainbow", "3D", "Holo", "Clean", "Gold", "Ice", "Ink", "Outline", "Pastel", "Elegant"],
  enter: ["Auto", "Slam", "Flip", "Scatter", "Stretch", "Spin", "Drop", "Glitch", "Swing", "Blur", "Type"],
  motion: ["Auto", "Still", "Wave", "Bounce", "Jitter", "Float"],
  leave: ["Auto", "Zoom", "Explode", "Fall", "Melt"],
  particles: ["Auto", "Off", "Confetti", "Hearts", "Snow", "Embers", "Bubbles"],
  colors: ["Album", "Vapor", "Toxic", "Dusk", "Ice", "Mono", "My hue"],
  font: ["Auto", "Condensed", "Futura", "System", "Didot", "Marker"],
  tape: ["Off", "VHS"],
  bars: ["On", "Off"],
  genre: ["Auto", "Off"],
  arc: ["On", "Off"],
};
// visualizers of mods, by the number of their choice minus one: { draw(canvas, bands), and what they fit }
var Visualizers = {};
var SLIDERS = [
  ["scale", "Text size", 50, 170],
  ["power", "Impact", 0, 200],
  ["speed", "Speed", 10, 300],
  ["hue", "My hue", 0, 360],
];
var PALETTES = [
  null,
  [
    [1, 0.44, 0.81],
    [0.35, 0.9, 1],
    [0.73, 0.52, 1],
  ],
  [
    [0.7, 1, 0.1],
    [0, 1, 0.6],
    [1, 1, 0.2],
  ],
  [
    [1, 0.4, 0.2],
    [1, 0.75, 0.2],
    [0.9, 0.15, 0.45],
  ],
  [
    [0.6, 0.85, 1],
    [0.25, 0.5, 1],
    [0.9, 0.97, 1],
  ],
  [
    [1, 1, 1],
    [0.6, 0.6, 0.6],
    [0.85, 0.85, 0.85],
  ],
];
var hueToRgb = (e) =>
  [0, 8, 4].map((t) => {
    let n = (t + e / 30) % 12;
    return 0.6 - 0.4 * Math.max(-1, Math.min(n - 3, 9 - n, 1));
  });
var optionName = (e, t) => Options[e][t].toLowerCase();
var OPTION_TITLES = {
  viz: "visualizer",
  drops: "chorus drops",
  moves: "word moves",
  songs: "song specials",
  party: "party game",
  calm: "effects while playing",
  turns: "line transitions",
  atmo: "atmosphere",
  tape: "retro",
  dressing: "stage fx",
  keywords: "word fx",
};
