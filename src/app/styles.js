// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Puts the styles on the page
try {
  let e = JSON.parse(localStorage.getItem("hud_cfg") || "{}");
  ((e.lyricsBlur = !1), localStorage.setItem("hud_cfg", JSON.stringify(e)));
} catch {}
var baseRules = showCss;
var baseFrames = [];
baseRules = baseRules.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, (e) => (baseFrames.push(e), ""));
var baseStyle = document.createElement("style");
baseStyle.textContent =
  "#w {" +
  baseRules +
  `}
` +
  baseFrames.join(`
`) +
  `
html,body{margin:0;background:#000;overflow:hidden;cursor:default}
#w{position:fixed;inset:0}`;
document.head.appendChild(baseStyle);
var polishCss = document.createElement("style");
polishCss.textContent = include("styles/look.css");
polishCss.textContent += include("styles/videos.css");
polishCss.textContent += include("styles/fixes.css");
polishCss.textContent += include("styles/hit-the-beat.css", "styles/players.css");
document.head.appendChild(polishCss);
var screenCss = document.createElement("style");
screenCss.textContent = include("styles/letterings.css");
screenCss.textContent += include("styles/screens.css", "styles/arcade.css", "styles/mods.css", "styles/interface.css");
document.head.appendChild(screenCss);
var extraFonts = document.createElement("style");
extraFonts.textContent = ``;
document.head.appendChild(extraFonts);
