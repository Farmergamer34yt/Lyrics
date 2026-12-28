// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! What the page has stored (settings, scores, timings) lies in the web view or in the browser, whichever shows it. A copy
//! of all of it is kept next to them, so that it is there as well when the other one takes over.
use lyrics_shared::{log, serde_json, tao, wry};
use serde_json::{json, Value};
use std::io::Write;
use std::os::unix::fs::OpenOptionsExt;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{Duration, Instant};

fn file(data: &Path) -> PathBuf {
    data.join("storage.json")
}

/// What `me` has to take over, or nothing when it was the last one that ran.
pub fn from_the_other(data: &Path, me: &str) -> Option<Value> {
    let v: Value = serde_json::from_str(&std::fs::read_to_string(file(data)).ok()?).ok()?;
    (v["by"] != me && v["all"].is_object()).then(|| v["all"].clone())
}

pub fn keep(data: &Path, me: &str, all: &Value) -> Result<(), String> {
    if !all.is_object() {
        return Err("nothing to keep".into());
    }
    // (only for the person whose settings these are)
    let part = data.join("storage.json.part");
    let e = |e: std::io::Error| e.to_string();
    let mut f = std::fs::OpenOptions::new().write(true).create(true).truncate(true).mode(0o600).open(&part).map_err(e)?;
    f.write_all(json!({ "by": me, "all": all }).to_string().as_bytes()).map_err(e)?;
    std::fs::rename(&part, file(data)).map_err(e)
}

/// Up to 7.2 there was no copy. So the web view is opened once more without a window, only to ask it. That happens in a
/// process of its own: if the web view does not work here, nothing else suffers.
pub fn fetch_from_before(data: &Path) {
    if file(data).exists() || !data.join("Web").is_dir() {
        return;
    }
    let Ok(me) = std::env::current_exe() else { return };
    let c = Command::new(me).arg("--carry").arg(data).env("WEBKIT_DISABLE_DMABUF_RENDERER", "1").env_remove("LYRICS_TRY").spawn();
    let Ok(mut c) = c else { return };
    let until = Instant::now() + Duration::from_secs(12);
    while Instant::now() < until {
        if !matches!(c.try_wait(), Ok(None)) {
            return;
        }
        std::thread::sleep(Duration::from_millis(30));
    }
    let _ = c.kill();
    let _ = c.wait();
    log("storage: the old one did not answer");
}

/// The process that `fetch_from_before` starts.
pub fn carry(data: &Path) -> ! {
    use tao::event_loop::{ControlFlow, EventLoop};
    use tao::platform::unix::WindowExtUnix;
    use wry::WebViewBuilderExtUnix;
    let el = EventLoop::new();
    let Ok(w) = tao::window::WindowBuilder::new().with_visible(false).build(&el) else { std::process::exit(1) };
    let mut context = wry::WebContext::new(Some(data.join("Web")));
    let d = data.to_path_buf();
    let v = wry::WebViewBuilder::new_with_web_context(&mut context)
        .with_custom_protocol("lyrics".into(), |_, _| {
            wry::http::Response::builder()
                .header("content-type", "text/html")
                .body(b"<!doctype html><title>.</title>".to_vec().into())
                .expect("a plain answer")
        })
        .with_initialization_script("window.ipc.postMessage(JSON.stringify(Object.fromEntries(Object.entries(localStorage))))")
        .with_ipc_handler(move |r| {
            let all: Value = serde_json::from_str(r.body()).unwrap_or(Value::Null);
            let ok = keep(&d, "own", &all).is_ok();
            log(&format!("storage: {} things taken along", all.as_object().map_or(0, |o| o.len())));
            std::process::exit(!ok as i32)
        })
        .with_url("lyrics://localhost/");
    let Some(place) = w.default_vbox() else { std::process::exit(1) };
    let Ok(_v) = v.build_gtk(place) else { std::process::exit(1) };
    el.run(move |_, _, flow| {
        let _ = (&w, &_v);
        *flow = ControlFlow::Wait;
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn moves_only_to_the_other_one() {
        let d = std::env::temp_dir().join(format!("lyrics-storage-{}", std::process::id()));
        std::fs::create_dir_all(&d).unwrap();
        assert!(from_the_other(&d, "own").is_none());
        keep(&d, "own", &json!({ "a": "1" })).unwrap();
        assert!(from_the_other(&d, "own").is_none());
        assert_eq!(from_the_other(&d, "browser:1").unwrap()["a"], "1");
        assert!(keep(&d, "own", &Value::Null).is_err());
        std::fs::remove_dir_all(&d).unwrap();
    }
}
