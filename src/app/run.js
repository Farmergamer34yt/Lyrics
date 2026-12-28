// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Starts everything
var rootBox = document.createElement("div");
rootBox.id = "w";
document.body.appendChild(rootBox);
var Sound = (window.__audio = { on: !1, at: 0, beatAt: 0, bpm: 0, bass: 0, level: 0, spec: null, drop: 0 });
let heardAt = 0; // when the window around the page has heard something for the last time
window.__audioIn = (e) => {
  let t = performance.now();
  // a song out of a pack is played by the page, and the window hears it as well: one of them is enough
  if (e.own && (Sys.lent || Demo.on) && t - heardAt < 1500) return;
  if (!e.own && e.on) heardAt = t;
  ((Sound.on = !!e.on),
    (Sound.at = t),
    (Sound.bpm = e.bpm),
    (Sound.bass = e.bass),
    (Sound.level = e.level),
    (Sound.spec = e.spec),
    e.beatAge >= 0 && (Sound.beatAt = t - e.beatAge),
    e.drop && (Sound.drop = e.drop),
    (Sound.raw = e.raw));
};
window.__power = (e) => {
  Gfx.power(!!e);
  window.__hudFeed = { mac: { batt: { ac: !!e } } };
};
var showOpen = !1;
window.__show = () => {
  ((showOpen = !0), (window.__showing = !0), window.dispatchEvent(new CustomEvent("hud-lyrics-open")));
};
window.__hide = () => {
  ((showOpen = !1), (window.__showing = !1), window.dispatchEvent(new CustomEvent("hud-lyrics-close")));
};
let showWasOpen = !1;
window.addEventListener("hud-lyrics-mode", (e) => {
  e.detail ? (showWasOpen = !0) : showOpen && showWasOpen && ((showWasOpen = !1), (showOpen = !1), setWindow("hide"));
});
window.__g5 = Gfx;
// (only for the tests: nothing on the page may reach the computer through the back door)
window.__LYRICS_TEST && (window.__s5 = Sys);
window.__b5 = () => ({
  mode: Band.mode(),
  cast: Band.cast().map((c) => [c.dance ? "dance" : c.k, +c.a.toFixed(2), Math.round(c.cx), Math.round(c.cy), Math.round(c.ch)]),
  tag: Band.names(),
  n: Ears.count(),
  lv: Gfx.level,
  fps: Math.round(Gfx.fps),
  busy: +Gfx.busy.toFixed(1),
  sc: +Gfx.scale.toFixed(2),
  gk: (window.__lyr || {}).gk,
});
Mods.start().then(() => setTimeout(Packs.inbox, 1500));
(0, ReactDOM.createRoot)(rootBox).render(ReactNS.createElement(Root));
// open the show once the page is really listening, however busy the computer is
(function go(n) {
  setTimeout(() => (n && !showOpen) || window.__lyr || (window.__show(), n < 150 && go(n + 1)), n ? 200 : 60);
})(0);
