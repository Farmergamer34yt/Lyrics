// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// End card, what to draw in instrumental breaks, and small helpers
var RIDE_KINDS = [
  "car_fancy",
  "car_reg",
  "car_silly",
  "train",
  "heli",
  "ufo",
  "moto",
  "jet",
  "boat",
  "rocket",
  "police",
  "camera",
  "heartbreak",
  "fireworks",
  "hearts",
  "stars",
  "fire",
  "snow",
  "coins",
  "flowers",
  "butterfly",
  "ocean",
  "crown",
  "thunder",
  "bubbles",
  "angel",
  "candy",
  "bells",
  "rain",
  "glitch",
  "boom",
  "speed",
  "dance",
  "up",
  "dream",
  "fall",
  "wings",
  "orbit",
  "gust",
  "shout",
  "mirror",
];
var PAINT_COLORS = ["#ffc400", "#ff1e1e", "#1d6bff", "#ff8000", "#c9ccd2", "#6a00ff", "#00c2a8"];
var recap = (st) => {
  let top = Object.keys(st.fx)
    .filter((k) => !k.startsWith("c:") && k !== "hey")
    .sort((x, y) => st.fx[y] - st.fx[x])[0];
  return [
    st.game && [st.game.score.toLocaleString("en-US"), "score"],
    st.game && [grade(st.game), Math.round((100 * st.game.hit) / Math.max(1, st.game.seen)) + "% on beat"],
    [st.words, "words sung"],
    window.__songOwn && st.burns && [st.burns, st.burns > 1 ? "burns" : "burn"],
    window.__songOwn && st.show && st.show,
    window.__songOwn && st.bounty && ["$" + Math.round(st.bounty / 1e6) + "M", "final bounty"],
    st.combos && [st.combos, st.combos > 1 ? "combos" : "combo"],
    st.rides && [st.rides, st.rides > 1 ? "rides called" : "ride called"],
    !st.game && top && [st.fx[top] + "\u00d7", NICE[top] || top],
    Finds.all.length && [Finds.got.size + "/" + Finds.all.length, st.finds ? st.finds + " new found" : "effects found"],
  ].filter(Boolean);
};
var grade = (g) => {
  let k = (g.hit + g.perfect * 0.5) / Math.max(1, g.seen * 1.5);
  return k > 0.9 ? "S" : k > 0.75 ? "A" : k > 0.55 ? "B" : k > 0.35 ? "C" : "D";
};
var NICE = {
  car_fancy: "supercars",
  car_reg: "cars",
  car_silly: "clown cars",
  up: "flying high",
  fall: "falling",
  boat: "yachts",
};
var BREAK_KINDS = ["eq", "rings", "vinyl", "orbit", "wave", "tunnel"];
var BreakVisual = ({ kind: e, bt: t, len: n, next: r, art: o, from: i, now: l }) => {
  let s = React.useMemo(() => Math.max(0, Math.min(n, l() - i)), []),
    c = { "--bt": t + "s", "--len": n + "s", "--nd": n - 2.6 - s + "s", "--bd0": -s + "s" },
    u = null;
  return (
    e === "eq"
      ? (u = React.createElement(
          "div",
          { className: "eq" },
          Array.from({ length: 28 }, (m, g) =>
            React.createElement("i", {
              key: g,
              style: { "--k": (g * 7) % 28, "--h": (0.35 + 0.65 * Math.abs(Math.sin(g * 0.55 + 1))).toFixed(2) },
            }),
          ),
        ))
      : e === "rings"
        ? (u = Array.from({ length: 4 }, (m, g) => React.createElement("i", { key: g, style: { "--k": g } })))
        : e === "vinyl"
          ? (u = React.createElement(
              React.Fragment,
              null,
              React.createElement(
                "div",
                { className: "rec" },
                o ? React.createElement("img", { src: o, alt: "" }) : React.createElement("span", null),
              ),
              React.createElement("div", { className: "arm" }),
            ))
          : e === "orbit"
            ? (u = React.createElement(
                React.Fragment,
                null,
                [22, 34, 46].map((m, g) =>
                  React.createElement(
                    "div",
                    {
                      key: g,
                      className: "o",
                      style: {
                        width: m + "vh",
                        height: m + "vh",
                        margin: -m / 2 + "vh",
                        animationDuration: t * (4 + g * 3) + "s",
                        animationDirection: g % 2 ? "reverse" : "normal",
                      },
                    },
                    React.createElement("b", null),
                    React.createElement("b", null),
                  ),
                ),
                React.createElement("div", { className: "core" }),
              ))
            : e === "wave"
              ? (u = React.createElement(
                  "svg",
                  { viewBox: "0 0 2000 400", preserveAspectRatio: "none" },
                  ["var(--a)", "var(--b)", "var(--c)"].map((m, g) =>
                    React.createElement("path", {
                      key: g,
                      style: { color: m, stroke: m, opacity: 0.85 - g * 0.2 },
                      d: Array.from(
                        { length: 81 },
                        (w, k) => `${k ? "L" : "M"}${k * 25} ${200 + Math.sin(k * 0.5 + g) * (120 - g * 30) * Math.sin(k * 0.125)}`,
                      ).join(" "),
                    }),
                  ),
                ))
              : (u = Array.from({ length: 6 }, (m, g) => React.createElement("i", { key: g, style: { "--k": g } }))),
    React.createElement(
      "div",
      { className: `brk brk-${e}`, style: c },
      u,
      React.createElement("div", { className: "tag" }, "INSTRUMENTAL"),
      React.createElement("div", { className: "bar" }, React.createElement("i", null)),
      r && React.createElement("div", { className: "nxt" }, r),
    )
  );
};
var HOLD_STYLES = ["swell", "wave", "vibrato", "shine"];
var bareWord = (e) =>
  String(e)
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\uffff]/g, "");
// "playpause", "next track", "previous track" or "set player position to 12.5"
var playerCommand = (e) => {
  let m = /position to ([\d.]+)/.exec(e);
  return (
    Source.send(e) ||
    Sys.player(m ? { do: "seek", to: +m[1] } : { do: /next/.test(e) ? "next" : /prev/.test(e) ? "previous" : e }, window.__player)
  );
};
// Back to the song before. Players start the one that is on over again when it has run for a few seconds, so it goes to its beginning first
var songBefore = () => {
  playerCommand("set player position to 0");
  setTimeout(() => playerCommand("previous track"), 350);
};
var readPrefs = (e, t) => {
  try {
    return Object.assign({}, t, JSON.parse(localStorage.getItem(e)));
  } catch {
    return t;
  }
};
