// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Opens and closes the show
var landCache = {};
// every layer glides past and starts again after the width of 16 by 9. So it has to be as wide as the window and once more
var landCopies = () => Math.max(2, Math.min(5, Math.ceil(innerWidth / innerHeight / (16 / 9) + 0.99)));
var Landscape = ({ mood: e, v: t, land: q }) => {
  let [n, setN] = React.useState(landCopies);
  React.useEffect(() => {
    let f = () => setN(landCopies());
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  let r = q ? "land " + q : e + t,
    o = e === "nostalgic" || e === "uplifting",
    i = e === "christmas" || e === "halloween",
    l = landCache[r] || (landCache[r] = q ? Lands[q].make() : i ? seasonLand(e, t) : t || o ? landB(e, t) : landA(e));
  return React.createElement(
    "div",
    {
      className: `land-bg land-${q || e + t}`,
      style: { background: l.sky },
    },
    React.createElement("svg", { className: "lstat", viewBox: "0 0 1600 900", preserveAspectRatio: "none" }, l.back),
    l.layers.map(([s, c], u) =>
      React.createElement(
        "div",
        { key: u, className: "ll", "data-f": s, style: { width: `calc(100vh * ${16 * n} / 9)` } },
        React.createElement(
          "svg",
          { viewBox: `0 0 ${1600 * n} 900`, preserveAspectRatio: "none" },
          Array.from({ length: n }, (_, i) => React.createElement("g", { key: i, transform: `translate(${1600 * i} 0)` }, c)),
        ),
      ),
    ),
    l.front && React.createElement("svg", { className: "lstat", viewBox: "0 0 1600 900", preserveAspectRatio: "none" }, l.front),
  );
};
var ShowGate = () => {
  let [e, t] = React.useState(!1);
  return (
    React.useEffect(() => {
      window.dispatchEvent(new CustomEvent("hud-lyrics-mode", { detail: e }));
    }, [e]),
    React.useEffect(() => {
      let n = () => t(!0),
        r = () => t(!1);
      return (
        window.addEventListener("hud-lyrics-open", n),
        window.addEventListener("hud-lyrics-close", r),
        () => {
          (window.removeEventListener("hud-lyrics-open", n), window.removeEventListener("hud-lyrics-close", r));
        }
      );
    }, []),
    React.useEffect(() => {
      if (!e) return;
      let n = document.hasFocus(),
        r = () => {
          n = !0;
        },
        o = () => {
          let i = {};
          try {
            i = JSON.parse(localStorage.getItem("hud_cfg")) || {};
          } catch {}
          n && i.lyricsBlur !== !1 && t(!1);
        };
      return (
        window.addEventListener("focus", r),
        window.addEventListener("blur", o),
        () => {
          (window.removeEventListener("focus", r), window.removeEventListener("blur", o));
        }
      );
    }, [e]),
    e ? React.createElement(Show, { close: () => t(!1) }) : null
  );
};
var Root = () => React.createElement(ShowGate, null);
