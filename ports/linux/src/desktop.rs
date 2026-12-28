// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Everything around the window on a Linux desktop.
use crate::{browser, graphics, players::Mpris, sound, storage};
use gtk::prelude::*;
use lyrics_shared::stage::{Done, Page, Stage};
use lyrics_shared::tao::platform::unix::WindowExtUnix;
use lyrics_shared::tao::window::Window;
use lyrics_shared::update::{silent, trouble, Kind, Then, Trouble};
use lyrics_shared::wry::{Result as Wry, WebView, WebViewBuilder, WebViewBuilderExtUnix, WebViewExtUnix};
use lyrics_shared::{log, serde_json, Can, Extra, Folders, Platform, Players, Settings, Sink};
use serde_json::{json, Value};
use std::fs;
use std::net::TcpListener;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex};
use webkit2gtk::{HardwareAccelerationPolicy, SettingsExt, SnapshotOptions, SnapshotRegion, WebViewExt};

#[derive(Default)]
pub struct Linux {
    speakers: Arc<sound::Speakers>,
    /// the browser that shows the page, if there is one
    program: Option<(PathBuf, String)>,
    /// its server for the page, until the window takes it
    door: Mutex<Option<(TcpListener, u16)>>,
    /// a name for who stores things for the page at the moment
    keeper: String,
    /// the wish that the screen stays on, and its number
    awake: Mutex<Option<(dbus::blocking::Connection, u32)>>,
    data: PathBuf,
    pick: String,
}

impl Linux {
    /// Chooses the engine. A browser is much faster at drawing than the web view of the system, so it comes first when
    /// there is one, unless somebody has picked the other.
    pub fn new() -> Linux {
        let mut me = Linux { keeper: "own".into(), pick: "auto".into(), ..Linux::default() };
        let args: Vec<String> = std::env::args().skip(1).collect();
        if args.iter().any(|a| ["--help", "-h", "--version"].contains(&a.as_str())) {
            return me;
        }
        let Ok(f) = Folders::find() else { return me };
        me.data = f.data.clone();
        let s = Settings::load(f.data.join("window.json"));
        if let Some(p) = args.iter().position(|a| a == "--engine").and_then(|i| args.get(i + 1)) {
            s.set("engine", p.as_str());
            me.forget_trouble(&s);
        }
        let pick = std::env::var("LYRICS_ENGINE").ok().or_else(|| s.get("engine").as_str().map(String::from)).unwrap_or_default();
        me.pick = if ["own", "browser"].contains(&pick.as_str()) { pick } else { "auto".into() };
        if me.pick != "own" {
            me.program = browser::find().filter(|(p, _)| s.get("engineBad") != browser::stamp(p).as_str());
        }
        if args.iter().any(|a| a == "--check") {
            return me;
        }
        if me.program.is_some() {
            match browser::listen(&s) {
                Ok(d) => {
                    me.keeper = format!("browser:{}", d.1);
                    me.door = Mutex::new(Some(d));
                }
                Err(e) => {
                    log(&format!("browser: no address for the page: {e}"));
                    me.program = None;
                }
            }
        }
        if me.program.is_none() {
            graphics::prepare(&f.data, wayland());
        }
        me
    }
}

/// Things that have to be decided before the toolkit starts.
pub fn prepare() {
    // the name under which the desktop finds our icon and groups our windows
    gtk::glib::set_prgname(Some("lyrics"));
    gtk::glib::set_application_name("Lyrics");
}

pub fn wayland() -> bool {
    std::env::var_os("WAYLAND_DISPLAY").is_some_and(|v| !v.is_empty()) && std::env::var("GDK_BACKEND").map_or(true, |b| !b.starts_with("x11"))
}

/// The command that installs a browser which can show the page, for the systems that have one ready.
fn get_a_browser() -> Option<&'static str> {
    let has = |p: &str| Path::new("/usr/bin").join(p).exists();
    // (Ubuntu only has one in a cage, which does not help)
    [("pacman", "sudo pacman -S chromium"), ("dnf", "sudo dnf install chromium"), ("zypper", "sudo zypper install chromium")]
        .iter()
        .find(|c| has(c.0))
        .map(|c| c.1)
        .or_else(|| (has("apt-get") && !Path::new("/snap").exists()).then_some("sudo apt install chromium"))
}

/// The symbol next to the clock needs a library that some desktops do not have.
fn tray_library() -> bool {
    ["libayatana-appindicator3.so.1", "libappindicator3.so.1"].iter().any(|n| {
        let c = std::ffi::CString::new(*n).expect("a name");
        // SAFETY: the library is only opened to see if it is there
        let h = unsafe { libc::dlopen(c.as_ptr(), libc::RTLD_LAZY) };
        !h.is_null()
    })
}

/// The entries of the menu that belong to a music service, from packages, Flatpak and Snap alike.
fn programs() -> Vec<(&'static str, gtk::gio::AppInfo)> {
    use lyrics_shared::services::service;
    gtk::gio::AppInfo::all()
        .into_iter()
        .filter(|a| a.should_show())
        .filter_map(|a| Some((service(&a.name()).or_else(|| service(&a.id()?))?, a)))
        .collect()
}

fn root() -> bool {
    // SAFETY: only asks for a number
    unsafe { libc::geteuid() == 0 }
}

/// May this person change what is in the folder?
fn writable(d: &Path) -> bool {
    use std::os::unix::ffi::OsStrExt;
    // SAFETY: the text lives until the call is over
    let may = |d: &Path| std::ffi::CString::new(d.as_os_str().as_bytes()).is_ok_and(|c| unsafe { libc::access(c.as_ptr(), libc::W_OK) == 0 });
    may(d) && d.parent().is_some_and(may)
}

fn autostart() -> Option<PathBuf> {
    let d = std::env::var_os("XDG_CONFIG_HOME").map(PathBuf::from).or_else(|| Some(PathBuf::from(std::env::var_os("HOME")?).join(".config")))?;
    Some(d.join("autostart/lyrics.desktop"))
}

fn start(program: &str, args: &[&str]) -> bool {
    Command::new(program)
        .args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map(|mut c| {
            // (somebody has to pick up the result, or it stays in the list of programs)
            std::thread::spawn(move || c.wait());
        })
        .is_ok()
}

/// The desktop's clipboard. (GTK crashes on Wayland when there is neither a keyboard nor a mouse, so not then.)
fn clipboard() -> Option<gtk::Clipboard> {
    if !gtk::is_initialized_main_thread() {
        return None;
    }
    gtk::gdk::Display::default()?.default_seat()?;
    Some(gtk::Clipboard::get(&gtk::gdk::SELECTION_CLIPBOARD))
}

impl Platform for Linux {
    fn name(&self) -> &'static str {
        "linux"
    }
    fn players(&self) -> Box<dyn Players> {
        Box::<Mpris>::default()
    }
    fn hear(&self, sink: Sink, go: &dyn Fn() -> bool) -> Result<(), String> {
        sound::hear(&self.speakers, sink, go)
    }
    fn latency(&self) -> f64 {
        self.speakers.latency()
    }
    fn open(&self, what: &str) {
        if !start("xdg-open", &[what]) {
            log(&format!("xdg-open is missing, so {what} was not opened"));
        }
    }
    fn reveal(&self, file: &Path) {
        // file managers can mark a file; if none answers, its folder is opened
        let uri = gtk::glib::filename_to_uri(file, None).map(|u| u.to_string()).unwrap_or_default();
        let told = Command::new("dbus-send")
            .args(["--session", "--print-reply", "--dest=org.freedesktop.FileManager1", "--type=method_call", "/org/freedesktop/FileManager1"])
            .args(["org.freedesktop.FileManager1.ShowItems", &format!("array:string:{uri}"), "string:"])
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .status();
        if !told.is_ok_and(|s| s.success()) {
            if let Some(d) = file.parent() {
                self.open(&d.to_string_lossy());
            }
        }
    }
    // (the clipboard belongs to the program that has filled it, so it has to be one that stays, and on Wayland one with a window)
    fn copy(&self, text: &str) -> Option<()> {
        clipboard()?.set_text(text);
        Some(())
    }
    fn paste(&self) -> Option<String> {
        Some(clipboard()?.wait_for_text().map(|t| t.to_string()).unwrap_or_default())
    }
    fn installed(&self) -> Vec<&'static str> {
        let mut l: Vec<_> = programs().into_iter().map(|p| p.0).collect();
        l.sort_unstable();
        l.dedup();
        l
    }
    fn start(&self, service: &str) -> bool {
        let Some((_, a)) = programs().into_iter().find(|p| p.0 == service) else { return false };
        a.launch(&[], gtk::gio::AppLaunchContext::NONE).map_err(|e| log(&format!("{service}: {e}"))).is_ok()
    }
    // (every desktop has this service. The connection has to stay open, or the desktop forgets about it)
    fn awake(&self, on: bool) {
        let mut a = self.awake.lock().unwrap();
        if on == a.is_some() {
            return;
        }
        let ask = |c: &dbus::blocking::Connection| {
            let p = c.with_proxy("org.freedesktop.ScreenSaver", "/org/freedesktop/ScreenSaver", std::time::Duration::from_millis(600));
            p.method_call("org.freedesktop.ScreenSaver", "Inhibit", ("Lyrics", "A show of words is running")).map(|(n,): (u32,)| n)
        };
        *a = match a.take() {
            None => dbus::blocking::Connection::new_session().and_then(|c| ask(&c).map(|n| (c, n))).map_err(|e| log(&format!("awake: {e}"))).ok(),
            Some((c, n)) => {
                let p = c.with_proxy("org.freedesktop.ScreenSaver", "/org/freedesktop/ScreenSaver", std::time::Duration::from_millis(600));
                let _: Result<(), _> = p.method_call("org.freedesktop.ScreenSaver", "UnInhibit", (n,));
                None
            }
        };
    }
    fn power(&self) -> bool {
        let mut mains = vec![];
        for e in fs::read_dir("/sys/class/power_supply").into_iter().flatten().flatten() {
            let read = |n: &str| fs::read_to_string(e.path().join(n)).unwrap_or_default().trim().to_string();
            if read("type") == "Mains" || read("type") == "USB" {
                mains.push(read("online") == "1");
            }
        }
        // a computer without a battery has no such list, and it is always plugged in
        mains.is_empty() || mains.contains(&true)
    }
    fn login(&self) -> bool {
        autostart().is_some_and(|f| f.exists())
    }
    fn set_login(&self, on: bool) -> Result<(), String> {
        let f = autostart().ok_or("there is no home folder")?;
        if !on {
            return fs::remove_file(f).map_err(|e| e.to_string());
        }
        let me =
            std::env::var("APPIMAGE").or_else(|_| std::env::current_exe().map(|p| p.to_string_lossy().to_string())).map_err(|e| e.to_string())?;
        let me = me.replace('\\', "\\\\").replace('"', "\\\"");
        fs::create_dir_all(f.parent().unwrap_or(Path::new("/"))).map_err(|e| e.to_string())?;
        fs::write(f, format!("[Desktop Entry]\nType=Application\nName=Lyrics\nExec=\"{me}\" --quiet\nIcon=lyrics\nX-GNOME-Autostart-enabled=true\n"))
            .map_err(|e| e.to_string())
    }
    fn view(&self, b: WebViewBuilder, w: &Window) -> Wry<WebView> {
        let place = w.default_vbox().ok_or(lyrics_shared::wry::Error::UnsupportedWindowHandle)?;
        let v = b.build_gtk(place)?;
        if let Some(s) = WebViewExt::settings(&v.webview()) {
            s.set_hardware_acceleration_policy(HardwareAccelerationPolicy::Always);
            s.set_enable_webgl(true);
            s.set_enable_webaudio(true);
            s.set_enable_mediasource(true);
            s.set_enable_encrypted_media(false);
            s.set_media_playback_requires_user_gesture(false);
            s.set_enable_write_console_messages_to_stdout(std::env::var_os("LYRICS_LOG").is_some());
            s.set_enable_back_forward_navigation_gestures(false);
            s.set_user_agent_with_application_details(Some("Lyrics"), Some(lyrics_shared::VERSION));
        }
        // the menu of the web view has entries like "Back", which make no sense in an app
        v.webview().connect_context_menu(|_, m, _, hit| {
            use webkit2gtk::{ContextMenuExt, HitTestResultExt};
            let _ = m.n_items();
            !hit.context_is_editable() && !hit.context_is_selection()
        });
        Ok(v)
    }
    fn picture(&self, v: &WebView, to: PathBuf, done: Done) {
        v.webview().snapshot(SnapshotRegion::Visible, SnapshotOptions::NONE, None::<&gtk::gio::Cancellable>, move |r| {
            let ok = r.ok().and_then(|s| {
                let mut f = fs::File::create(&to).ok()?;
                let i = gtk::cairo::ImageSurface::try_from(s).ok()?;
                i.write_to_png(&mut f).ok()
            });
            done(ok.map(|_| to));
        });
    }
    fn has(&self, what: Can) -> bool {
        match what {
            Can::Tray => tray_library(),
            // Wayland leaves both to the desktop: windows cannot place themselves, and keys belong to its own settings
            Can::Keys | Can::OnTop => !wayland(),
        }
    }
    fn graphics(&self) -> Value {
        let cards: Vec<Value> = graphics::cards().into_iter().map(|(n, mb, d)| json!([n, mb, d])).collect();
        let hz = (gtk::is_initialized() || gtk::init().is_ok()).then(gtk::gdk::Display::default).flatten().and_then(|d| {
            let m = d.primary_monitor().or_else(|| d.monitor(0))?;
            Some((m.refresh_rate() as f64 / 1000.0).round()).filter(|h| *h > 20.0)
        });
        json!({ "cards": cards, "hz": hz })
    }
    fn stage(&self, page: &Page, s: &Arc<Settings>) -> Option<Box<dyn Stage>> {
        Some(Box::new(browser::Browser::new(page, s, self.program.clone()?, self.door.lock().unwrap().take()?)))
    }
    fn extra(&self, data: &Path) -> Extra {
        if self.program.is_some() {
            storage::fetch_from_before(data);
        }
        // (a browser has a clipboard of its own, and it is the one with the window. It also keeps the screen on by itself)
        let not = if self.program.is_some() { vec!["copy", "paste", "awake"] } else { vec![] };
        Extra { watch: self.program.is_none(), keep: true, not, stored: storage::from_the_other(data, &self.keeper), ..Extra::default() }
    }
    fn drawing(&self) -> Value {
        let way = graphics::way().unwrap_or_default();
        json!({
            "kind": "own", "name": format!("WebKitGTK {}", lyrics_shared::wry::webview_version().unwrap_or_default()), "way": way,
            "used": graphics::card_open().map(|o| o && way != "safe"), "pick": self.pick, "browser": browser::find().map(|b| b.1), "get": get_a_browser(),
        })
    }
    fn shown(&self) {
        graphics::shown();
    }
    fn alive(&self) {
        graphics::alive();
    }
    fn ended(&self) {
        graphics::ended();
    }
    fn keep(&self, data: &Path, all: &Value) -> Result<(), String> {
        storage::keep(data, &self.keeper, all)
    }
    fn forget_trouble(&self, s: &Settings) {
        s.set("engineBad", "");
        s.set("browserWay", Value::Null);
        graphics::forget(&self.data);
    }
    fn again(&self, quiet: bool) {
        use std::os::unix::process::CommandExt;
        let me = std::env::current_exe().map(|p| p.to_string_lossy().trim_end_matches(" (deleted)").to_string()).unwrap_or("lyrics".into());
        let e = Command::new(me).args(quiet.then_some("--quiet")).env_remove("LYRICS_TRY").exec();
        log(&format!("again: {e}"));
    }
    // (every package says in a small file what it is, see package.py)
    fn kind(&self, home: &Path) -> Kind {
        let none = Kind { name: "own", file: String::new(), asks: false };
        let made = fs::read_to_string(home.join("made")).unwrap_or_default();
        let Some((name, end)) = [("deb", "deb"), ("rpm", "rpm"), ("arch", "pkg.tar.zst"), ("tar", "tar.gz")].into_iter().find(|k| k.0 == made.trim())
        else {
            return none;
        };
        let chip = if std::env::consts::ARCH == "aarch64" { "arm64" } else { std::env::consts::ARCH };
        Kind { name, file: format!("Lyrics-Linux-{chip}.{end}"), asks: !(name == "tar" && writable(home)) && !root() }
    }
    fn install(&self, kind: &Kind, file: &Path, home: &Path, _: bool) -> Result<Then, Trouble> {
        let has = |p: &str| ["/usr/bin", "/bin", "/usr/sbin"].iter().any(|d| Path::new(d).join(p).exists());
        let file_name = file.to_string_lossy().to_string();
        let mut what: Vec<String> = match kind.name {
            "deb" => vec!["apt-get", "-o", "DPkg::Lock::Timeout=60", "install", "-y"],
            "rpm" if has("dnf") => vec!["dnf", "install", "-y"],
            "rpm" => vec!["zypper", "--non-interactive", "install", "--allow-unsigned-rpm"],
            "arch" => vec!["pacman", "-U", "--noconfirm"],
            _ => vec![],
        }
        .into_iter()
        .map(String::from)
        .collect();
        if what.is_empty() {
            // the archive brings its own script. It goes to the place where this one lies: <prefix>/lib/lyrics
            let to = file.parent().unwrap_or(Path::new("/tmp")).join("files");
            let prefix = home.parent().and_then(Path::parent).ok_or_else(|| trouble("The folder of the app looks different", true))?;
            fs::create_dir_all(&to).map_err(|e| trouble(e.to_string(), true))?;
            let good = silent("tar").arg("-xzf").arg(file).arg("-C").arg(&to).status().is_ok_and(|s| s.success());
            let script = fs::read_dir(&to).ok().and_then(|l| l.flatten().map(|e| e.path().join("install.sh")).find(|p| p.is_file()));
            let Some(script) = script.filter(|_| good) else { return Err(trouble("The file could not be unpacked. Is the disk full?", false)) };
            what = vec!["env".into(), format!("PREFIX={}", prefix.display()), "sh".into(), script.to_string_lossy().to_string()];
        } else {
            what.push(file_name);
        }
        if kind.asks {
            if !has("pkexec") {
                return Err(trouble("This system cannot ask for your password in a window.", true));
            }
            what.insert(0, "pkexec".into());
        }
        let r = Command::new(&what[0]).args(&what[1..]).stdin(Stdio::null()).output().map_err(|e| trouble(format!("{}: {e}", what[0]), true))?;
        match r.status.code() {
            Some(0) => Ok(Then::Again),
            Some(126) if kind.asks => Err(Trouble::default()),
            Some(127) if kind.asks => Err(trouble("This desktop has no window that asks for your password.", true)),
            _ => {
                let all = [r.stdout, r.stderr].concat();
                let all = String::from_utf8_lossy(&all);
                log(&format!("update: {all}"));
                let last = all.lines().map(str::trim).rfind(|l| !l.is_empty()).unwrap_or("nothing").chars().take(200).collect::<String>();
                Err(trouble(format!("The new version could not be installed. The last thing the installer said: {last}"), true))
            }
        }
    }
    fn more(&self) -> Vec<String> {
        let mut l = vec![match &self.program {
            Some((p, n)) => format!("Engine:     {n}, {}", p.display()),
            None if self.pick == "own" => "Engine:     WebKitGTK, as you picked".into(),
            None => format!("Engine:     WebKitGTK. A browser would be faster{}", get_a_browser().map_or(String::new(), |c| format!(": {c}"))),
        }];
        let desk = std::env::var("XDG_CURRENT_DESKTOP").unwrap_or_default();
        l.push(format!("Desktop:    {} on {}", if desk.is_empty() { "unknown" } else { &desk }, if wayland() { "Wayland" } else { "X11" }));
        if let Some(v) = graphics::nvidia() {
            let set = fs::read_to_string("/sys/module/nvidia_drm/parameters/modeset")
                .map(|m| format!(", nvidia_drm.modeset {}", m.trim()))
                .unwrap_or_default();
            l.push(format!("NVIDIA:     driver {v}{set}"));
        }
        l
    }
    fn tell(&self, title: &str, text: &str, _: &str) {
        if gtk::init().is_err() {
            return;
        }
        let d = gtk::MessageDialog::new(None::<&gtk::Window>, gtk::DialogFlags::MODAL, gtk::MessageType::Error, gtk::ButtonsType::Close, title);
        d.set_secondary_text(Some(text));
        d.run();
    }
}
