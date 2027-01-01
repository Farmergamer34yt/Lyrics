// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Wakes the controls when the mouse moves, and the opening title
var awakeTimer, edgeTimer;
var wakeUp = (e) => {
  // The mouse steers some games. There the bar comes when it rests at the lower edge, and in every break
  let L = e && document.querySelector(".play7:not(.done7), .play4 .box4.on") && nowInfo();
  if (L && L.meta.state === "playing" && !e.target.closest?.(".bar4")) {
    let edge = e.clientY > innerHeight - 8 && !e.buttons;
    if (edge) edgeTimer = edgeTimer || setTimeout(wakeUp, 260);
    else edgeTimer = clearTimeout(edgeTimer) || 0;
    return;
  }
  edgeTimer = 0;
  showOpen &&
    (syncBarSay(),
    (syncBar.style.opacity = 1),
    document.body.classList.add("awake"),
    clearTimeout(awakeTimer),
    (awakeTimer = setTimeout(
      () => {
        (document.querySelector(".bar4:hover") || document.body.classList.remove("awake"),
          syncBar.matches(":hover") || syncBar.classList.contains("open") || (syncBar.style.opacity = 0));
      },
      Touch.is ? 4200 : 2500,
    )));
};
window.addEventListener("mousemove", wakeUp);
window.addEventListener("sync-song", () => SYNC.onState());
window.addEventListener("sync-song-set", () => SYNC.onState());
SYNC.onState();
window.addEventListener("keydown", (e) => {
  (e.key === "\\" || e.key === "|") &&
    !window.__typing &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.repeat &&
    showOpen &&
    (e.key === "|"
      ? (SYNC.redo(), toast("Listening to this song again"))
      : (SYNC.toggle(), toast(SYNC.state().auto ? "Auto sync is on" : "Auto sync is off")));
  !window.__syncKey ||
    window.__typing ||
    (e.key !== "[" && e.key !== "]") ||
    (setOffset(window.__syncKey, offsetFor(window.__syncKey) + (e.key === "]" ? 0.1 : -0.1)),
    ((v) => toast(Math.abs(v) < 0.05 ? "Words right on time" : `Words ${Math.abs(v).toFixed(1)} s ${v > 0 ? "earlier" : "later"}`))(
      offsetFor(window.__syncKey),
    ));
});
var barStyle = document.createElement("style");
barStyle.textContent = include("styles/bar.css");
document.head.appendChild(barStyle);
var splash = document.createElement("div");
splash.className = "splash";
splash.innerHTML = '<div class="nm kf4">Lyrics</div><div class="sub">Turns the music you play into a show of words</div>';
document.body.appendChild(splash);
setTimeout(() => {
  ((splash.style.opacity = 0), setTimeout(() => splash.remove(), 1e3));
}, 1700);
window.addEventListener(
  "keydown",
  (e) => {
    e.key === "Escape" &&
      window.__mode === "cover" &&
      !window.__typing &&
      !document.body.classList.contains("f5set") && // (it closes the settings of the game first)
      (e.stopImmediatePropagation(), e.preventDefault(), setWindow("windowed"));
  },
  !0,
);
var seekStyle = document.createElement("style");
seekStyle.textContent = include("styles/seek.css");
document.head.appendChild(seekStyle);
startUp();
