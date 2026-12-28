// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The screen stays on while the words move, and the music can stop by itself in the evening
var Awake = {
  // 0: while the computer is plugged in, 1: always, 2: never
  mode: () => Store("lyr_awake") || 0,
  on: !1,
  lock: null,
  tick() {
    let S = window.__lyr,
      m = Awake.mode(),
      want = showOpen && !document.hidden && !!(S && S.isPlaying && S.isPlaying()) && (m === 1 || (m === 0 && !Gfx.battery()));
    // (a short pause between two songs is no reason to let go)
    want ? ((Awake.since = performance.now()), Awake.set(!0)) : Awake.on && performance.now() - (Awake.since || 0) > 2e4 && Awake.set(!1);
  },
  async set(on) {
    // (a browser lets go by itself when the page was hidden for a while)
    if (on === Awake.on && !(on && Awake.lock && Awake.lock.released)) return;
    Awake.on = on;
    try {
      if (Sys.awake) return void (await Sys.awake(on));
      if (!navigator.wakeLock) return;
      if (on) {
        let l = await navigator.wakeLock.request("screen");
        Awake.on ? (Awake.lock = l) : l.release();
      } else (Awake.lock && Awake.lock.release(), (Awake.lock = null));
    } catch {
      // (not allowed here, or not right now: the next look tries it again)
      Awake.on = !1;
    }
  },
  row: () =>
    settingRow(
      "Keep the screen on",
      "While a song plays and the show can be seen.",
      segments(["When plugged in", "Always", "Off"], Awake.mode(), (i) => (Store("lyr_awake", i || null), Awake.tick())),
    ),
};
setInterval(Awake.tick, 4e3);

// ----- the music stops after this song, or after a while
var Nap = {
  at: 0, // when
  song: "", // or: when this song is over
  CHOICES: ["Off", "After this song", "In 15 minutes", "In 30 minutes", "In 45 minutes", "In 1 hour", "In 2 hours"],
  MINUTES: [0, 0, 15, 30, 45, 60, 120],
  pick: 0,
  set(i) {
    let L = nowInfo();
    if (i === 1 && !L) return toast("Nothing is playing right now");
    Nap.pick = i;
    Nap.song = i === 1 ? L.nowKey : "";
    Nap.at = Nap.MINUTES[i] ? performance.now() + Nap.MINUTES[i] * 6e4 : 0;
    Nap.told = !1;
    toast(i ? "The music stops " + Nap.CHOICES[i][0].toLowerCase() + Nap.CHOICES[i].slice(1) : "The music goes on");
    clearInterval(Nap.timer);
    i && (Nap.timer = setInterval(Nap.tick, 250));
  },
  left: () => Math.max(0, Nap.at - performance.now()),
  words() {
    if (Nap.song) return "It stops when this song is over.";
    let m = Math.ceil(Nap.left() / 6e4);
    return Nap.at ? (m === 1 ? "Less than a minute to go." : m + " minutes to go.") : "Pauses the player. Good for the evening.";
  },
  tick() {
    let L = window.__lyr,
      plays = !!(L && L.isPlaying && L.isPlaying());
    if (Nap.song) {
      let over = L && L.nowKey !== Nap.song,
        end = L && L.dur > 20 && L.re > L.dur - 0.7;
      if (over || (end && plays)) Nap.stop(plays);
    } else {
      if (Nap.left() < 2e4 && !Nap.told)
        ((Nap.told = !0), plays && toast("The music stops in 20 seconds. Settings, Sound to keep it going"));
      Nap.left() || Nap.stop(plays);
    }
  },
  stop(plays) {
    clearInterval(Nap.timer);
    ((Nap.pick = 0), (Nap.at = 0), (Nap.song = ""));
    plays && playerCommand("playpause");
    toast("The music has stopped. Good night");
  },
  row: () =>
    settingRow(
      "Stop the music",
      Nap.words(),
      dropdown(Nap.CHOICES, Nap.pick, (i) => (Nap.set(i), setTimeout(Menu.again, 60))),
    ),
};

// ----- the whole screen: F or F11, or a double click where nothing is
var fullScreen = () => (Sys.can.web || !window.__shellInfo ? WebPlayer.window("full") : setWindow("full"));
window.addEventListener(
  "keydown",
  (e) => {
    if (e.repeat || window.__typing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || "")) return;
    // (in the browser F11 belongs to the browser. In the games F is one of the five lanes)
    if (e.key === "F11" ? Sys.can.web : e.key !== "f" || Menu.isOpen || !showOpen || ((window.__prefs || {}).party || 0) > 1) return;
    (e.preventDefault(), e.stopImmediatePropagation(), fullScreen());
  },
  !0,
);
