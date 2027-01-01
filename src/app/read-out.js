// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// For people who listen to their screen: the show is a picture, so the line that is sung stands in a place where a screen reader finds it
var ReadOut = {
  el: null,
  was: "",
  on: () => Store("lyr_readout") === !0,
  tick() {
    let R = ReadOut;
    if (!R.on()) return void (R.el && (R.el.remove(), (R.el = null), (R.was = "")));
    if (!R.el) document.body.append((R.el = H("div.said79", { role: "log", "aria-live": "polite", "aria-label": "The line that is sung" })));
    // (in a game the words are the riddle)
    let L = nowInfo(),
      quiet = !L || Menu.isOpen || ((window.__prefs || {}).party || 0) > 2 || !(L.isPlaying && L.isPlaying()),
      line = null;
    if (quiet) return;
    for (let l of WholeText.lines(L)) if (l.t <= (L.re || 0) + 0.4) line = l;
    let id = line ? L.meta.track + "|" + line.t.toFixed(1) + line.text : "";
    if (id === R.was) return;
    R.was = id;
    line && R.el.replaceChildren(H("p", {}, Lrc.close(line.text)));
  },
  row: () =>
    settingRow(
      "Lines for a screen reader",
      "VoiceOver, NVDA, TalkBack and others read each line when it is sung.",
      segments(["Off", "On"], ReadOut.on() ? 1 : 0, (i) => (Store("lyr_readout", i ? !0 : null), ReadOut.tick(), Menu.again())),
    ),
};
setInterval(ReadOut.tick, 300);
