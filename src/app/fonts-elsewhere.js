// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Letters for computers that do not have the first choice
var AppleMusic = /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent);
// ---------- letters for systems that do not come with the fonts the looks were drawn with ----------
// (Windows, Linux, Android and Chromebooks. Fonts that are installed there are used first.)
{
  let F = [
    ["Avenir Next Condensed", "100 599", "barlow500"],
    ["Avenir Next Condensed", "600 749", "barlow700"],
    ["Avenir Next Condensed", "750 900", "barlow800"],
    ["Arial Narrow", "100 599", "barlow500"],
    ["Arial Narrow", "600 900", "barlow700"],
    ["Avenir Next", "200 900", "nunito-sans"],
    ["Avenir", "200 900", "nunito-sans"],
    ["Futura", "100 900", "jost"],
    ["Eurostile", "100 900", "jost"],
    ["Didot", "400 900", "bodoni-moda"],
    ["Bodoni 72", "400 900", "bodoni-moda"],
    ["Impact", "100 900", "anton"],
    ["Haettenschweiler", "100 900", "anton"],
    ["Menlo", "100 800", "jetbrains-mono"],
    ["SF Mono", "100 800", "jetbrains-mono"],
    ["Marker Felt", "100 900", "permanent-marker"],
    ["Bradley Hand", "100 900", "patrick-hand"],
    ["Chalkboard SE", "100 900", "patrick-hand"],
    ["Chalkduster", "100 900", "patrick-hand"],
    ["Snell Roundhand", "100 900", "great-vibes"],
    ["Savoye LET", "100 900", "great-vibes"],
    ["Arial Rounded MT Bold", "300 700", "fredoka"],
    ["Arial Black", "100 900", "archivo-black"],
    ["Georgia", "100 599", "baskerville400"],
    ["Georgia", "600 900", "baskerville700"],
  ];
  if (!AppleMusic) {
    let e = document.createElement("style");
    e.textContent = F.map(
      ([n, w, f]) =>
        `@font-face { font-family: "${n}"; font-weight: ${w}; font-display: swap; src: local("${n}"), url(fonts/any/${f}.woff2) format("woff2"); }`,
    ).join("\n");
    document.head.appendChild(e);
  }
}
