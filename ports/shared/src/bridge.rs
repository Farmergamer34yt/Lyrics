// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! How the page and this program talk to each other (docs/PORTING.md describes the same thing from the side of the page).
//!
//! The page sends `{ k, id, op, d }` and gets an answer with the same id. `k` is a key that is made up at every start.
//! It is handed to the page once, inside of a script that runs before anything else, and only the app itself keeps it.
//! Code of a mod runs in the same page, but it never sees the key, so nothing it sends is listened to.
use serde_json::Value;

/// What this program answers. The page takes care of everything that is not in this list.
pub const OPS: &[&str] = &[
    "now", "player", "players", "services", "openApp", "playLink", "door", "clock", "forget", "heard", "listen", "drop", "open", "copy", "paste",
    "window", "give", "inbox", "files", "update", "awake",
];

pub struct Call {
    pub id: u64,
    pub op: String,
    pub d: Value,
}

pub fn key() -> String {
    let mut b = [0u8; 24];
    getrandom::fill(&mut b).expect("random numbers from the system");
    b.iter().map(|x| format!("{x:02x}")).collect()
}

/// A text as JavaScript, safe to put into a script.
pub fn js(v: &str) -> String {
    Value::from(v).to_string().replace('\u{2028}', "\\u2028").replace('\u{2029}', "\\u2029").replace("</", "<\\/")
}

/// What a port may add to the start of the page.
#[derive(Default, Clone)]
pub struct Extra {
    /// the page reports as soon as it has drawn some pictures
    pub watch: bool,
    /// the page hands over what it stores after every change, because it can move to another engine
    pub keep: bool,
    /// questions that the page answers better by itself here
    pub not: Vec<&'static str>,
    /// it came out of a store, and that looks after new versions
    pub store: bool,
    /// a trial: the page measures itself and reports (`trial.rs`)
    pub tries: bool,
    /// what it had stored in the other engine. It replaces what is there, once per start of the program
    pub stored: Option<Value>,
}

/// Runs in the page before the app does.
pub fn start_script(key: &str, name: &str, host: &str, graphics: &Value, extra: &Extra) -> String {
    let ops = Value::from(OPS.iter().copied().filter(|o| !extra.not.contains(o)).collect::<Vec<_>>()).to_string();
    let safe = |v: &Value| v.to_string().replace("</", "<\\/").replace('\u{2028}', "\\u2028").replace('\u{2029}', "\\u2029");
    format!(
        r#"(() => {{
  if (window.top !== window || location.host !== {host}) return;
  const key = {key},
    post = window.ipc.postMessage.bind(window.ipc),
    text = JSON.stringify,
    waiting = new Map();
  let n = 0;
  const send = (op, d) => new Promise((ok, no) => {{
    const id = ++n;
    waiting.set(id, [ok, no]);
    post(text({{ k: key, id, op, d: d || {{}} }}));
  }});
  Object.defineProperty(window, "__lyricsReply", {{
    value(id, good, v) {{
      const w = waiting.get(id);
      if (!w) return;
      waiting.delete(id);
      good ? w[0](v) : w[1](Error(String(v)));
    }},
  }});
  // news about the sound comes about thirty times a second. Where the window can hand over data, it comes this way,
  // and the page does not have to read a new little program every time
  const news = {{ data: 0, scripts: 0, last: 0 }},
    door = window.chrome && window.chrome.webview;
  if (door && door.addEventListener) door.addEventListener("message", (e) => {{
    if (!e.data || typeof e.data !== "object" || !("beatAge" in e.data)) return;
    news.data++;
    news.last = performance.now();
    window.__audioIn && window.__audioIn(e.data);
  }});
  window.LyricsHost = {{ name: {name}, ops: {ops}, can: {{ window: 1, store: {store} }}, graphics: {graphics}, ask: send }};
  if ({watch}) {{
    let n = 0;
    const count = () => (++n < 24 ? requestAnimationFrame(count) : send("alive"));
    requestAnimationFrame(count);
  }}
  if ({keep}) {{
    const own = localStorage, stored = {stored}, P = Storage.prototype;
    // (once for this start of the program, and not again when the page is loaded again)
    if (stored && sessionStorage.getItem("lyr_moved") !== key.slice(0, 8)) {{
      own.clear();
      for (const k in stored) try {{ own.setItem(k, stored[k]); }} catch {{}}
      setTimeout(() => window.__lyricsKeep(), 1500);
    }}
    sessionStorage.setItem("lyr_moved", key.slice(0, 8));
    let wait = 0;
    const now = () => {{ clearTimeout(wait); wait = 0; return send("keep", {{ all: Object.fromEntries(Object.entries(own)) }}); }};
    for (const n of ["setItem", "removeItem", "clear"]) {{
      const old = P[n];
      P[n] = function (...a) {{ const r = old.apply(this, a); if (this === own && !wait) wait = setTimeout(now, 4000); return r; }};
    }}
    Object.defineProperty(window, "__lyricsKeep", {{ value: now }});
    addEventListener("pagehide", () => wait && now());
  }}
{tries}
  // the small window has no title bar: it moves when its upper edge is dragged
  addEventListener("mousedown", (e) => {{
    if (e.button === 0 && e.isTrusted && window.__mode === "mini" && e.clientY < 34 && !e.target.closest("button, a, input, select"))
      send("window", {{ do: "drag" }});
  }}, true);
}})();"#,
        host = js(host),
        key = js(key),
        name = js(name),
        graphics = safe(graphics),
        watch = extra.watch,
        keep = extra.keep,
        store = extra.store as u8,
        tries = if extra.tries { crate::trial::SCRIPT } else { "" },
        stored = extra.stored.as_ref().map_or("null".into(), safe),
    )
}

/// Only messages with the right key count.
pub fn read(message: &str, key: &str) -> Option<Call> {
    let v: Value = serde_json::from_str(message).ok()?;
    let k = v.get("k")?.as_str()?;
    // (always looks at every letter, so that the time it takes says nothing)
    let same = k.len() == key.len() && k.bytes().zip(key.bytes()).fold(0, |a, (x, y)| a | (x ^ y)) == 0;
    if !same {
        return None;
    }
    Some(Call { id: v.get("id")?.as_u64()?, op: v.get("op")?.as_str()?.to_string(), d: v.get("d").cloned().unwrap_or(Value::Null) })
}

pub fn answer(id: u64, r: Result<Value, String>) -> String {
    let (good, v) = match r {
        Ok(v) => (true, v.to_string().replace('\u{2028}', "\\u2028").replace('\u{2029}', "\\u2029")),
        Err(e) => (false, js(&e)),
    };
    format!("window.__lyricsReply({id},{good},{v})")
}

impl Call {
    pub fn text(&self, k: &str) -> String {
        self.d.get(k).and_then(Value::as_str).unwrap_or("").to_string()
    }
    pub fn number(&self, k: &str) -> f64 {
        self.d.get(k).and_then(Value::as_f64).unwrap_or(0.0)
    }
    /// The players that the page has linked.
    pub fn wish(&self) -> crate::Wish {
        let l = self.d.get("linked").and_then(Value::as_array);
        crate::Wish {
            linked: l.into_iter().flatten().filter_map(Value::as_str).take(40).map(String::from).collect(),
            only: self.d.get("only").and_then(Value::as_bool).unwrap_or(false),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_key_opens() {
        let k = key();
        assert_eq!(k.len(), 48);
        let m = format!(r#"{{"k":"{k}","id":3,"op":"now","d":{{}}}}"#);
        assert_eq!(read(&m, &k).unwrap().op, "now");
        assert!(read(&m, &key()).is_none());
        assert!(read(r#"{"id":3,"op":"now"}"#, &k).is_none());
        assert!(read("nonsense", &k).is_none());
    }

    #[test]
    fn answers_cannot_break_out() {
        let s = answer(1, Ok(Value::from("</script>\u{2028}\"")));
        assert!(!s.contains('\u{2028}'));
        assert!(js("</script>").contains("<\\/"));
    }
}
