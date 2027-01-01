// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What is different on Android: the button for back, the small window, what other apps share, and the access that shows what plays
var Droid = {
  is: Sys.name === "android",
  info: () => window.__shellInfo || {},
  // Android shows an app what plays only when the person has said yes on a page of the phone
  deaf: () => Droid.is && Droid.info().ears === !1,
  // since Android 13 there is one step more for apps that did not come out of a store
  strict: () => Droid.info().sdk >= 33,
  card: () =>
    H(
      "div.droid82",
      {},
      H("h2", {}, "One switch, and Lyrics follows your music"),
      H(
        "p",
        {},
        "It then sees which song plays in Spotify, YouTube Music or any other app. Android calls this access to notifications. Lyrics does not read them.",
      ),
      H(
        "div.row4",
        {},
        button("Switch it on", () => Sys.allow(), !0),
        button("It is greyed out", Droid.help),
      ),
    ),
  help() {
    ((Menu.tab9 = "If something is wrong"), Menu.open("Help"));
    toast("Look for: Android says the setting is restricted");
  },
  // back closes what is in front. Nothing in front: the app goes to the back
  back() {
    if (LineCard.el) return (LineCard.close(), !0);
    if (WholeText.el) return (WholeText.close(), !0);
    if (Finder.el) return (Finder.close(), !0);
    if (Menu.isOpen) return (Menu.close(), !0);
    if (((window.__prefs || {}).party || 0) > 1) return (setPref({ party: 0 }), !0);
    return !1;
  },
  // the bars of the system can be seen while there is something to read, and not while there is a show
  bars: null,
  tick() {
    let want = Menu.isOpen || !nowInfo();
    if (want === Droid.bars) return;
    Droid.bars = want;
    Sys.window(want ? "bars" : "nobars");
  },
  shared(text) {
    let l = Apps.link(String(text).match(/(https:\/\/open\.spotify\.com\/\S+|spotify:\w+:\w+)/)?.[0] || "");
    if (!l) return toast("Lyrics takes links from Spotify, and song files from friends");
    (Apps.playLink(l.u || l.uri), toast("Opening it in Spotify"));
  },
  page(p) {
    if (p === "Words") return WholeText.open();
    Menu.pages[p] && Menu.open(p);
  },
};
window.__back = Droid.back;
window.__sounds = () => !!(Sys.lent || Source.kind === "demo") && clockPlaying();
window.__small = (on) => {
  document.documentElement.classList.toggle("small82", !!on);
  window.__mode = on ? "mini" : "";
  on && (Menu.isOpen && Menu.close(), WholeText.close(), LineCard.close(), document.body.classList.remove("awake"));
};
window.__shared = Droid.shared;
window.__page = Droid.page;
Droid.is && setInterval(Droid.tick, 250);
// the access was given or taken away: the pages that talk about it are drawn again
Droid.is &&
  (() => {
    let old = window.__shell,
      was;
    window.__shell = (o) => {
      old(o);
      if (o.ears === was) return;
      was === !1 && o.ears && toast("Now Lyrics sees what plays. Start a song");
      was = o.ears;
      Home.on && Home.draw();
      Menu.isOpen && Menu.page === "Players" && Menu.again();
    };
  })();
