// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The show in a window of a browser that is installed: Chromium, Chrome, Brave, Edge or Vivaldi.
//!
//! These draw everything on the graphics card, on Wayland as well, and are much faster at that than the web view that
//! comes with Linux desktops. Nothing is brought along: it is the program that is there anyway, with a profile of its own,
//! without tabs and without an address bar. It is told what to do through a pipe that only the two of us have (the
//! protocol is https://chromedevtools.github.io/devtools-protocol/), and gets the page from a server that answers only
//! this computer and hands out nothing but the files of the app.
use crate::desktop::wayland;
use lyrics_shared::stage::{Done, Heard, Mode, Page, Stage, Want};
use lyrics_shared::{log, serde_json, Settings};
use serde_json::{json, Value};
use std::collections::HashMap;
use std::fs::File;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::os::fd::{AsRawFd, FromRawFd, OwnedFd};
use std::os::unix::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicU64, Ordering::Relaxed};
use std::sync::mpsc::{channel, Sender};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

/// the names of the programs, the best ones for this first
const KNOWN: &[(&str, &str)] = &[
    ("chromium", "Chromium"),
    ("google-chrome-stable", "Chrome"),
    ("google-chrome", "Chrome"),
    ("brave", "Brave"),
    ("brave-browser", "Brave"),
    ("brave-origin", "Brave"),
    ("chromium-browser", "Chromium"),
    ("ungoogled-chromium", "Chromium"),
    ("helium-browser", "Helium"),
    ("thorium-browser", "Thorium"),
    ("microsoft-edge-stable", "Edge"),
    ("microsoft-edge", "Edge"),
    ("google-chrome-beta", "Chrome"),
    ("google-chrome-unstable", "Chrome"),
    ("vivaldi-stable", "Vivaldi"),
    ("vivaldi", "Vivaldi"),
];

/// Snap puts programs into a cage of their own, where neither the pipe nor our folder can be reached.
fn caged(p: &Path) -> bool {
    let real = p.canonicalize().unwrap_or(p.into());
    let mut head = [0u8; 2048];
    let n = File::open(&real).and_then(|mut f| f.read(&mut head)).unwrap_or(0);
    real.starts_with("/snap") || real.ends_with("bin/snap") || (head.starts_with(b"#!") && String::from_utf8_lossy(&head[..n]).contains("/snap/"))
}

/// The browser that is used, and its name.
pub fn find() -> Option<(PathBuf, String)> {
    if let Some(p) = std::env::var_os("LYRICS_BROWSER").filter(|p| !p.is_empty()) {
        let p = PathBuf::from(p);
        let n = p.file_name()?.to_string_lossy().to_string();
        return p.is_file().then_some((p, n));
    }
    let path = std::env::var_os("PATH").unwrap_or_default();
    let places: Vec<PathBuf> = std::env::split_paths(&path).chain([PathBuf::from("/usr/bin")]).collect();
    KNOWN.iter().find_map(|(file, name)| places.iter().map(|d| d.join(file)).find(|p| p.is_file() && !caged(p)).map(|p| (p, name.to_string())))
}

/// Changes when the browser gets an update. What went wrong with the old one does not count for the new one.
pub fn stamp(p: &Path) -> String {
    let real = p.canonicalize().unwrap_or(p.into());
    let t = std::fs::metadata(&real).and_then(|m| m.modified()).ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok());
    format!("{} {}", p.display(), t.map_or(0, |t| t.as_secs()))
}

// ----- the server with the files of the page
type Files = Arc<dyn Fn(&str) -> lyrics_shared::wry::http::Response<Vec<u8>> + Send + Sync>;

/// The address stays the same from one start to the next, because the browser keeps what the page stores by its address.
pub fn listen(s: &Settings) -> std::io::Result<(TcpListener, u16)> {
    let old = s.get("port").as_u64().unwrap_or(0) as u16;
    let l = TcpListener::bind(("127.0.0.1", old)).or_else(|_| TcpListener::bind(("127.0.0.1", 0)))?;
    let port = l.local_addr()?.port();
    s.set("port", port);
    Ok((l, port))
}

fn serve(l: TcpListener, port: u16, files: Files) {
    let _ = std::thread::Builder::new().name("files".into()).spawn(move || {
        let host = format!("lyrics.localhost:{port}");
        for c in l.incoming().flatten() {
            let (files, host) = (files.clone(), host.clone());
            let _ = std::thread::Builder::new().name("file".into()).spawn(move || drop(talk(c, &host, &files)));
        }
    });
}

fn talk(c: TcpStream, host: &str, files: &Files) -> std::io::Result<()> {
    c.set_read_timeout(Some(Duration::from_secs(60)))?;
    c.set_nodelay(true)?;
    let mut out = c.try_clone()?;
    let mut r = BufReader::new(c);
    loop {
        let mut head = String::new();
        // (a line for every wish, at most 16 KB for all of them)
        while !head.ends_with("\r\n\r\n") && !head.ends_with("\n\n") {
            if head.len() > 16384 || r.by_ref().take(8192).read_line(&mut head)? == 0 {
                return Ok(());
            }
        }
        let mut lines = head.lines();
        let mut first = lines.next().unwrap_or("").split(' ');
        let (how, path) = (first.next().unwrap_or(""), first.next().unwrap_or("/"));
        // another page could find its way here under a name of its own. It gets nothing
        let asked = lines.filter_map(|l| l.split_once(':')).find(|(k, _)| k.eq_ignore_ascii_case("host")).map(|(_, v)| v.trim());
        let (status, kind, body) = if how != "GET" || asked != Some(host) {
            (403, "text/plain".to_string(), b"no".to_vec())
        } else if path == "/wait" {
            (200, "text/html".into(), b"<!doctype html><title>Lyrics</title><link rel=icon href=/icon-192.png><body bgcolor=black>".to_vec())
        } else {
            let a = files(path);
            let kind = a.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("text/plain").to_string();
            (a.status().as_u16(), kind, a.into_body())
        };
        let word = if status == 200 { "OK" } else { "No" };
        out.write_all(
            format!(
                "HTTP/1.1 {status} {word}\r\nContent-Type: {kind}\r\nContent-Length: {}\r\nCache-Control: no-cache\r\nX-Content-Type-Options: nosniff\r\nCross-Origin-Resource-Policy: same-origin\r\n\r\n",
                body.len()
            )
            .as_bytes(),
        )?;
        out.write_all(&body)?;
    }
}

// ----- the browser
type Answer = Box<dyn FnOnce(&Value) + Send>;

/// One run of the browser.
struct Run {
    out: Sender<Vec<u8>>,
    n: AtomicU64,
    waiting: Mutex<HashMap<u64, Answer>>,
    /// the page: its number, and the line to it
    target: Mutex<String>,
    session: Mutex<String>,
    window: AtomicU64,
    begun: Instant,
}

impl Run {
    fn ask(&self, what: &str, d: Value, to_page: bool, then: Option<Answer>) {
        let id = self.n.fetch_add(1, Relaxed) + 1;
        let mut m = json!({ "id": id, "method": what, "params": d });
        if to_page {
            let s = self.session.lock().unwrap().clone();
            if s.is_empty() {
                return;
            }
            m["sessionId"] = s.into();
        }
        if let Some(t) = then {
            self.waiting.lock().unwrap().insert(id, t);
        }
        let mut b = m.to_string().into_bytes();
        b.push(0);
        let _ = self.out.send(b);
    }
    fn page(&self, what: &str, d: Value) {
        self.ask(what, d, true, None);
    }
    fn browser(&self, what: &str, d: Value) {
        self.ask(what, d, false, None);
    }
    fn bounds(&self, b: Value) {
        let id = self.window.load(Relaxed);
        if id > 0 {
            self.browser("Browser.setWindowBounds", json!({ "windowId": id, "bounds": b }));
        }
    }
}

/// What is known about the window and what draws it.
#[derive(Default)]
struct Known {
    run: Option<Arc<Run>>,
    child: Option<Child>,
    /// we closed it ourselves
    wanted: bool,
    loaded: bool,
    url: String,
    /// the page is there. What it is told before that waits in `later`
    ready: bool,
    later: Vec<String>,
    full: bool,
    place: Option<[f64; 4]>,
    /// "wayland" or "x11"
    way: String,
    tried: Vec<String>,
    falls: u32,
    /// `None` until the browser has said it
    used: Option<bool>,
    chip: String,
    version: String,
    /// the look for the next start
    mode: Option<Mode>,
    on_top: bool,
}

struct All {
    page: Page,
    s: Arc<Settings>,
    program: PathBuf,
    name: String,
    port: u16,
    k: Mutex<Known>,
}

pub struct Browser(Arc<All>);

/// Something the browser is told through the pipe: descriptor 3 is where it reads, 4 where it writes.
fn pipes() -> std::io::Result<[OwnedFd; 4]> {
    let mut a = [0i32; 2];
    let mut b = [0i32; 2];
    // SAFETY: two new pipes, moved out of the way of 3 and 4, and owned from here on
    unsafe {
        if libc::pipe2(a.as_mut_ptr(), libc::O_CLOEXEC) != 0 || libc::pipe2(b.as_mut_ptr(), libc::O_CLOEXEC) != 0 {
            return Err(std::io::Error::last_os_error());
        }
        let up = |f: i32| {
            let n = libc::fcntl(f, libc::F_DUPFD_CLOEXEC, 10);
            libc::close(f);
            OwnedFd::from_raw_fd(n)
        };
        Ok([up(a[0]), up(a[1]), up(b[0]), up(b[1])])
    }
}

impl Browser {
    pub fn new(page: &Page, s: &Arc<Settings>, (program, name): (PathBuf, String), (l, port): (TcpListener, u16)) -> Browser {
        serve(l, port, page.files.clone());
        // the way that worked the last time comes first
        let key = stamp(&program);
        let old = s.get("browserWay");
        let first = if old["key"] == key.as_str() { old["way"].as_str().unwrap_or("") } else { "" };
        let way = if !wayland() || (first == "x11" && std::env::var_os("DISPLAY").is_some()) { "x11" } else { "wayland" };
        // (when no way leads to the card, there is no need to try them all at every start)
        let tried = if first.is_empty() { vec![] } else { vec!["wayland".into(), "x11".into()] };
        let k = Known { way: way.into(), tried, ..Known::default() };
        Browser(Arc::new(All { page: page.clone(), s: s.clone(), program, name, port, k: Mutex::new(k) }))
    }
}

impl All {
    fn home(&self) -> String {
        format!("http://lyrics.localhost:{}/", self.port)
    }

    fn profile(&self) -> PathBuf {
        let d = self.page.data.join("Browser");
        let f = d.join("Default/Preferences");
        if !f.exists() {
            // the frame of the desktop around the window, nothing that asks or offers, and dark where it has a color of its own
            let v = json!({
                "browser": { "custom_chrome_frame": false, "has_seen_welcome_page": true, "theme": { "color_scheme": 2, "color_scheme2": 2 } },
                "credentials_enable_service": false, "credentials_enable_autosignin": false,
                "profile": { "password_manager_enabled": false, "exit_type": "Normal" },
                "autofill": { "profile_enabled": false, "credit_card_enabled": false }, "net": { "network_prediction_options": 2 },
                "translate": { "enabled": false }, "search": { "suggest_enabled": false }, "alternate_error_pages": { "enabled": false },
            });
            if let Err(e) = lyrics_shared::put(&f, v.to_string().as_bytes()) {
                log(&format!("browser: {e}"));
            }
        }
        d
    }

    fn start(self: &Arc<Self>, w: &Want) {
        let mut k = self.k.lock().unwrap();
        if k.run.is_some() {
            return;
        }
        (k.wanted, k.loaded, k.used, k.mode, k.on_top) = (false, false, None, Some(w.mode), w.on_top);
        k.url.clear();
        k.ready = false;
        let way = k.way.clone();
        k.tried.push(way);
        let place = w.place.unwrap_or_else(|| first_place(w.mode));
        k.place = Some(place);
        k.full = w.mode == Mode::Full;
        let [their_in, our_out, our_in, their_out] = match pipes() {
            Ok(p) => p,
            Err(e) => return (self.page.say)(Heard::Failed(format!("no pipe: {e}"))),
        };
        let mut c = Command::new(&self.program);
        c.arg(format!("--app={}wait", self.home()))
            .arg("--class=lyrics")
            .arg(format!("--user-data-dir={}", self.profile().display()))
            .arg("--remote-debugging-pipe")
            .arg(format!("--ozone-platform={}", k.way))
            // a list of old drivers makes the browser draw with the processor. We look ourselves whether it works
            // (what the graphics driver has made of the pictures is kept for the next start. There are more of them than usual)
            .args(["--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--gpu-program-cache-size-kb=65536", "--gpu-disk-cache-size-kb=131072"])
            .args(["--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-extensions", "--disable-component-update"])
            .args(["--disable-background-networking", "--no-pings", "--disable-domain-reliability", "--password-store=basic", "--hide-crash-restore-bubble", "--disable-breakpad"])
            .args(["--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"])
            // (without the part about media keys the show would turn up in the list of players itself)
            .arg("--disable-features=HardwareMediaKeyHandling,MediaSessionService,Translate,MediaRouter,OptimizationHints,PreconnectToSearch,AutofillServerCommunication,InterestFeedContentSuggestions")
            .arg(format!("--window-size={:.0},{:.0}", place[2], place[3]));
        if k.way == "x11" && place[0] >= 0.0 {
            c.arg(format!("--window-position={:.0},{:.0}", place[0], place[1]));
        }
        if let Ok(more) = std::env::var("LYRICS_BROWSER_ARGS") {
            c.args(more.split_whitespace());
        }
        let quiet = std::env::var_os("LYRICS_LOG").is_none();
        c.stdin(Stdio::null()).stdout(Stdio::null()).stderr(if quiet { Stdio::null() } else { Stdio::inherit() });
        let (r, w) = (their_in.as_raw_fd(), their_out.as_raw_fd());
        // SAFETY: only calls that are allowed between fork and exec
        unsafe {
            c.pre_exec(move || {
                if libc::dup2(r, 3) < 0 || libc::dup2(w, 4) < 0 {
                    return Err(std::io::Error::last_os_error());
                }
                Ok(())
            });
        }
        log(&format!("browser: {} on {}", self.program.display(), k.way));
        match c.spawn() {
            Ok(p) => k.child = Some(p),
            Err(e) => return (self.page.say)(Heard::Failed(format!("{} does not start: {e}", self.program.display()))),
        }
        drop((their_in, their_out));

        let (tx, rx) = channel::<Vec<u8>>();
        let run = Arc::new(Run {
            out: tx,
            n: AtomicU64::new(0),
            waiting: Mutex::default(),
            target: Mutex::default(),
            session: Mutex::default(),
            window: AtomicU64::new(0),
            begun: Instant::now(),
        });
        k.run = Some(run.clone());
        drop(k);
        let mut to = File::from(our_out);
        let _ = std::thread::Builder::new().name("to the browser".into()).spawn(move || {
            for m in rx {
                if to.write_all(&m).is_err() {
                    return;
                }
            }
        });
        run.browser("Target.setDiscoverTargets", json!({ "discover": true }));
        let (me, r) = (self.clone(), run.clone());
        run.ask(
            "Browser.getVersion",
            json!({}),
            false,
            Some(Box::new(move |v| {
                me.k.lock().unwrap().version = v["product"].as_str().unwrap_or("").replace("HeadlessChrome", "Chrome").replace('/', " ");
                r.browser(
                    "Browser.grantPermissions",
                    json!({ "origin": me.home().trim_end_matches('/'), "permissions": ["clipboardReadWrite", "clipboardSanitizedWrite"] }),
                );
                r.browser("Browser.setDownloadBehavior", json!({ "behavior": "allow", "downloadPath": me.page.downloads }));
            })),
        );
        let me = self.clone();
        let _ = std::thread::Builder::new().name("browser".into()).spawn(move || {
            let mut r = BufReader::with_capacity(1 << 16, File::from(our_in));
            let mut m = vec![];
            while r.read_until(0, &mut m).is_ok_and(|n| n > 0) {
                if m.pop() == Some(0) {
                    if let Ok(v) = serde_json::from_slice::<Value>(&m) {
                        me.heard(&run, &v);
                    }
                }
                m.clear();
            }
            me.over(&run);
        });
    }

    /// The browser has ended, for whatever reason.
    fn over(self: &Arc<Self>, run: &Arc<Run>) {
        let mut k = self.k.lock().unwrap();
        if !k.run.as_ref().is_some_and(|r| Arc::ptr_eq(r, run)) {
            return;
        }
        k.run = None;
        let good = k.child.take().and_then(|mut c| c.wait().ok()).is_some_and(|s| s.success());
        if k.wanted {
            return;
        }
        if good && k.loaded {
            drop(k);
            return (self.page.say)(Heard::Closed);
        }
        // it fell over, or did not even get to the page. A second try is fine, but not one after the other for ever
        if run.begun.elapsed() > Duration::from_secs(120) {
            k.falls = 0;
        }
        k.falls += 1;
        log(&format!("browser: ended by itself after {:.1} s", run.begun.elapsed().as_secs_f64()));
        if k.falls <= 2 {
            let w = Want { mode: k.mode.unwrap_or(Mode::Window), on_top: k.on_top, place: k.place, display: None };
            if !k.loaded && k.falls == 2 && k.way == "wayland" && std::env::var_os("DISPLAY").is_some() {
                k.way = "x11".into();
            }
            drop(k);
            std::thread::sleep(Duration::from_millis(900));
            return self.start(&w);
        }
        drop(k);
        self.s.set("engineBad", stamp(&self.program));
        (self.page.say)(Heard::Failed(format!("{} ends right after the start", self.name)));
    }

    fn heard(self: &Arc<Self>, run: &Arc<Run>, m: &Value) {
        if let Some(id) = m["id"].as_u64() {
            let then = run.waiting.lock().unwrap().remove(&id);
            // (a page that is just being loaded does not answer any more)
            if m.get("error").is_some_and(|e| e["code"] != -32000) {
                log(&format!("browser: {}", m["error"]));
            }
            if let Some(t) = then {
                t(&m["result"]);
            }
            return;
        }
        let d = &m["params"];
        match m["method"].as_str().unwrap_or("") {
            "Target.targetCreated" | "Target.targetInfoChanged" => {
                let t = &d["targetInfo"];
                let (id, url) = (t["targetId"].as_str().unwrap_or(""), t["url"].as_str().unwrap_or(""));
                if t["type"] != "page" || id.is_empty() {
                    return;
                }
                let mut mine = run.target.lock().unwrap();
                if mine.is_empty() {
                    *mine = id.into();
                    drop(mine);
                    return self.attach(run, id);
                }
                // everything else that opens is a link. It belongs into the browser with all the other tabs
                if *mine != id && !url.is_empty() && !url.starts_with("devtools:") && url != "about:blank" {
                    if url.starts_with("https://") || (url.starts_with("http://") && !url.starts_with(&self.home())) {
                        (self.page.say)(Heard::Link(url.into()));
                    }
                    run.browser("Target.closeTarget", json!({ "targetId": id }));
                }
            }
            "Target.targetDestroyed" if d["targetId"] == run.target.lock().unwrap().as_str() => {
                // the window is gone. The browser ends too, but some stay in the background to be there again sooner
                run.browser("Browser.close", json!({}));
            }
            "Runtime.bindingCalled" => {
                let p = d["payload"].as_str().unwrap_or("");
                if p == "~moved" {
                    self.look(run);
                } else {
                    (self.page.say)(Heard::Message(p.into()));
                }
            }
            "Page.frameNavigated" if d["frame"]["parentId"].is_null() => {
                self.k.lock().unwrap().url = d["frame"]["url"].as_str().unwrap_or("").into();
            }
            "Page.loadEventFired" => {
                let (real, first) = {
                    let mut k = self.k.lock().unwrap();
                    (k.url == self.home(), !std::mem::replace(&mut k.loaded, true))
                };
                if real {
                    let later = {
                        let mut k = self.k.lock().unwrap();
                        k.ready = true;
                        std::mem::take(&mut k.later)
                    };
                    for s in later {
                        run.page("Runtime.evaluate", json!({ "expression": s, "silent": true }));
                    }
                    (self.page.say)(Heard::Ready);
                    self.look_at_graphics(run);
                } else if first {
                    // that was the black page from before. Now everything is ready for the real one
                    run.page("Page.navigate", json!({ "url": self.home() }));
                }
            }
            "Runtime.exceptionThrown" => {
                let e = &d["exceptionDetails"];
                log(&format!(
                    "page: {} {}",
                    e["text"].as_str().unwrap_or(""),
                    e["exception"]["description"].as_str().unwrap_or("").chars().take(300).collect::<String>()
                ));
            }
            "Inspector.targetCrashed" => {
                log("browser: the page ended by itself");
                run.page("Page.reload", json!({}));
            }
            _ => {}
        }
    }

    fn attach(self: &Arc<Self>, run: &Arc<Run>, id: &str) {
        let (me, r) = (self.clone(), run.clone());
        let id2 = id.to_string();
        run.ask(
            "Target.attachToTarget",
            json!({ "targetId": id, "flatten": true }),
            false,
            Some(Box::new(move |v| {
                *r.session.lock().unwrap() = v["sessionId"].as_str().unwrap_or("").into();
                // what `window.ipc` is in the web view of the system. The app takes it when it starts and it is gone for everybody else
                let bridge = r#"(() => {
  const post = window.__lyricsPost;
  delete window.__lyricsPost;
  if (window.top !== window || !post) return;
  window.ipc = { postMessage: (s) => post(String(s)) };
  let was = "", wait = 0;
  const look = () => { const now = [screenX, screenY, outerWidth, outerHeight, innerHeight].join(); if (now !== was) { was = now; post("~moved"); } };
  addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(look, 300); });
  addEventListener("load", () => document.documentElement.addEventListener("mouseenter", look));
})();
"#;
                r.page("Runtime.enable", json!({}));
                r.page("Runtime.addBinding", json!({ "name": "__lyricsPost" }));
                r.page(
                    "Page.addScriptToEvaluateOnNewDocument",
                    json!({ "source": format!("{bridge}{}", (me.page.script)(&format!("lyrics.localhost:{}", me.port))) }),
                );
                r.page("Page.enable", json!({}));
                let (me2, r2) = (me.clone(), r.clone());
                r.ask(
                    "Browser.getWindowForTarget",
                    json!({ "targetId": id2 }),
                    false,
                    Some(Box::new(move |v| {
                        r2.window.store(v["windowId"].as_u64().unwrap_or(0), Relaxed);
                        let (full, on_top) = {
                            let k = me2.k.lock().unwrap();
                            (k.full, k.on_top)
                        };
                        if full {
                            r2.bounds(json!({ "windowState": "fullscreen" }));
                        }
                        if on_top {
                            above(true);
                        }
                    })),
                );
                // the black page may have been there before anybody listened
                let (me3, r3) = (me.clone(), r.clone());
                r.ask(
                    "Runtime.evaluate",
                    json!({ "expression": "document.readyState" }),
                    true,
                    Some(Box::new(move |v| {
                        if v["result"]["value"] == "complete" && !me3.k.lock().unwrap().loaded {
                            me3.heard(&r3, &json!({ "method": "Page.loadEventFired" }));
                        }
                    })),
                );
            })),
        );
    }

    /// Where is the window now, and how large?
    fn look(self: &Arc<Self>, run: &Arc<Run>) {
        let me = self.clone();
        run.ask(
            "Browser.getWindowBounds",
            json!({ "windowId": run.window.load(Relaxed) }),
            false,
            Some(Box::new(move |v| {
                let b = &v["bounds"];
                let state = b["windowState"].as_str().unwrap_or("").to_string();
                let mut k = me.k.lock().unwrap();
                let full = state == "fullscreen";
                if state == "normal" {
                    let n = |x: &str| b[x].as_f64().unwrap_or(-1.0);
                    k.place = Some([n("left"), n("top"), n("width"), n("height")]);
                }
                let turned = full != k.full && state != "minimized";
                if turned {
                    k.full = full;
                }
                drop(k);
                if turned {
                    (me.page.say)(Heard::Full(full));
                }
                (me.page.say)(Heard::Moved);
            })),
        );
    }

    /// Is it really the graphics card that draws? If not, there may be another way to it.
    fn look_at_graphics(self: &Arc<Self>, run: &Arc<Run>) {
        let (me, r) = (self.clone(), run.clone());
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(1800));
            let me2 = me.clone();
            let r2 = r.clone();
            r.ask(
                "SystemInfo.getInfo",
                json!({}),
                false,
                Some(Box::new(move |v| {
                    let g = &v["gpu"];
                    let chip = g["devices"][0]["deviceString"].as_str().unwrap_or("").to_string();
                    let chip = if chip.is_empty() { g["auxAttributes"]["glRenderer"].as_str().unwrap_or("").to_string() } else { chip };
                    let used = drawn_by_card(g, &chip);
                    log(&format!("graphics: {chip}, {}", if used { "used" } else { "not used" }));
                    let mut k = me2.k.lock().unwrap();
                    if !k.run.as_ref().is_some_and(|x| Arc::ptr_eq(x, &r2)) {
                        return;
                    }
                    let first = k.used.is_none();
                    (k.used, k.chip) = (Some(used), chip);
                    let other = if k.way == "wayland" { "x11" } else { "wayland" };
                    let there = std::env::var_os("DISPLAY").is_some() && std::env::var_os("WAYLAND_DISPLAY").is_some() && wayland();
                    if !used && first && there && !k.tried.iter().any(|t| t == other) {
                        // once more, the other way
                        k.way = other.into();
                        k.wanted = true;
                        let w = Want {
                            mode: if k.full { Mode::Full } else { k.mode.unwrap_or(Mode::Window) },
                            on_top: k.on_top,
                            place: k.place,
                            display: None,
                        };
                        drop(k);
                        let me3 = me2.clone();
                        std::thread::spawn(move || {
                            me3.stop();
                            me3.start(&w);
                        });
                        return;
                    }
                    let way = k.way.clone();
                    // there is another way, but it was tried, or there is none
                    let left = there && !k.tried.iter().any(|t| t == other);
                    drop(k);
                    if used || !left {
                        me2.s.set("browserWay", json!({ "key": stamp(&me2.program), "way": way }));
                    }
                    (me2.page.say)(Heard::About);
                })),
            );
        });
    }

    /// Ends the browser and waits until it has written everything down.
    fn stop(&self) {
        let (run, child) = {
            let mut k = self.k.lock().unwrap();
            k.wanted = true;
            (k.run.take(), k.child.take())
        };
        let Some(mut child) = child else { return };
        if let Some(r) = &run {
            r.browser("Browser.close", json!({}));
        }
        let until = Instant::now() + Duration::from_secs(3);
        while Instant::now() < until {
            if !matches!(child.try_wait(), Ok(None)) {
                return;
            }
            std::thread::sleep(Duration::from_millis(20));
        }
        let _ = child.kill();
        let _ = child.wait();
    }
}

/// From what the browser says about its graphics: does the card do the work?
fn drawn_by_card(g: &Value, chip: &str) -> bool {
    let c = chip.to_lowercase();
    let soft = ["swiftshader", "llvmpipe", "softpipe", "software"].iter().any(|s| c.contains(s));
    !soft && g["featureStatus"]["gpu_compositing"].as_str().is_some_and(|s| s.starts_with("enabled"))
}

/// x, y, width and height of a screen, in points.
fn screens() -> Vec<([f64; 4], String)> {
    use gtk::gdk::prelude::*;
    let Some(d) = gtk::gdk::Display::default() else { return vec![] };
    (0..d.n_monitors())
        .filter_map(|i| d.monitor(i))
        .map(|m| {
            let g = m.workarea();
            let n = m.model().map(|n| n.to_string()).unwrap_or_default();
            ([g.x() as f64, g.y() as f64, g.width() as f64, g.height() as f64], n)
        })
        .collect()
}

fn first_place(m: Mode) -> [f64; 4] {
    let [x, y, w, h] = screens().first().map_or([0.0, 0.0, 1600.0, 900.0], |s| s.0);
    if m == Mode::Mini {
        let mw = (w * 0.3).clamp(420.0, 640.0);
        let mh = mw * 9.0 / 16.0 + 30.0;
        [x + w - mw - 18.0, y + h - mh - 18.0, mw, mh]
    } else {
        let ww = (w * 0.8).min(1600.0);
        let wh = (ww * 9.0 / 16.0).min(h * 0.85);
        [x + (w - ww) / 2.0, y + (h - wh) / 2.4, ww, wh]
    }
}

/// Keeps the window in front of all others. Only X11 has a way to ask for that.
fn above(on: bool) {
    if wayland() {
        return;
    }
    let ask = || -> Result<(), Box<dyn std::error::Error>> {
        use x11rb::connection::Connection;
        use x11rb::protocol::xproto::{AtomEnum, ClientMessageEvent, ConnectionExt, EventMask};
        let (c, n) = x11rb::connect(None)?;
        let root = c.setup().roots[n].root;
        let atom = |s: &str| -> Result<u32, Box<dyn std::error::Error>> { Ok(c.intern_atom(false, s.as_bytes())?.reply()?.atom) };
        let list = c.get_property(false, root, atom("_NET_CLIENT_LIST")?, AtomEnum::WINDOW, 0, 4096)?.reply()?;
        for w in list.value32().into_iter().flatten() {
            let class = c.get_property(false, w, AtomEnum::WM_CLASS, AtomEnum::STRING, 0, 64)?.reply()?.value;
            if class.split(|b| *b == 0).any(|p| p == b"lyrics") {
                let e = ClientMessageEvent::new(32, w, atom("_NET_WM_STATE")?, [on as u32, atom("_NET_WM_STATE_ABOVE")?, 0, 1, 0]);
                c.send_event(false, root, EventMask::SUBSTRUCTURE_REDIRECT | EventMask::SUBSTRUCTURE_NOTIFY, e)?;
            }
        }
        c.flush()?;
        Ok(())
    };
    if let Err(e) = ask() {
        log(&format!("on top: {e}"));
    }
}

impl Browser {
    fn run(&self) -> Option<Arc<Run>> {
        self.0.k.lock().unwrap().run.clone()
    }
}

impl Stage for Browser {
    fn js(&self, s: &str) {
        let r = {
            let mut k = self.0.k.lock().unwrap();
            if !k.ready {
                // (what the music sounds like right now is old news by then)
                if !s.contains("__audioIn") && k.later.len() < 100 {
                    k.later.push(s.into());
                }
                return;
            }
            k.run.clone()
        };
        if let Some(r) = r {
            r.page("Runtime.evaluate", json!({ "expression": s, "silent": true }));
        }
    }

    fn show(&mut self, w: &Want) {
        let Some(r) = self.run() else { return self.0.start(w) };
        let before = {
            let mut k = self.0.k.lock().unwrap();
            let was = k.full;
            (k.on_top, k.full) = (w.on_top, w.mode == Mode::Full);
            (k.mode.replace(w.mode), was)
        };
        if before.0 != Some(w.mode) || before.1 != (w.mode == Mode::Full) {
            if w.mode == Mode::Full {
                r.bounds(json!({ "windowState": "fullscreen" }));
            } else {
                let [x, y, ww, wh] = w.place.unwrap_or_else(|| first_place(w.mode));
                r.bounds(json!({ "windowState": "normal" }));
                r.bounds(json!({ "left": x.max(0.0) as i64, "top": y.max(0.0) as i64, "width": ww as i64, "height": wh as i64 }));
            }
        }
        above(w.on_top);
        let t = r.target.lock().unwrap().clone();
        r.browser("Target.activateTarget", json!({ "targetId": t }));
    }

    fn hide(&mut self) {
        // Wayland has no way to hide a window and get it back. And a browser that is closed needs no memory
        self.0.stop();
    }

    fn place(&self) -> Option<[f64; 4]> {
        let k = self.0.k.lock().unwrap();
        k.place.filter(|_| !k.full)
    }

    fn on_top(&mut self, on: bool) {
        self.0.k.lock().unwrap().on_top = on;
        above(on);
    }

    fn reload(&mut self) {
        if let Some(r) = self.run() {
            r.page("Page.reload", json!({}));
        }
    }

    fn tools(&mut self) {
        self.js("window.__toast&&window.__toast('Press F12 for the tools',3500)");
    }

    fn picture(&self, to: PathBuf, done: Done) {
        let Some(r) = self.run() else { return done(None) };
        r.ask(
            "Page.captureScreenshot",
            json!({ "format": "png" }),
            true,
            Some(Box::new(move |v| {
                use base64::{engine::general_purpose::STANDARD, Engine};
                let ok = v["data"].as_str().and_then(|d| STANDARD.decode(d).ok()).is_some_and(|d| lyrics_shared::put(&to, &d).is_ok());
                done(ok.then_some(to));
            })),
        );
    }

    fn displays(&self) -> usize {
        // (on Wayland only the desktop itself can move a window to another screen)
        if self.0.k.lock().unwrap().way == "wayland" {
            1
        } else {
            screens().len()
        }
    }

    fn next_display(&mut self, full: bool) -> Option<String> {
        let l = screens();
        let r = self.run()?;
        if l.len() < 2 {
            return None;
        }
        let [x, y, w, h] = self.0.k.lock().unwrap().place.unwrap_or_default();
        let i = l.iter().position(|(s, _)| x + w / 2.0 >= s[0] && x + w / 2.0 < s[0] + s[2] && y + h / 2.0 >= s[1] && y + h / 2.0 < s[1] + s[3]);
        let ([sx, sy, sw, sh], n) = &l[(i.unwrap_or(0) + 1) % l.len()];
        r.bounds(json!({ "windowState": "normal" }));
        r.bounds(json!({ "left": (sx + (sw - w).max(0.0) / 2.0) as i64, "top": (sy + (sh - h).max(0.0) / 2.0) as i64 }));
        if full {
            r.bounds(json!({ "windowState": "fullscreen" }));
        }
        self.0.look(&r);
        Some(n.clone())
    }

    fn about(&self) -> Value {
        let k = self.0.k.lock().unwrap();
        json!({
            "kind": "browser", "name": if k.version.is_empty() { self.0.name.clone() } else { format!("{} ({})", self.0.name, k.version.split(' ').next_back().unwrap_or("")) },
            "way": k.way, "used": k.used, "chip": k.chip, "pick": self.0.s.get("engine").as_str().unwrap_or("auto"), "browser": self.0.name,
        })
    }

    fn end(&mut self) {
        self.0.stop();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_card_counts() {
        let g = |s: &str| json!({ "featureStatus": { "gpu_compositing": s } });
        assert!(drawn_by_card(&g("enabled"), "ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 3070/PCIe/SSE2, OpenGL 4.6.0)"));
        assert!(!drawn_by_card(&g("disabled_software"), "ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 3070/PCIe/SSE2, OpenGL 4.6.0)"));
        assert!(!drawn_by_card(&g("enabled"), "ANGLE (Mesa, llvmpipe (LLVM 20.1.2 256 bits), OpenGL 4.5)"));
        assert!(!drawn_by_card(&json!({}), ""));
    }

    #[test]
    fn the_server_knows_its_guests() {
        let l = TcpListener::bind("127.0.0.1:0").unwrap();
        let port = l.local_addr().unwrap().port();
        serve(
            l,
            port,
            Arc::new(|p| lyrics_shared::wry::http::Response::builder().header("content-type", "text/x").body(p.as_bytes().to_vec()).unwrap()),
        );
        let ask = |host: &str, how: &str| {
            let mut c = TcpStream::connect(("127.0.0.1", port)).unwrap();
            c.set_read_timeout(Some(std::time::Duration::from_secs(2))).unwrap();
            write!(c, "{how} /app.js HTTP/1.1\r\nHost: {host}\r\n\r\n").unwrap();
            let mut b = [0u8; 4096];
            let n = c.read(&mut b).unwrap();
            let mut t = String::from_utf8_lossy(&b[..n]).to_string();
            if !t.ends_with("/app.js") {
                let n = c.read(&mut b).unwrap_or(0);
                t += &String::from_utf8_lossy(&b[..n]);
            }
            t
        };
        let good = ask(&format!("lyrics.localhost:{port}"), "GET");
        assert!(good.starts_with("HTTP/1.1 200") && good.ends_with("/app.js"), "{good}");
        assert!(ask("evil.example", "GET").starts_with("HTTP/1.1 403"));
        assert!(ask(&format!("127.0.0.1:{port}"), "GET").starts_with("HTTP/1.1 403"));
        assert!(ask(&format!("lyrics.localhost:{port}"), "POST").starts_with("HTTP/1.1 403"));
    }
}
