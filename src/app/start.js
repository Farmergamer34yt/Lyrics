// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What happens once at the start
var startUp = () => {
  (Bar.build(),
    GeneratorCard.build(),
    Home.build(),
    Webs.loop(),
    Links.start(),
    Accounts.start(),
    Browser.build(),
    Pad.start(),
    setWindow("state"),
    FirstRun());
  Sys.canTranslate().then(
    (r) => (Menu.canTranslate = r),
    () => {},
  );
  // (the installed browser version has shortcuts to some pages)
  let page = new URLSearchParams(location.search).get("open");
  page && setTimeout(() => ownKey(Menu.pages, page) && Menu.open(page), 900);
  // (the website shows the demo right away: play/?demo)
  let demo = new URLSearchParams(location.search).get("demo");
  demo != null && Sys.name === "web" && setTimeout(() => Demo.start(demo), 300);
  let t = 0;
  window.addEventListener("sync-song", () => {
    let np = Object.assign({}, window.__np);
    if (!np.title) return;
    GeneratorCard.start(np);
    Menu.again();
    // a song that ran for a few seconds joins the list on the home screen
    clearTimeout(t);
    t = setTimeout(() => (window.__np || {}).title === np.title && Past.add(window.__np, window.__lyr && window.__lyr.dur), 7e3);
  });
};
