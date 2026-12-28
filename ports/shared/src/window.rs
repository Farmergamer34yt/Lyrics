// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The window, the small symbol next to the clock, the keys that work everywhere, and everything the page asks for.
/// Prints a line. (`println!` stops the whole program when nobody reads what it prints, as in `lyrics --check | head`)
macro_rules! say {
    ($($t:tt)*) => {{
        use std::io::Write as _;
        let _ = writeln!(std::io::stdout(), $($t)*);
    }};
}

use crate::bridge::{self, Call, Extra};
use crate::ears::{log, Ears};
use crate::own::{is_web, Own};
use crate::page::{self, Covers};
use crate::stage::{Heard, Mode, Page, Stage, Want};
use crate::store::{self, Folders, Settings};
use crate::update::{Then, Updater};
use crate::{door, listen, services, trial, Can, Cover, Do, Platform, Wish, VERSION};
use global_hotkey::{hotkey::HotKey, GlobalHotKeyEvent, GlobalHotKeyManager, HotKeyState};
use interprocess::local_socket::{prelude::*, ListenerOptions, Stream};
use serde_json::{json, Value};
use std::io::{BufRead, BufReader, Write};
use std::path::{Path, PathBuf};
use std::str::FromStr;
use std::sync::mpsc::{channel, Sender};
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tao::event::{Event, StartCause, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoop, EventLoopBuilder, EventLoopProxy};
use tray_icon::menu::{CheckMenuItem, Menu, MenuEvent, MenuItem, PredefinedMenuItem};
use tray_icon::{TrayIcon, TrayIconBuilder, TrayIconEvent};

/// keys that work while another window is in front: what they do, and what they are unless the settings say something else
const KEYS: &[(&str, &str)] = &[
    ("toggle", "Ctrl+Alt+Shift+L"),
    ("mini", "Ctrl+Alt+Shift+M"),
    ("snapshot", "Ctrl+Alt+Shift+S"),
    ("display", "Ctrl+Alt+Shift+D"),
    ("playpause", "Ctrl+Alt+Shift+P"),
    ("next", "Ctrl+Alt+Shift+Right"),
    ("previous", "Ctrl+Alt+Shift+Left"),
];

pub const HELP: &str = "Lyrics turns the music you play into a show of words.

  lyrics                     open the show
  lyrics song.lyrpack        add a song or a mod that somebody has sent
  lyrics --toggle            show or hide it
  lyrics --full  --mini      full screen, small window in a corner
  lyrics --playpause  --next  --previous
  lyrics --snapshot          save a picture of the show
  lyrics --page Games        open a page of the menu
  lyrics --devtools          open the tools for people who write mods
  lyrics --engine own        what draws the show on Linux: auto, browser or own (the one that is built in)
  lyrics --try               play the demo for some seconds and say how fast this computer draws
  lyrics --check             look for players and sound, and say what was found (for a report)
  lyrics --version

If the app is running already, these are for the one that runs. So you can put them on any key of your desktop.";

enum News {
    Script(String),
    Do(String),
    Args(Vec<String>),
    /// what is playing, for the symbol next to the clock and for "open when music starts"
    Song(bool, String),
    State,
    Stage(Heard),
    Power,
    /// what the page should know about the sound, as JSON
    Sound(String),
    /// a trial takes too long
    Late,
    /// a newer version is in its place
    Updated,
}

enum Ask {
    Now(u64, Wish),
    All(u64),
    Link(u64, String),
    Control(Option<u64>, String, Do),
    Look,
}

struct Symbol {
    _icon: TrayIcon,
    song: MenuItem,
    show: MenuItem,
    full: CheckMenuItem,
    mini: CheckMenuItem,
    on_top: Option<CheckMenuItem>,
    auto: CheckMenuItem,
    login: CheckMenuItem,
}

struct App {
    p: Arc<dyn Platform>,
    f: Arc<Folders>,
    s: Arc<Settings>,
    key: String,
    /// the program starts again as soon as the storage of the page is safe
    again: bool,
    /// and it does so without its window
    quietly: bool,
    up: Arc<Updater>,
    ears: Arc<Ears>,
    ask: Sender<Ask>,
    out: EventLoopProxy<News>,
    stage: Box<dyn Stage>,
    symbol: Option<Symbol>,
    mode: Mode,
    shown: bool,
    ready: bool,
    was_playing: bool,
    song: String,
    /// where the window was in every mode, to find it there again
    frame: Option<[f64; 4]>,
    settling: std::time::Instant,
    trying: bool,
    /// when the page was there, in seconds since the start of the program
    began: f64,
}

fn script(out: &EventLoopProxy<News>, s: impl Into<String>) {
    let _ = out.send_event(News::Script(s.into()));
}

fn icon_data() -> (Vec<u8>, u32, u32) {
    let d = png::Decoder::new(std::io::Cursor::new(include_bytes!("../icon-128.png").as_slice()));
    let mut r = d.read_info().expect("the icon");
    let mut buf = vec![0; r.output_buffer_size().expect("the icon")];
    let i = r.next_frame(&mut buf).expect("the icon");
    buf.truncate(i.buffer_size());
    (buf, i.width, i.height)
}

// ----- only one of us at a time: whoever comes later tells the first one what was wanted
fn meeting_point() -> std::io::Result<interprocess::local_socket::Name<'static>> {
    #[cfg(unix)]
    {
        use interprocess::local_socket::GenericFilePath;
        let d = dirs::runtime_dir().or_else(dirs::cache_dir).unwrap_or_else(std::env::temp_dir);
        let tail = std::env::var("LYRICS_DATA").map(|d| d.replace('/', "_")).unwrap_or_default();
        d.join(format!("lyrics-show{tail}.sock")).to_string_lossy().to_string().to_fs_name::<GenericFilePath>()
    }
    #[cfg(not(unix))]
    {
        use interprocess::local_socket::GenericNamespaced;
        let who: String = std::env::var("USERNAME").unwrap_or_default().chars().map(|c| if c.is_alphanumeric() { c } else { '_' }).collect();
        format!("lyrics-show-{who}").to_ns_name::<GenericNamespaced>()
    }
}

fn tell_the_first(args: &[String]) -> bool {
    let Ok(mut c) = meeting_point().and_then(Stream::connect) else { return false };
    c.write_all(format!("{}\n", Value::from(args.to_vec())).as_bytes()).is_ok()
}

fn wait_for_others(out: EventLoopProxy<News>) {
    let Ok(l) = meeting_point().and_then(|n| ListenerOptions::new().name(n).try_overwrite(true).create_sync()) else { return };
    let _ = std::thread::Builder::new().name("others".into()).spawn(move || {
        for c in l.incoming().flatten() {
            let mut line = String::new();
            if BufReader::new(std::io::Read::take(c, 1 << 16)).read_line(&mut line).is_ok() {
                if let Ok(a) = serde_json::from_str::<Vec<String>>(&line) {
                    let _ = out.send_event(News::Args(a));
                }
            }
        }
    });
}

/// Files with their whole path, because the one that is running has another folder open.
fn arguments() -> Vec<String> {
    let mut name = false;
    std::env::args_os()
        .skip(1)
        .map(|a| {
            let t = a.to_string_lossy().to_string();
            if std::mem::replace(&mut name, t == "--page" || t == "--engine") || t.starts_with("--") {
                return t;
            }
            std::path::absolute(&a).unwrap_or(PathBuf::from(&a)).to_string_lossy().to_string()
        })
        .collect()
}

pub fn run(p: Arc<dyn Platform>) -> ! {
    let args = arguments();
    if args.iter().any(|a| a == "--help" || a == "-h") {
        say!("{HELP}");
        std::process::exit(0);
    }
    if args.iter().any(|a| a == "--version") {
        say!("Lyrics {VERSION}");
        std::process::exit(0);
    }
    if args.iter().any(|a| a == "--check") {
        check(&*p);
        std::process::exit(0);
    }
    let trying = trial::wanted();
    // (when none is running, there is nothing to end. Without this, a window would open just to close again)
    if !trying && (tell_the_first(&args) || args.iter().any(|a| a == "--quit")) {
        std::process::exit(0);
    }
    let stop = |e: String| -> ! {
        eprintln!("{e}");
        // (nobody is there to close a box when a machine tries it)
        if !trial::wanted() {
            p.tell("Lyrics cannot start", &e, "");
        }
        std::process::exit(1)
    };
    let f = Arc::new(Folders::find().unwrap_or_else(|e| stop(e)));
    let s = Arc::new(Settings::load(f.data.join("window.json")));
    let el: EventLoop<News> = EventLoopBuilder::with_user_event().build();
    let out = el.create_proxy();
    if trying {
        let out = out.clone();
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_secs(trial::PATIENCE));
            let _ = out.send_event(News::Late);
        });
    } else {
        wait_for_others(out.clone());
    }

    let mode = match (s.on("mini", false), s.on("full", false)) {
        (true, _) => Mode::Mini,
        (_, true) => Mode::Full,
        _ => Mode::Window,
    };

    // ----- the page
    let key = bridge::key();
    let covers = Arc::new(Covers::default());
    let (web, shelf, say) = (f.web.clone(), covers.clone(), out.clone());
    let page = Page {
        script: {
            let (k, name, graphics, extra) = (key.clone(), p.name(), p.graphics(), Extra { tries: trying, ..p.extra(&f.data) });
            Arc::new(move |host| bridge::start_script(&k, name, host, &graphics, &extra))
        },
        files: Arc::new(move |path| page::answer(&web, &shelf, path)),
        data: f.data.clone(),
        downloads: f.downloads(),
        say: Arc::new(move |h| drop(say.send_event(News::Stage(h)))),
    };
    let stage: Box<dyn Stage> = match p.stage(&page, &s) {
        Some(x) => x,
        None => Box::new(Own::new(p.clone(), &el, &page, icon_data()).unwrap_or_else(|e| stop(e))),
    };

    // ----- the ears and the players work at the side
    let ears = Arc::new(Ears::default());
    let (o1, o2) = (out.clone(), out.clone());
    ears.start(p.clone(), move |s| drop(o1.send_event(News::Sound(s.into()))), move || drop(o2.send_event(News::State)));
    let ask = players(p.clone(), covers, out.clone());

    let mut app = App {
        symbol: None,
        ears,
        ask,
        out: out.clone(),
        stage,
        key,
        again: false,
        quietly: false,
        up: Updater::new(&f),
        mode,
        shown: false,
        ready: false,
        was_playing: false,
        song: String::new(),
        frame: None,
        settling: std::time::Instant::now(),
        trying,
        began: 0.0,
        s,
        f,
        p: p.clone(),
    };
    let tick = out.clone();
    let _ = std::thread::Builder::new().name("power".into()).spawn(move || loop {
        std::thread::sleep(Duration::from_secs(30));
        if tick.send_event(News::Power).is_err() {
            return;
        }
    });

    let mut keys = None;
    el.run(move |e, _, flow| {
        *flow = ControlFlow::Wait;
        match e {
            Event::NewEvents(StartCause::Init) => {
                app.symbol = app.make_symbol();
                keys = app.make_keys();
                // started by the system after logging in: it waits for music, if it was told to
                if !((args.iter().any(|a| a == "--quiet") || app.p.quiet()) && app.s.on("autoShow", false) && app.symbol.is_some()) {
                    app.show();
                }
                if !app.arguments(&args) {
                    *flow = ControlFlow::Exit;
                }
            }
            Event::UserEvent(n) => {
                if !app.news(n) {
                    *flow = ControlFlow::Exit;
                }
            }
            Event::LoopDestroyed => app.end(),
            Event::WindowEvent { event, .. } => match event {
                WindowEvent::CloseRequested => {
                    if !app.close() {
                        *flow = ControlFlow::Exit;
                    }
                }
                WindowEvent::Moved(_) | WindowEvent::Resized(_) => {
                    app.stage.look();
                    app.moved();
                }
                _ => {}
            },
            _ => {}
        }
        let _ = &keys;
    })
}

/// Says in plain words what works on this computer. Nothing private: no names of songs, files or people.
fn check(p: &dyn Platform) {
    say!("Lyrics {VERSION} for {} ({})", p.name(), std::env::consts::ARCH);
    say!("Web view:   {}", wry::webview_version().unwrap_or_else(|e| format!("missing ({e})")));
    for l in p.more() {
        say!("{l}");
    }
    let g = p.graphics();
    for c in g["cards"].as_array().into_iter().flatten() {
        let more = [c[1].as_u64().filter(|m| *m > 0).map(|m| format!(", {m} MB")), c[2].as_str().map(|d| format!(", driver {d}"))];
        say!("Graphics:   {}{}", c[0].as_str().unwrap_or("?"), more.into_iter().flatten().collect::<String>());
    }
    if let Some(hz) = g["hz"].as_u64() {
        say!("Screen:     {hz} pictures per second");
    }
    match Folders::find() {
        Ok(f) => {
            say!("Page:       {}", if f.web.join("index.html").is_file() { "complete" } else { "missing" });
            for (n, t) in [("sync", "Auto sync:  "), ("ears", "Band:       ")] {
                let e = std::process::Command::new(std::env::current_exe().unwrap_or_default());
                say!(
                    "{t}{}",
                    f.model(n).and_then(|m| try_listener(e, &f, n, &m)).map_or_else(|e| format!("does not work ({e})"), |_| "works".into())
                );
            }
        }
        Err(e) => say!("Page:       {e}"),
    }
    let has = |c| if p.has(c) { "yes" } else { "no" };
    say!("Symbol:     {}\nKeys:       {}\nOn top:     {}", has(Can::Tray), has(Can::Keys), has(Can::OnTop));
    let l = p.installed().into_iter().filter_map(services::label).collect::<Vec<_>>().join(", ");
    say!("Music apps: {}", if l.is_empty() { "none that this program knows" } else { &l });
    match p.players().now(&Wish::default()) {
        Some(s) => say!(
            "Player:     {}, {}, at {:.1} of {:.1} seconds, {}",
            s.app,
            if s.playing { "playing" } else { "paused" },
            s.pos,
            s.dur,
            if s.cover == Cover::None { "no cover" } else { "with a cover" }
        ),
        None => say!("Player:     none that says what it plays"),
    }
    let until = crate::clock::now() + 4.0;
    let (mut n, mut top, mut rate) = (0usize, 0f32, 0.0);
    let r = p.hear(&mut |x, r, _| (n, top, rate) = (n + x.len() / 2, x.iter().fold(top, |a, v| a.max(v.abs())), r), &|| crate::clock::now() < until);
    match r {
        Err(e) => say!("Sound:      {e}"),
        Ok(()) if n == 0 => say!("Sound:      nothing came in"),
        Ok(()) => say!(
            "Sound:      {:.1} seconds at {rate} Hz, {}, {:.0} ms until it is heard",
            n as f64 / rate,
            if top > 0.001 { "music" } else { "silence" },
            p.latency() * 1000.0
        ),
    }
}

fn try_listener(mut c: std::process::Command, f: &Folders, tool: &str, model: &Path) -> Result<(), String> {
    // three seconds of a plain tone
    let tone: Vec<u8> =
        (0..288_000).flat_map(|i| ((8000.0 * ((i / 2) as f64 / 48000.0 * std::f64::consts::TAU * 220.0).sin()) as i16).to_le_bytes()).collect();
    let d = f.sound();
    std::fs::write(d.join("try.pcm"), tone).map_err(|e| e.to_string())?;
    let more = if tool == "sync" { "timed 0\nline 1\nw 0 0 17 0\n" } else { "" };
    std::fs::write(d.join("try.job"), format!("pcm try.pcm 48000 2\nseg 0 144000 0\ndur 10\n{more}")).map_err(|e| e.to_string())?;
    let o = c.arg("--listener").arg(tool).arg(model).arg("try.job").current_dir(&d).output().map_err(|e| e.to_string())?;
    let _ = std::fs::remove_file(d.join("try.job"));
    let _ = std::fs::remove_file(d.join("try.pcm"));
    let good = if tool == "sync" { "info" } else { "b 0 " };
    if o.stdout.starts_with(good.as_bytes()) {
        Ok(())
    } else {
        Err(format!("{} {}", o.status, String::from_utf8_lossy(&o.stderr)))
    }
}

/// Asks the players on a thread of their own, one question after the other.
fn players(p: Arc<dyn Platform>, covers: Arc<Covers>, out: EventLoopProxy<News>) -> Sender<Ask> {
    let (tx, rx) = channel::<Ask>();
    let _ = std::thread::Builder::new().name("players".into()).spawn(move || {
        let mut l = p.players();
        let mut last = (false, String::new());
        let mut wish = Wish::default();
        // something has changed: the page may ask right away, and does not have to wait for its next second
        let (o, before) = (out.clone(), Mutex::new(None::<std::time::Instant>));
        l.watch(Arc::new(move || {
            let mut b = before.lock().unwrap();
            if b.is_none_or(|t| t.elapsed() > Duration::from_millis(150)) {
                *b = Some(std::time::Instant::now());
                script(&o, "window.__nowSoon&&window.__nowSoon()");
            }
        }));
        for a in rx {
            match a {
                Ask::Control(id, app, what) => {
                    l.control(&app, what);
                    if let Some(id) = id {
                        script(&out, bridge::answer(id, Ok("".into())));
                    }
                }
                Ask::All(id) => {
                    let all: Vec<_> = l
                        .all()
                        .into_iter()
                        .map(|s| json!({ "app": s.app, "name": s.name, "browser": s.browser, "playing": s.playing, "title": s.title, "artist": s.artist }))
                        .collect();
                    script(&out, bridge::answer(id, Ok(all.into())));
                }
                Ask::Link(id, u) => {
                    if !l.link(&u) {
                        p.open(&u);
                    }
                    script(&out, bridge::answer(id, Ok("".into())));
                }
                Ask::Now(..) | Ask::Look => {
                    if let Ask::Now(_, w) = &a {
                        wish.clone_from(w);
                    }
                    let n = l.now(&wish);
                    let is = n.as_ref().map_or((false, String::new()), |s| (s.playing, format!("{} \u{2014} {}", s.title, s.artist)));
                    if is != last {
                        last = is.clone();
                        let _ = out.send_event(News::Song(is.0, is.1));
                    }
                    if let Ask::Now(id, _) = a {
                        let v = n.map_or(Value::Null, |s| {
                            json!({
                                "state": if s.playing { "playing" } else { "paused" }, "title": s.title, "artist": s.artist, "pos": s.pos, "dur": s.dur, "app": s.app,
                                "name": s.name, "browser": s.browser, "link": s.link,
                                "cover": match s.cover { Cover::None => String::new(), Cover::Address(a) => a, Cover::Picture(d) => covers.keep(d) },
                            })
                        });
                        script(&out, bridge::answer(id, Ok(v)));
                    }
                }
            }
        }
    });
    tx
}

impl App {
    /// Gives false when the program should end.
    fn news(&mut self, n: News) -> bool {
        match n {
            News::Script(s) => self.js(&s),
            News::Sound(s) => self.stage.news(&s),
            News::Late => {
                say!("The page did not answer within {} seconds.", trial::PATIENCE);
                self.stage.end();
                trial::clean();
                std::process::exit(1);
            }
            News::Updated => {
                self.quietly = !self.shown;
                return self.act("again");
            }
            News::Do(w) => return self.act(&w),
            News::Args(a) => {
                let quiet = a.iter().all(|x| x.starts_with("--")) && !a.is_empty();
                if !quiet {
                    self.show();
                }
                return self.arguments(&a);
            }
            News::Song(playing, text) => {
                self.song = text;
                if playing && !self.was_playing && !self.shown && self.s.on("autoShow", false) {
                    self.show();
                }
                self.was_playing = playing;
                self.symbol_state();
            }
            News::State => self.state(),
            News::Stage(Heard::Message(m)) => {
                if let Some(c) = bridge::read(&m, &self.key) {
                    return self.call(c);
                }
            }
            News::Stage(Heard::Closed) => return self.close(),
            News::Stage(Heard::Moved) => self.moved(),
            News::Stage(Heard::Full(on)) => {
                // (the window has keys of its own for this)
                if on != (self.mode == Mode::Full) {
                    self.mode = if on { Mode::Full } else { Mode::Window };
                    self.s.set("full", on);
                    self.s.set("mini", false);
                    self.js(&format!("window.__mode='{}'", self.mode_name()));
                    self.state();
                }
            }
            News::Stage(Heard::Link(u)) => self.p.open(&u),
            News::Stage(Heard::About) => self.state(),
            News::Stage(Heard::Failed(why)) => {
                // (the platform remembers it, so the next start takes the other kind of window)
                log(&format!("window: {why}"));
                self.again = true;
                return false;
            }
            News::Stage(Heard::Ready) => {
                self.ready = true;
                self.js(&format!("window.__mode='{}'", self.mode_name()));
                if self.shown {
                    self.js("window.__show&&window.__show()");
                }
                self.stage.tend();
                self.power();
                self.state();
            }
            News::Power => {
                self.stage.tend();
                self.power();
                if !self.shown {
                    let _ = self.ask.send(Ask::Look);
                }
            }
        }
        true
    }

    fn js(&self, s: &str) {
        self.stage.js(s);
    }

    /// Gives false when the program should end.
    fn arguments(&mut self, a: &[String]) -> bool {
        let mut i = a.iter();
        let mut got = false;
        while let Some(x) = i.next() {
            match x.as_str() {
                "--quiet" => {}
                "--devtools" => self.stage.tools(),
                "--page" => {
                    let name = i.next().cloned().unwrap_or_default();
                    self.js(&format!("setTimeout(()=>window.__menu&&window.__menu({}),{})", bridge::js(&name), if self.ready { 0 } else { 900 }));
                }
                "--login" => {}
                "--engine" => {
                    let pick = i.next().cloned().unwrap_or_default();
                    if ["auto", "browser", "own"].contains(&pick.as_str()) && self.s.get("engine").as_str().unwrap_or("auto") != pick {
                        self.engine(&pick);
                    }
                }
                x if x.starts_with("--") => {
                    if !self.act(&x[2..]) {
                        return false;
                    }
                }
                x => got |= store::receive(&self.f, Path::new(x.trim_start_matches("file://"))),
            }
        }
        if got {
            self.js("window.__inbox&&window.__inbox()");
        }
        true
    }

    // ----- what the page asks
    fn call(&mut self, c: Call) -> bool {
        let id = c.id;
        let done = |r: Result<Value, String>| script(&self.out, bridge::answer(id, r));
        let at_the_side = |w: Box<dyn FnOnce() -> Result<Value, String> + Send>| {
            let out = self.out.clone();
            std::thread::spawn(move || script(&out, bridge::answer(id, w())));
        };
        match c.op.as_str() {
            "now" => drop(self.ask.send(Ask::Now(id, c.wish()))),
            "players" => drop(self.ask.send(Ask::All(id))),
            // which services have a program here, and one of them, opened
            "services" => {
                let p = self.p.clone();
                at_the_side(Box::new(move || Ok(p.installed().into())));
            }
            "openApp" => {
                let p = self.p.clone();
                at_the_side(Box::new(move || Ok(p.start(&c.text("app")).into())));
            }
            "playLink" => {
                let u = c.text("uri");
                if services::spotify_link(&u) {
                    let _ = self.ask.send(Ask::Link(id, u));
                } else {
                    done(Err("that is not a link to Spotify".into()));
                }
            }
            // somebody signs in on a page of the browser, and that page comes back to this computer with the answer
            "door" => at_the_side(Box::new(move || door::wait(&c.text("do")).map(Value::from))),
            "player" => {
                let what = match c.text("do").as_str() {
                    "playpause" => Some(Do::PlayPause),
                    "next" => Some(Do::Next),
                    "previous" => Some(Do::Previous),
                    "seek" => Some(Do::Seek(c.number("to").max(0.0))),
                    _ => None,
                };
                match what {
                    Some(w) => drop(self.ask.send(Ask::Control(Some(id), c.text("app"), w))),
                    None => done(Ok("".into())),
                }
            }
            "clock" => done(Ok(self.ears.clock(self.p.latency()))),
            "forget" => {
                self.ears.heard.forget(c.number("before"));
                done(Ok("".into()));
            }
            "heard" => {
                let (ears, f) = (self.ears.clone(), self.f.clone());
                at_the_side(Box::new(move || {
                    let name = c.text("name");
                    if !listen::plain(&name, false) {
                        return Err("name".into());
                    }
                    let p = ears.heard.save(c.number("from"), c.number("to"), &f.sound().join(name)).map_err(|e| e.to_string())?;
                    Ok(json!({ "rate": p.rate, "ch": 2, "n": p.frames, "marks": p.marks.iter().map(|m| json!([m.0, m.1])).collect::<Vec<_>>() }))
                }));
            }
            "listen" => {
                let f = self.f.clone();
                at_the_side(Box::new(move || {
                    let (tool, jid, job, fresh) = (c.text("tool"), c.text("id"), c.text("job"), c.text("fresh"));
                    let trim = c.d.get("trim").and_then(|t| Some((t.get(0)?.as_str()?.to_string(), t.get(1)?.as_u64()? as usize)));
                    let j = listen::Job {
                        tool: if tool == "ears" { "ears" } else { "sync" },
                        id: &jid,
                        job: &job,
                        fresh: &fresh,
                        trim: trim.as_ref().map(|t| (t.0.as_str(), t.1)),
                    };
                    listen::run(&f.sound(), &f.model(j.tool)?, j).map(Value::from)
                }));
            }
            "drop" => {
                store::drop_files(&self.f.sound(), &c.d["files"]);
                done(Ok("".into()));
            }
            "awake" => {
                self.p.awake(c.d["on"].as_bool().unwrap_or(false));
                done(Ok("".into()));
            }
            "open" => {
                let u = c.text("url");
                if is_web(&u) {
                    self.p.open(&u);
                }
                done(Ok("".into()));
            }
            "copy" => {
                let t = c.text("text");
                done(match self.p.copy(&t) {
                    Some(()) => Ok("".into()),
                    None => arboard::Clipboard::new().and_then(|mut b| b.set_text(t)).map(|_| "".into()).map_err(|e| e.to_string()),
                });
            }
            "paste" => {
                let t = self.p.paste().or_else(|| arboard::Clipboard::new().and_then(|mut b| b.get_text()).ok()).unwrap_or_default();
                done(Ok(t.chars().take(4000).collect::<String>().into()));
            }
            "give" => {
                let (f, p) = (self.f.clone(), self.p.clone());
                at_the_side(Box::new(move || {
                    let to = store::give(&f, &c.text("name"), &c.text("data"))?;
                    p.reveal(&to);
                    Ok("Downloads".into())
                }));
            }
            "inbox" => {
                let f = self.f.clone();
                at_the_side(Box::new(move || Ok(store::inbox(&f))));
            }
            "files" if c.text("do") == "reveal" => {
                self.p.open(&store::mod_folder(&self.f.mods(), &c.text("path")).to_string_lossy());
                done(Ok("".into()));
            }
            "files" => {
                let f = self.f.clone();
                at_the_side(Box::new(move || store::files(&f.mods(), &c.d)));
            }
            // a newer version, see update.rs
            "update" => {
                let (up, p, out, quiet) = (self.up.clone(), self.p.clone(), self.out.clone(), !self.shown);
                match c.text("do").as_str() {
                    "how" => done(Ok(up.how(&*p))),
                    "get" => done(up.get(&*p, &c.text("v")).map(|_| "".into())),
                    "stop" => {
                        up.stop();
                        done(Ok("".into()));
                    }
                    "install" => at_the_side(Box::new(move || {
                        if up.install(&*p, quiet)? == Then::Again {
                            let _ = out.send_event(News::Updated);
                        }
                        Ok("".into())
                    })),
                    _ => done(Ok(up.state(&*p))),
                }
            }
            // the page has drawn some pictures, so this way of drawing works
            "alive" => {
                self.p.alive();
                done(Ok("".into()));
            }
            // a trial: the page is there, it wants a hundred pieces of news, and it tells what it has measured
            "ready" => {
                self.began = crate::clock::now();
                done(Ok("".into()));
            }
            "echo" if self.trying => {
                for _ in 0..c.number("n").min(200.0) as usize {
                    self.stage.news(crate::beat::SILENT);
                }
                done(Ok("".into()));
            }
            "tried" if self.trying => {
                let (text, good) = trial::words(&c.d, self.began);
                say!("{text}");
                self.stage.end();
                trial::clean();
                std::process::exit(if good { 0 } else { 1 });
            }
            // everything the page has stored, for the day when another engine shows it
            "keep" => {
                done(self.p.keep(&self.f.data, &c.d["all"]).map(|_| "".into()));
                if self.again {
                    return false;
                }
            }
            "engine" => {
                done(Ok("".into()));
                self.engine(&c.text("pick"));
            }
            "window" => {
                let w = c.text("do");
                done(Ok("".into()));
                return self.act(&w);
            }
            x => done(Err(format!("{x} is not known here"))),
        }
        true
    }

    /// Another program is to draw the page. That needs a new start.
    fn engine(&mut self, pick: &str) {
        self.s.set("engine", pick);
        self.p.forget_trouble(&self.s);
        self.again = true;
        // (the page answers with `keep`, and then it happens. If it is stuck, it goes on without it)
        self.js("window.__lyricsKeep&&window.__lyricsKeep()");
        let out = self.out.clone();
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(1500));
            let _ = out.send_event(News::Do("again".into()));
        });
    }

    // ----- what a button, a key, the symbol or another start of the program wants. Gives false when the program should end
    fn act(&mut self, w: &str) -> bool {
        match w {
            "show" => self.show(),
            "toggle" => {
                if self.shown {
                    self.hide();
                } else {
                    self.show();
                }
            }
            // "Close the show" in the page
            "hide" | "close" => return self.close(),
            "quit" => {
                self.keep_place();
                return false;
            }
            "again" => {
                self.again = true;
                return false;
            }
            "full" => self.go(if self.mode == Mode::Full { Mode::Window } else { Mode::Full }),
            "windowed" => {
                if self.mode == Mode::Full {
                    self.go(Mode::Window);
                }
            }
            "mini" => self.go(if self.mode == Mode::Mini { Mode::Window } else { Mode::Mini }),
            "drag" => self.stage.drag(),
            "ontop" => {
                self.s.set("onTop", !self.s.on("onTop", false));
                self.stage.on_top(self.mode == Mode::Mini || self.s.on("onTop", false));
            }
            "autoshow" => self.s.set("autoShow", !self.s.on("autoShow", false)),
            "login" => {
                if let Err(e) = self.p.set_login(!self.p.login()) {
                    log(&format!("login: {e}"));
                }
            }
            "audio" => {
                self.s.set("audio", !self.s.on("audio", true));
                self.ears.want(self.shown && self.s.on("audio", true));
            }
            "display" => self.next_display(),
            "snapshot" => self.picture(),
            "clips" => {
                let d = self.f.clips();
                let _ = std::fs::create_dir_all(&d);
                self.p.open(&d.to_string_lossy());
            }
            "playpause" => drop(self.ask.send(Ask::Control(None, String::new(), Do::PlayPause))),
            "next" => drop(self.ask.send(Ask::Control(None, String::new(), Do::Next))),
            "previous" => drop(self.ask.send(Ask::Control(None, String::new(), Do::Previous))),
            "settings" => {
                self.show();
                self.js("window.__menu&&window.__menu('Settings')");
            }
            "reload" => {
                self.ready = false;
                self.stage.reload();
            }
            "state" => {}
            _ => log(&format!("nobody knows {w}")),
        }
        self.state();
        true
    }

    fn mode_name(&self) -> &'static str {
        match self.mode {
            Mode::Window => "window",
            Mode::Full => "cover",
            Mode::Mini => "mini",
        }
    }

    fn go(&mut self, m: Mode) {
        self.keep_place();
        self.mode = m;
        self.s.set("full", m == Mode::Full);
        self.s.set("mini", m == Mode::Mini);
        self.show();
    }

    fn slot(&self) -> Option<&'static str> {
        match self.mode {
            Mode::Window => Some("windowFrame"),
            Mode::Mini => Some("miniFrame"),
            Mode::Full => None,
        }
    }

    fn moved(&mut self) {
        // (a window that is just being put somewhere reports places on the way)
        if !self.shown || self.settling.elapsed() < Duration::from_millis(900) {
            return;
        }
        if let Some(p) = self.stage.place() {
            self.frame = Some(p);
        }
    }

    fn keep_place(&mut self) {
        if let (Some(n), Some(p)) = (self.slot(), self.frame.take()) {
            if p[2] > 200.0 && p[3] > 100.0 {
                self.s.set(n, json!(p.map(f64::round)));
            }
        }
    }

    /// The place from the last time.
    fn old_place(&self) -> Option<[f64; 4]> {
        let v: Vec<f64> = self.s.get(self.slot()?).as_array()?.iter().filter_map(Value::as_f64).collect();
        v.try_into().ok()
    }

    fn show(&mut self) {
        let was = self.shown;
        self.shown = true;
        self.settling = std::time::Instant::now();
        self.stage.show(&Want {
            mode: self.mode,
            on_top: self.mode == Mode::Mini || self.s.on("onTop", false),
            place: self.old_place(),
            display: self.s.get("display").as_str().map(String::from),
        });
        self.js(&format!("window.__mode='{}'", self.mode_name()));
        if !was {
            self.js("window.__show&&window.__show()");
        }
        self.ears.want(self.s.on("audio", true));
        self.power();
        self.state();
    }

    fn hide(&mut self) {
        if !self.shown {
            return;
        }
        self.keep_place();
        self.shown = false;
        self.js("window.__hide&&window.__hide()");
        self.stage.hide();
        self.ears.want(false);
        self.state();
    }

    /// The window goes away. The program stays only when it is told to open again with the music.
    fn close(&mut self) -> bool {
        if self.symbol.is_some() && self.s.on("autoShow", false) {
            self.hide();
            return true;
        }
        self.keep_place();
        false
    }

    fn next_display(&mut self) {
        if let Some(n) = self.stage.next_display(self.mode == Mode::Full) {
            self.s.set("display", n);
        }
    }

    /// Everything is over. Or it begins again, with another engine.
    fn end(&mut self) {
        self.keep_place();
        self.stage.end();
        self.p.ended();
        if self.again {
            self.p.again(self.quietly);
        }
    }

    fn picture(&mut self) {
        if !self.shown {
            return;
        }
        let d = self.f.clips();
        if std::fs::create_dir_all(&d).is_err() {
            return;
        }
        let mut n = 1;
        let mut to = d.join("Lyrics.png");
        while to.exists() {
            n += 1;
            to = d.join(format!("Lyrics {n}.png"));
        }
        let out = self.out.clone();
        self.stage.picture(
            to,
            Box::new(move |f| {
                let text = match f {
                    Some(f) => format!("Saved as {}", f.file_name().unwrap_or_default().to_string_lossy()),
                    None => "The picture could not be saved".into(),
                };
                script(&out, format!("window.__toast&&window.__toast({},2600)", bridge::js(&text)));
            }),
        );
    }

    fn power(&self) {
        self.js(&format!("window.__power&&window.__power({})", self.p.power()));
    }

    /// Tells the page and the symbol what is switched on. The page shows a switch for everything that is named here.
    fn state(&self) {
        let mut o = json!({
            "full": self.mode == Mode::Full, "mini": self.mode == Mode::Mini, "autoShow": self.s.on("autoShow", false), "login": self.p.login(),
            "audio": self.s.on("audio", true), "displays": self.stage.displays(), "pictures": true, "version": VERSION,
        });
        if self.p.has(Can::OnTop) {
            o["onTop"] = self.s.on("onTop", false).into();
        }
        if self.symbol.is_none() {
            o.as_object_mut().map(|m| m.remove("autoShow"));
        }
        let e = self.stage.about();
        if !e.is_null() {
            o["engine"] = e;
        }
        let t = self.ears.trouble();
        if !t.is_empty() {
            o["audioTrouble"] = t.into();
        }
        self.js(&format!("window.__shell&&window.__shell({o})"));
        self.symbol_state();
    }

    fn symbol_state(&self) {
        let Some(s) = &self.symbol else { return };
        let bpm = self.ears.bpm();
        let tail = if bpm > 0.0 && self.was_playing { format!("  ({bpm:.0} BPM)") } else { String::new() };
        s.song.set_text(if self.song.is_empty() { "Nothing is playing".into() } else { self.song.replace('&', "&&") + &tail });
        s.show.set_text(if self.shown { "Hide the show" } else { "Show the show" });
        s.full.set_checked(self.mode == Mode::Full);
        s.mini.set_checked(self.mode == Mode::Mini);
        if let Some(t) = &s.on_top {
            t.set_checked(self.s.on("onTop", false));
        }
        s.auto.set_checked(self.s.on("autoShow", false));
        s.login.set_checked(self.p.login());
    }

    fn make_symbol(&self) -> Option<Symbol> {
        if !self.p.has(Can::Tray) {
            return None;
        }
        let item = |id: &str, t: &str| MenuItem::with_id(id, t, true, None);
        let check = |id: &str, t: &str| CheckMenuItem::with_id(id, t, true, false, None);
        let line = PredefinedMenuItem::separator;
        let s = (
            MenuItem::with_id("song", "Nothing is playing", false, None),
            item("toggle", "Show the show"),
            check("full", "Full screen"),
            check("mini", "Small window in a corner"),
            self.p.has(Can::OnTop).then(|| check("ontop", "Stay on top of other windows")),
            check("autoshow", "Open when music starts"),
            check("login", "Open when I log in"),
        );
        let m = Menu::new();
        let r = (|| -> tray_icon::menu::Result<()> {
            m.append_items(&[
                &s.0,
                &item("playpause", "Play or pause"),
                &item("next", "Next song"),
                &item("previous", "Previous song"),
                &line(),
                &s.1,
                &s.2,
                &s.3,
            ])?;
            if let Some(t) = &s.4 {
                m.append(t)?;
            }
            m.append_items(&[
                &line(),
                &item("snapshot", "Take a picture"),
                &item("clips", "Open the folder with pictures"),
                &line(),
                &s.5,
                &s.6,
                &item("settings", "Settings"),
                &item("reload", "Load the page again"),
                &line(),
                &item("quit", "Quit Lyrics"),
            ])
        })();
        r.ok()?;
        let out = self.out.clone();
        MenuEvent::set_event_handler(Some(Arc::new(move |e: MenuEvent| drop(out.send_event(News::Do(e.id.0))))));
        let out = self.out.clone();
        TrayIconEvent::set_event_handler(Some(move |e: TrayIconEvent| {
            if let TrayIconEvent::DoubleClick { .. } = e {
                let _ = out.send_event(News::Do("show".into()));
            }
        }));
        let (rgba, w, h) = icon_data();
        let i = tray_icon::Icon::from_rgba(rgba, w, h).ok()?;
        let icon = TrayIconBuilder::new()
            .with_icon(i)
            .with_tooltip("Lyrics")
            .with_menu(Box::new(m))
            .build()
            .map_err(|e| log(&format!("symbol: {e}")))
            .ok()?;
        Some(Symbol { _icon: icon, song: s.0, show: s.1, full: s.2, mini: s.3, on_top: s.4, auto: s.5, login: s.6 })
    }

    fn make_keys(&self) -> Option<GlobalHotKeyManager> {
        if !self.p.has(Can::Keys) {
            return None;
        }
        let m = GlobalHotKeyManager::new().map_err(|e| log(&format!("keys: {e}"))).ok()?;
        let mine = self.s.get("keys");
        let l: Arc<Mutex<Vec<(u32, &'static str)>>> = Arc::default();
        for (what, key) in KEYS {
            let k = mine.get(what).and_then(Value::as_str).unwrap_or(key);
            if k.is_empty() {
                continue;
            }
            match HotKey::from_str(k).map_err(|e| e.to_string()).and_then(|h| m.register(h).map(|_| h.id()).map_err(|e| e.to_string())) {
                Ok(id) => l.lock().unwrap().push((id, what)),
                Err(e) => log(&format!("key {k}: {e}")),
            }
        }
        let out = self.out.clone();
        GlobalHotKeyEvent::set_event_handler(Some(move |e: GlobalHotKeyEvent| {
            if e.state() == HotKeyState::Pressed {
                if let Some(x) = l.lock().unwrap().iter().find(|x| x.0 == e.id()) {
                    let _ = out.send_event(News::Do(x.1.into()));
                }
            }
        }));
        Some(m)
    }
}
