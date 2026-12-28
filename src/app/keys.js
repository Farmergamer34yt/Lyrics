// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Keys of the show and the menu
// keys: M opens the menu; while it is open nothing else listens
window.addEventListener(
  "keydown",
  (e) => {
    if (window.__typing || e.metaKey || e.ctrlKey || e.altKey) return;
    let field = /^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName || "");
    if (Menu.isOpen) {
      // (a text box gets its keys; the menu itself keeps them from the show)
      if (field && e.key !== "Escape") return;
      e.stopImmediatePropagation();
      if (e.key === "Escape" || ((e.key === "m" || e.key === "M") && !field)) return (e.preventDefault(), Menu.close());
      if (
        !field &&
        (e.key === "ArrowDown" || e.key === "ArrowUp") &&
        (document.activeElement === Menu.el || Menu.nav.includes(document.activeElement))
      ) {
        e.preventDefault();
        let i = Menu.nav.findIndex((b) => b.classList.contains("cur")) + (e.key === "ArrowDown" ? 1 : -1),
          b = Menu.nav[(i + Menu.nav.length) % Menu.nav.length];
        (b.focus(), b.click());
      }
      return;
    }
    // the arrows go through the song and change the size of the words
    let L = !field && showOpen && !Finder.el && !Packs.box && ((window.__prefs || {}).party || 0) < 2 && nowInfo(),
      eat = () => (e.preventDefault(), e.stopImmediatePropagation());
    if (L && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      let way = e.key === "ArrowRight" ? 1 : -1;
      eat();
      if (e.shiftKey) return e.repeat || playerCommand(way > 0 ? "next track" : "previous track");
      let to = Math.max(0, (L.re || 0) + way * 5);
      return void (L.seek && (L.seek(to), toast(`${Math.floor(to / 60)}:${String(Math.floor(to % 60)).padStart(2, "0")}`)));
    }
    if (L && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      let [, , lo, hi] = SLIDERS.find((x) => x[0] === "scale"),
        size = Math.max(lo, Math.min(hi, ((window.__prefs || {}).scale || 100) + (e.key === "ArrowUp" ? 5 : -5)));
      return (eat(), setPref({ scale: size }), toast(`Text size ${size}%`));
    }
    if ((e.key === "m" || e.key === "M") && !e.repeat && !field && ((window.__prefs || {}).party || 0) < 2)
      (e.preventDefault(), e.stopImmediatePropagation(), Menu.open());
  },
  !0,
);
// what the Mac window can do; the shell tells it on start and after every change
window.__shell = (o) => ((window.__shellInfo = o), Menu.isOpen && Menu.page === "Settings" && Menu.show(!0));
window.__menu = (p) => Menu.open(p);
