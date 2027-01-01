// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Phones and tablets: what fingers can do in the show, and a phone that you can feel
var Touch = {
  // a screen for fingers, with no mouse around
  is: !!window.matchMedia && matchMedia("(hover: none) and (pointer: coarse)").matches,
  OUT: ".bar4, .mn4, .hm4-lists, .syncbar, .tx76, .lc78, .ask5, .typebar, .rm7, .gap4, .name4, .f5, .play7, .play4, .tut4, input, select, button, a",
  on: () => Store("lyr_touch") !== !1,
  // may a finger do something to the show right now?
  free: (e) =>
    showOpen &&
    Touch.on() &&
    !Menu.isOpen &&
    !Finder.el &&
    !Packs.box &&
    !WholeText.el &&
    !LineCard.el &&
    ((window.__prefs || {}).party || 0) < 2 &&
    !!nowInfo() &&
    !(e.target.closest && e.target.closest(Touch.OUT)),
  // ----- a phone shakes a little. k: how strong, 0 to 1
  feel: () => !!navigator.vibrate && Store("lyr_buzz") !== !1,
  buzz(k, ms) {
    // (the motors of phones know only on and off, so a weak one is a short one)
    if (Touch.is && Touch.feel()) navigator.vibrate(Math.max(6, Math.min(160, Math.round(ms * (0.25 + k * 0.6)))));
  },
  say(x, y, text) {
    let e = document.body.appendChild(H("div.tap82", { style: { left: x + "px", top: y + "px" }, "aria-hidden": "true" }, text));
    setTimeout(() => e.remove(), 640);
  },
  time: (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`,
  // ----- one finger or two on the show
  now: null,
  last: { at: -1e4, x: 0, y: 0 },
  start(e) {
    let T = Touch,
      f = e.touches;
    if (f.length === 1) {
      T.now = null;
      if (!T.free(e)) return;
      let a = f[0];
      T.now = {
        x: a.clientX,
        y: a.clientY,
        lx: a.clientX,
        ly: a.clientY,
        at: performance.now(),
        awake: document.body.classList.contains("awake"),
      };
      T.now.hold = setTimeout(() => {
        if (!T.now || T.now.far) return;
        T.now.done = !0;
        T.buzz(0.6, 40);
        LineCard.open();
      }, 620);
    } else if (f.length === 2 && T.now) {
      clearTimeout(T.now.hold);
      T.now.pinch = Math.hypot(f[0].clientX - f[1].clientX, f[0].clientY - f[1].clientY);
      T.now.size = (window.__prefs || {}).scale || 100;
      T.now.done = !0;
    }
  },
  move(e) {
    let T = Touch,
      n = T.now,
      f = e.touches;
    if (!n) return;
    e.cancelable && e.preventDefault();
    if (n.pinch && f.length === 2) {
      let [, , lo, hi] = SLIDERS.find((x) => x[0] === "scale"),
        d = Math.hypot(f[0].clientX - f[1].clientX, f[0].clientY - f[1].clientY),
        size = Math.round(Math.max(lo, Math.min(hi, n.size * (d / n.pinch))) / 5) * 5;
      if (size !== ((window.__prefs || {}).scale || 100)) (setPref({ scale: size }), toast(`Text size ${size}%`));
      return;
    }
    n.lx = f[0].clientX;
    n.ly = f[0].clientY;
    if (Math.hypot(n.lx - n.x, n.ly - n.y) > 14) ((n.far = !0), clearTimeout(n.hold));
  },
  end(e) {
    let T = Touch,
      n = T.now;
    if (!n || e.touches.length) return;
    T.now = null;
    clearTimeout(n.hold);
    // (the browser would make a click of the mouse out of it as well)
    let eat = () => e.cancelable && e.preventDefault();
    if (e.type === "touchcancel") return;
    if (n.done) return eat();
    let dx = n.lx - n.x,
      dy = n.ly - n.y,
      t = performance.now(),
      L = nowInfo();
    if (n.far) {
      eat();
      if (t - n.at > 700 || !L) return;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        T.buzz(0.3, 30);
        T.say(innerWidth / 2, innerHeight / 2, dx < 0 ? "Next song" : "Song before");
        playerCommand(dx < 0 ? "next track" : "previous track");
      } else if (dy < -80 && Math.abs(dy) > Math.abs(dx) * 1.6) WholeText.open();
      else if (dy > 80 && Math.abs(dy) > Math.abs(dx) * 1.6)
        (T.buzz(0.3, 30), window.__lyr.surprise && window.__lyr.surprise(), toast("A new look"));
      return;
    }
    // twice on the same side: back or on. In the middle: play and pause
    if (t - T.last.at < 320 && Math.hypot(n.x - T.last.x, n.y - T.last.y) < 90 && L) {
      eat();
      T.last.at = -1e4;
      let side = n.x < innerWidth / 3 ? -1 : n.x > (innerWidth * 2) / 3 ? 1 : 0;
      T.buzz(0.3, 24);
      if (!side)
        return (T.say(n.x, n.y, clockPlaying() ? "Pause" : "Play"), void (L.playpause ? L.playpause() : playerCommand("playpause")));
      let to = Math.max(0, (L.re || 0) + side * 10);
      if (L.seek) (L.seek(to), T.say(n.x, n.y, `${side < 0 ? "\\u2212" : "+"}10 s`));
      return;
    }
    T.last = { at: t, x: n.x, y: n.y };
    eat();
    // once: the controls come, or go
    if (n.awake) (document.body.classList.remove("awake"), (syncBar.style.opacity = 0));
    else wakeUp();
  },
  // ----- the bike goes where the phone leans
  tilt: {
    on: () => Store("lyr_tilt") === !0,
    was: 0,
    turn(e) {
      let q = Touch.tilt,
        G = Arcade.G;
      if (!q.on() || !G || !G.playing || Arcade.d !== Arcade.list.ride) return;
      let a = ((screen.orientation && screen.orientation.angle) || 0) % 360,
        v = a === 90 ? e.beta : a === 270 ? -e.beta : a === 180 ? -e.gamma : e.gamma,
        side = v > 13 ? 1 : v < -13 ? -1 : Math.abs(v) < 7 ? 0 : q.was;
      if (side === q.was) return;
      // (from the left to the middle is one step to the right)
      let step = side - q.was;
      q.was = side;
      G.dev = "touch";
      for (let i = 0; i < Math.abs(step); i++) Arcade.act(step > 0 ? "right" : "left");
    },
  },
  rows: () =>
    Touch.is && [
      H("h2", {}, "Fingers"),
      settingRow(
        "Gestures in the show",
        "Tap twice to go back or on, swipe for another song, hold for a picture of the line.",
        segments(["On", "Off"], Touch.on() ? 0 : 1, (i) => (Store("lyr_touch", i ? !1 : null), Menu.again())),
      ),
      !!navigator.vibrate &&
        settingRow(
          "Feel it",
          "The phone taps along when you hit, cut or catch something.",
          segments(["On", "Off"], Touch.feel() ? 0 : 1, (i) => (Store("lyr_buzz", i ? !1 : null), Touch.buzz(0.6, 60), Menu.again())),
        ),
      "ondeviceorientation" in window &&
        settingRow(
          "Lean to steer",
          "In Night ride the bike follows the phone.",
          segments(["Off", "On"], Touch.tilt.on() ? 1 : 0, (i) => (Store("lyr_tilt", i ? !0 : null), Menu.again())),
        ),
    ],
};
Touch.is && document.documentElement.classList.add("touch82");
[
  ["touchstart", Touch.start],
  ["touchmove", Touch.move],
  ["touchend", Touch.end],
  ["touchcancel", Touch.end],
].forEach(([n, f]) => window.addEventListener(n, f, { passive: !1 }));
window.addEventListener("deviceorientation", Touch.tilt.turn);
var touchStyle = document.createElement("style");
touchStyle.textContent = include("styles/touch.css");
document.head.appendChild(touchStyle);
