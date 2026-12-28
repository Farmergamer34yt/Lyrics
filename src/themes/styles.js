// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The styles of the themes
{
  let e = document.createElement("style");
  e.id = "css6";
  e.textContent = include("themes/*.css", "styles/opening.css");
  (document.head || document.documentElement).appendChild(e);
}
