// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Small pictures the themes share
// ---------- the eight themes the app always had, drawn anew ----------
// a person for the background of a theme
var personSvg = (g, x, y, s, pose, o = {}) =>
  Figures.man(
    g,
    {
      x,
      y,
      s,
      flip: o.flip,
      hair: o.hair || "short",
      wear: o.wear || "suit",
      ink: o.ink || "#171020",
      cloth: o.cloth,
      dye: o.dye,
      rim: o.rim,
      lite: o.lite !== false,
    },
    typeof pose === "string" ? Dancers.pose(Dancers.get(pose).slice(), o.pose || {}) : pose,
    o.mid,
  );
var svgBox = (w, h, body, cls = "") => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
var clockText = () => {
  let d = new Date();
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
};
var HEART_SVG = '<path d="M12 21C5 15.4 1.6 11.6 1.6 7.4A5.3 5.3 0 0 1 12 4.9a5.3 5.3 0 0 1 10.4 2.5C22.4 11.6 19 15.4 12 21Z"/>';
