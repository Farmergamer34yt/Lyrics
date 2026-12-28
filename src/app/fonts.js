// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Loads the letters one after the other
// ---------- letters, from files ----------
{
  let e = document.createElement("style");
  e.id = "fonts6";
  e.textContent = include("styles/fonts.css");
  document.head.appendChild(e);
  // once the picture stands they are fetched one after the other, so that no line has to wait for its letters
  let l = [
      "Bangers",
      "Bungee",
      "Caveat",
      "Chonburi",
      "Creepster",
      "Fredoka",
      "Kanit",
      "Knewave",
      "LX Blackletter",
      "LX Cinema",
      "LX Classic",
      "LX Deco",
      "LX Disco",
      "LX Folk",
      "LX Groovy",
      "LX Luxe",
      "LX Marker",
      "LX Modern",
      "LX Poster",
      "LX Scifi",
      "LX Script",
      "LX Stencil",
      "LX Terminal",
      "LX Typewriter",
      "LX Western",
      "Lilita One",
      "Pixelify Sans",
      "Righteous",
      "Sedgwick Ave Display",
      "Tilt Neon",
    ],
    go = () => {
      let n = l.shift();
      n &&
        document.fonts &&
        document.fonts.load(`400 40px "${n}"`, "Ag").then(
          () => setTimeout(go, 60),
          () => setTimeout(go, 60),
        );
    };
  setTimeout(go, 1800);
}
