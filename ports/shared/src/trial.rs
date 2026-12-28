// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! `lyrics --try`: opens the real window, plays the demo for a few seconds, and says how well it goes. The machines that
//! build the app run it before every release, and it helps when somebody reports that the picture stutters.
use serde_json::Value;
use std::path::PathBuf;

/// Seconds until it is clear that the page will not answer any more.
pub const PATIENCE: u64 = 90;

pub fn wanted() -> bool {
    std::env::args().any(|a| a == "--try")
}

fn folder() -> PathBuf {
    std::env::temp_dir().join(format!("lyrics-try-{}", std::process::id()))
}

/// The trial has settings and a storage of its own, so it changes nothing for the app that is used every day.
pub fn prepare() {
    if wanted() && std::env::var_os("LYRICS_DATA").is_none() {
        std::env::set_var("LYRICS_DATA", folder());
    }
}

pub fn clean() {
    let _ = std::fs::remove_dir_all(folder());
}

/// What the page has measured, in plain words, and whether that is good enough to be called working.
pub fn words(v: &Value, seconds: f64) -> (String, bool) {
    let n = |k: &str| v.get(k).and_then(Value::as_f64).unwrap_or(0.0);
    let t = |k: &str| v.get(k).and_then(Value::as_str).unwrap_or("").to_string();
    // (WebKit gives everybody the same name)
    let card = Some(t("card")).filter(|c| !c.is_empty() && c != "Apple GPU").unwrap_or("the web view does not say".into());
    let good = n("pictures") > 20.0 && n("answers") > 0.0 && n("words") > 0.0;
    let news = match (n("asData"), n("asScripts")) {
        (a, _) if a > 0.0 => format!("as data, {:.2} ms each", n("newsTime")),
        (_, b) if b > 0.0 => format!("as scripts, {:.2} ms each", n("newsTime")),
        _ => "do not arrive".into(),
    };
    let text = format!(
        "Window:     open and ready after {seconds:.1} seconds\n\
         Drawn by:   {card}\n\
         Pictures:   {:.1} a second at {:.0} x {:.0}, graphics {}, one in twenty takes longer than {:.0} ms\n\
         Answers:    after {:.1} ms\n\
         Sound news: {news}\n\
         Show:       {}",
        n("rate"),
        n("width"),
        n("height"),
        t("level"),
        n("slow"),
        n("answers"),
        if n("words") > 0.0 { "the words of the demo are there" } else { "no words" },
    );
    (text, good)
}

/// Runs in the page. It is only added when the program was started for a trial.
pub const SCRIPT: &str = r##"
  addEventListener("load", async () => {
    const rest = (ms) => new Promise((r) => setTimeout(r, ms)),
      out = { pictures: 0, words: 0 };
    for (let i = 0; i < 200 && !window.__lyr; i++) await rest(50);
    out.start = Math.round(performance.now());
    send("ready");
    await rest(1200);
    const demo = [...document.querySelectorAll("button")].find((b) => b.textContent === "Play the demo");
    demo && demo.click();
    await rest(5000);
    const gaps = [];
    await new Promise((ok) => {
      let last = 0,
        end = performance.now() + 10000;
      const step = (t) => {
        last && gaps.push(t - last);
        last = t;
        performance.now() < end ? requestAnimationFrame(step) : ok();
      };
      requestAnimationFrame(step);
      setTimeout(ok, 14000);
    });
    out.pictures = gaps.length;
    out.rate = gaps.length ? (1000 * gaps.length) / gaps.reduce((a, b) => a + b, 0) : 0;
    out.slow = gaps.slice().sort((a, b) => a - b)[Math.floor(gaps.length * 0.95)] || 0;
    out.width = innerWidth * devicePixelRatio;
    out.height = innerHeight * devicePixelRatio;
    out.level = document.documentElement.dataset.gfx || document.body.dataset.gfx || "auto";
    out.words = document.querySelectorAll("#w .ls span, #w .ls canvas").length;
    const asked = [];
    for (let i = 0; i < 40; i++) {
      const t = performance.now();
      await send("clock");
      asked.push(performance.now() - t);
    }
    out.answers = Math.max(0.01, asked.sort((a, b) => a - b)[20]);
    const hear = window.__audioIn;
    window.__audioIn = (o) => {
      news.last = performance.now();
      news.scripts++;
      hear && hear(o);
    };
    // a hundred pieces of news in a row: which way do they come, and how long does one take?
    const from = [news.data, news.scripts],
      t = performance.now();
    await send("echo", { n: 100 });
    for (let i = 0; i < 100 && news.scripts - from[1] < 100; i++) await rest(5);
    out.asData = news.data - from[0];
    // (what comes as data goes through the same function)
    out.asScripts = news.scripts - from[1] - out.asData;
    out.newsTime = (news.last - t) / 100;
    try {
      const gl = document.createElement("canvas").getContext("webgl"),
        x = gl && gl.getExtension("WEBGL_debug_renderer_info");
      out.card = gl ? String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : "the processor (no WebGL)";
    } catch (e) {}
    send("tried", out);
  });
"##;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn says_what_is_wrong() {
        let v = serde_json::json!({ "pictures": 600, "rate": 60.0, "slow": 17, "width": 1280, "height": 720, "level": "high", "answers": 0.4, "words": 40, "asData": 100, "newsTime": 0.05, "card": "Card" });
        let (t, good) = words(&v, 1.0);
        assert!(good && t.contains("60.0 a second at 1280 x 720") && t.contains("as data"));
        assert!(!words(&Value::Null, 1.0).1);
    }
}
