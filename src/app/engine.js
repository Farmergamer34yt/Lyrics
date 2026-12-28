// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Which program draws the page on Linux, whether it uses the graphics card, and what helps when it does not
// ---------- the engine ----------
var Engine = {
  // { kind: "browser" or "own", name, way, used, chip, pick, browser, get }, if the shell has more than one engine
  info: () => (window.__shellInfo || {}).engine || null,
  // [name, megabytes, driver] for each card of this computer
  cards: () => (Engine.info() || {}).cards || (Sys.graphics || {}).cards || [],
  // the name of the card. The engine that comes with Linux desktops calls every card "Apple GPU"
  chip() {
    let e = Engine.info(),
      cards = Engine.cards();
    return (e && (e.chip || (cards.length === 1 && cards[0][0]))) || (Gfx.mem.t || {}).name;
  },
  // changes when something else draws, so the test of the graphics is made again
  stamp() {
    let e = Engine.info();
    return e ? [e.kind, e.name, e.way].join(" ") : "";
  },
  pick(kind) {
    toast("Lyrics starts again");
    setTimeout(() => Sys.engine(kind), 500);
  },
  trouble() {
    let e = Engine.info(),
      cards = Engine.cards(),
      closed = cards.some((c) => c[2] === "nvidia"),
      open = cards.find((c) => c[2] === "nouveau"),
      none = cards.length && cards.every((c) => !c[2]);
    if (!e || e.used !== false) return null;
    return {
      t: "The graphics card is not used. The processor draws everything, and that is slow at any size.",
      how: open
        ? `${open[0]} runs with the driver nouveau, which is slow for cards like this. Install the one from NVIDIA (Arch: sudo pacman -S nvidia-open) and start the computer again.`
        : none || !cards.length
          ? "No driver has taken the card. Install the one for it (NVIDIA: nvidia-open, all others: mesa) and start the computer again."
          : e.kind === "own" && e.browser
            ? `Set the engine below to ${e.browser}.`
            : e.kind === "own" && e.get
              ? `Install a browser that can draw it: ${e.get}. Lyrics finds it by itself at the next start.`
              : closed
                ? "After an update of the driver the computer has to start again. If it did, look whether nvidia_drm.modeset=1 is on (cat /sys/module/nvidia_drm/parameters/modeset says Y)."
                : "Install the newest driver for it (mesa) and start the computer again.",
    };
  },
  // the part of the page about graphics
  rows() {
    let e = Engine.info();
    if (!e) return null;
    let names = ["Auto", e.browser || "Browser", "Built in"],
      kinds = ["auto", "browser", "own"],
      by = e.used == null ? "" : e.used ? ", on the graphics card" : ", on the processor";
    return [
      H("h2", {}, "Engine"),
      settingRow(
        "What draws the show",
        `Now: ${e.name}${by}${e.way === "wayland" || e.way === "x11" ? ", through " + (e.way === "x11" ? "X11" : "Wayland") : ""}. Lyrics starts again when you change this. Settings and scores stay.`,
        e.browser
          ? segments(names, Math.max(0, kinds.indexOf(e.pick)), (i) => Engine.pick(kinds[i]))
          : button("Look for a browser", () => Engine.pick("auto")),
      ),
      !e.browser &&
        H(
          "p.hint5",
          {},
          "Chromium, Chrome, Brave, Edge or Vivaldi draw this two to four times as fast as the engine that comes with Linux desktops. When one of them is installed, Lyrics uses it by itself, in a window of its own." +
            (e.get ? ` To get one: ${e.get}` : ""),
        ),
      !e.browser && e.get && button("Copy the command", () => Sys.copy(e.get).then(() => toast("Copied. Paste it into a terminal"))),
    ];
  },
};
