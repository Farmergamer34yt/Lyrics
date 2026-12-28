// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Small helpers for words, and the oldest styles of the show
var showCss = include("styles/show.css");
var toNumber = (e) => parseFloat(String(e || 0).replace(",", ".")) || 0;
var HOLD_WORDS = new Set(
  "yeah yeh ya yah oh ooh ohh ah ahh aah whoa woah woo ay ayy eh hey baby love go so no high sky night fly cry why away you me na la da uh ooo ho \uC624 \uC608 \uC544 \uC57C \uC6CC \uC6B0".split(
    " ",
  ),
);
var endSound = (e) => {
  let t = String(e)
    .toLowerCase()
    .replace(/[^a-z\u00c0-\uffff]/g, "");
  return /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]$/.test(t)
    ? "~"
    : /[aeiouy]h$/.test(t)
      ? "h"
      : /[aeiouy]$/.test(t) || /[mnlr]$/.test(t)
        ? t.slice(-1)
        : "";
};
var MOOD_NUMBER = {
  melancholy: 4,
  dreamy: 3,
  chill: 2,
  hyper: 0,
  fierce: 5,
  romantic: 1,
  nostalgic: 2,
  uplifting: 1,
  christmas: 3,
  halloween: 5,
};
var CAR_COLORS = {
  lamborghini: "#ffc400",
  lambo: "#ffc400",
  lambos: "#ffc400",
  ferrari: "#ff1e1e",
  ferraris: "#ff1e1e",
  bugatti: "#1d6bff",
  mclaren: "#ff8000",
  porsche: "#c9ccd2",
  rolls: "#1a1a1a",
  royce: "#1a1a1a",
  bentley: "#0f3d2e",
  maybach: "#222",
  aston: "#0d5c46",
  koenigsegg: "#f2f2f2",
  pagani: "#6a00ff",
  maserati: "#1b2a6b",
  supercar: "#ff2d55",
  람보르기니: "#ffc400",
  페라리: "#ff1e1e",
  포르쉐: "#c9ccd2",
  벤틀리: "#0f3d2e",
  tesla: "#e8e8e8",
  bmw: "#1c69d4",
  benz: "#bfc4cc",
  mercedes: "#bfc4cc",
  audi: "#9aa0a8",
  toyota: "#d71920",
  honda: "#c8102e",
  jeep: "#4b5320",
  ford: "#1f3d7a",
  chevy: "#d4a017",
};
var BALLOON_COLORS = ["#ff5fa2", "#2de2c8", "#ffd23f", "#7b5cff", "#ff8a3d"];
var Props = {
  police: () => '<i class="pl l"></i><i class="pl r"></i>',
  camera: () => '<div class="snap"></div><div class="pola"><canvas class="ph" width="480" height="340"></canvas><b class="cap"></b></div>',
  heartbreak: () =>
    '<div class="hb"><svg viewBox="0 0 200 180"><path class="h1" d="M100 170C40 120 0 90 0 50C0 20 25 0 52 0C75 0 92 14 100 30L88 60L108 85L90 115L104 140Z" fill="#ff3b6b"/><path class="h2" d="M100 30C108 14 125 0 148 0C175 0 200 20 200 50C200 90 160 120 100 170L104 140L90 115L108 85L88 60Z" fill="#ff3b6b"/></svg></div>',
};
var PROP_TIME = {
  police: 2600,
  camera: 3200,
  heartbreak: 2800,
};
var propsCss = include("styles/props.css");
if (typeof document < "u" && !document.getElementById("hud-props-css")) {
  let e = document.createElement("style");
  ((e.id = "hud-props-css"), (e.textContent = propsCss), document.head.appendChild(e));
}
