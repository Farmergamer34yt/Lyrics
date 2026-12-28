// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Everything around the window on Windows.
use crate::{apps, players::Controls, sound, store};
use lyrics_shared::tao::window::Window;
use lyrics_shared::update::{silent, trouble, Kind, Then, Trouble};
use lyrics_shared::wry::{self, MemoryUsageLevel, Result as Wry, WebView, WebViewBuilder, WebViewBuilderExtWindows, WebViewExtWindows};
use lyrics_shared::{log, Can, Extra, Platform, Players, Sink};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use webview2_com::CapturePreviewCompletedHandler;
use webview2_com::Microsoft::Web::WebView2::Win32::{ICoreWebView2Environment8, COREWEBVIEW2_CAPTURE_PREVIEW_IMAGE_FORMAT_PNG};
use windows::core::{w, Interface, HSTRING, PCWSTR};
use windows::Win32::Foundation::{CloseHandle, ERROR_SUCCESS, HANDLE};
use windows::Win32::Graphics::Dxgi::{CreateDXGIFactory1, IDXGIFactory1, DXGI_ADAPTER_FLAG_SOFTWARE};
use windows::Win32::Graphics::Gdi::{EnumDisplaySettingsW, DEVMODEW, ENUM_CURRENT_SETTINGS};
use windows::Win32::System::Com::{STGM_CREATE, STGM_READWRITE};
use windows::Win32::System::Console::{AttachConsole, ATTACH_PARENT_PROCESS};
use windows::Win32::System::Power::{
    GetSystemPowerStatus, SetThreadExecutionState, ES_CONTINUOUS, ES_DISPLAY_REQUIRED, ES_SYSTEM_REQUIRED, SYSTEM_POWER_STATUS,
};
use windows::Win32::System::Registry::{RegDeleteKeyValueW, RegGetValueW, RegSetKeyValueW, HKEY_CURRENT_USER, REG_SZ, RRF_RT_REG_SZ};
use windows::Win32::System::Threading::{
    GetCurrentProcess, OpenProcess, ProcessPowerThrottling, SetProcessInformation, PROCESS_POWER_THROTTLING_CURRENT_VERSION,
    PROCESS_POWER_THROTTLING_EXECUTION_SPEED, PROCESS_POWER_THROTTLING_IGNORE_TIMER_RESOLUTION, PROCESS_POWER_THROTTLING_STATE,
    PROCESS_SET_INFORMATION,
};
use windows::Win32::UI::Shell::{SHCreateStreamOnFileEx, ShellExecuteW};
use windows::Win32::UI::WindowsAndMessaging::{MessageBoxW, IDOK, MB_ICONERROR, MB_OK, MB_OKCANCEL, SW_SHOWNORMAL};

const RUN: PCWSTR = w!(r"Software\Microsoft\Windows\CurrentVersion\Run");

#[derive(Default)]
pub struct Windows {
    speakers: Arc<sound::Speakers>,
    /// the programs behind the web view that were told to run at full speed
    awake: Mutex<Vec<u32>>,
}

/// Things that have to be decided before the window opens.
pub fn prepare() {
    let talks = std::env::args().any(|a| matches!(a.as_str(), "--help" | "--version" | "--check" | "--try" | "--quit"));
    if talks {
        // a program with a window has no console of its own, so it writes into the one it was started from
        // SAFETY: a plain call
        unsafe {
            let _ = AttachConsole(ATTACH_PARENT_PROCESS);
        }
    }
    // SAFETY: a name for this program that is always valid
    speed(unsafe { GetCurrentProcess() }, true);
    if wry::webview_version().is_err() && !talks {
        Windows::default().tell(
            "Lyrics needs one more thing",
            "Lyrics draws with WebView2, a part of Windows that is missing on this computer. It is free and comes from Microsoft.\n\nPress OK to download it, install it, and start Lyrics again.",
            "https://go.microsoft.com/fwlink/p/?LinkId=2124703",
        );
        std::process::exit(1);
    }
}

/// Windows runs programs slower that are not in front, to save power: a show on the second screen would begin to stutter as
/// soon as somebody works on the first one. `full`: this one keeps its speed. Otherwise Windows decides, as always.
fn speed(p: HANDLE, full: bool) {
    let all = PROCESS_POWER_THROTTLING_EXECUTION_SPEED | PROCESS_POWER_THROTTLING_IGNORE_TIMER_RESOLUTION;
    // SAFETY: the struct lives until the call is over. Windows 10 does not know the second part, so it gets the first one alone
    unsafe {
        for mask in [all, PROCESS_POWER_THROTTLING_EXECUTION_SPEED] {
            let s = PROCESS_POWER_THROTTLING_STATE {
                Version: PROCESS_POWER_THROTTLING_CURRENT_VERSION,
                ControlMask: if full { mask } else { 0 },
                StateMask: 0,
            };
            if SetProcessInformation(p, ProcessPowerThrottling, &raw const s as *const _, size_of_val(&s) as u32).is_ok() {
                return;
            }
        }
    }
}

fn shell(what: &str, args: &str) -> bool {
    // SAFETY: the texts live until the call is over
    let r = unsafe { ShellExecuteW(None, w!("open"), &HSTRING::from(what), &HSTRING::from(args), None, SW_SHOWNORMAL) };
    if r.0 as isize <= 32 {
        log(&format!("{what} could not be opened"));
        return false;
    }
    true
}

impl Platform for Windows {
    fn name(&self) -> &'static str {
        "windows"
    }
    fn players(&self) -> Box<dyn Players> {
        Box::<Controls>::default()
    }
    fn hear(&self, sink: Sink, go: &dyn Fn() -> bool) -> Result<(), String> {
        sound::hear(&self.speakers, sink, go)
    }
    fn latency(&self) -> f64 {
        self.speakers.latency()
    }
    fn open(&self, what: &str) {
        shell(what, "");
    }
    fn reveal(&self, file: &Path) {
        shell("explorer.exe", &format!("/select,\"{}\"", file.display()));
    }
    fn installed(&self) -> Vec<&'static str> {
        apps::installed()
    }
    fn start(&self, service: &str) -> bool {
        apps::door(service).is_some_and(|d| shell(&d, ""))
    }
    fn awake(&self, on: bool) {
        // SAFETY: a plain call. It counts for as long as this thread lives
        unsafe {
            SetThreadExecutionState(if on { ES_CONTINUOUS | ES_DISPLAY_REQUIRED | ES_SYSTEM_REQUIRED } else { ES_CONTINUOUS });
        }
    }
    fn power(&self) -> bool {
        let mut s = SYSTEM_POWER_STATUS::default();
        // SAFETY: only fills in the struct
        unsafe { GetSystemPowerStatus(&mut s).is_err() || s.ACLineStatus != 0 }
    }
    fn login(&self) -> bool {
        if store::is() {
            return store::login();
        }
        // SAFETY: only asks if the value is there
        unsafe { RegGetValueW(HKEY_CURRENT_USER, RUN, w!("Lyrics"), RRF_RT_REG_SZ, None, None, None) == ERROR_SUCCESS }
    }
    fn set_login(&self, on: bool) -> Result<(), String> {
        if store::is() {
            return store::set_login(on);
        }
        // SAFETY: the texts live until the calls are over, and the size counts the zero at the end
        let r = unsafe {
            if on {
                let me = std::env::current_exe().map_err(|e| e.to_string())?;
                let v: Vec<u16> = format!("\"{}\" --quiet", me.display()).encode_utf16().chain([0]).collect();
                RegSetKeyValueW(HKEY_CURRENT_USER, RUN, w!("Lyrics"), REG_SZ.0, Some(v.as_ptr() as *const _), v.len() as u32 * 2)
            } else {
                RegDeleteKeyValueW(HKEY_CURRENT_USER, RUN, w!("Lyrics"))
            }
        };
        r.ok().map_err(|e| e.message())
    }
    fn view(&self, b: WebViewBuilder, w: &Window) -> Wry<WebView> {
        b.with_https_scheme(true)
            .with_browser_accelerator_keys(false)
            .with_default_context_menus(false)
            // (the first ones are what the library sets by itself; the others let the show start its music without a click
            // and keep it running while something else is in front. The keys for music belong to the players, not to the show:
            // without that part the show would turn up in the list of players itself. CalculateNativeWinOcclusion slows a window
            // down that Windows takes for hidden, also when it is not.)
            // The caches keep what the graphics driver has made of the pictures: there are over a hundred, more than usually fit.
            // force_high_performance_gpu: a computer with two graphics chips would use the small one
            .with_additional_browser_args(
                "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,HardwareMediaKeyHandling,CalculateNativeWinOcclusion \
                 --autoplay-policy=no-user-gesture-required --disable-backgrounding-occluded-windows \
                 --disable-renderer-backgrounding --disable-background-timer-throttling \
                 --force_high_performance_gpu --enable-gpu-rasterization \
                 --gpu-program-cache-size-kb=65536 --gpu-disk-cache-size-kb=131072",
            )
            .build(w)
    }
    fn post(&self, v: &WebView, json: &str) -> bool {
        // SAFETY: called on the thread of the window, and the text lives until the call is over
        unsafe { v.webview().PostWebMessageAsJson(&HSTRING::from(json)).is_ok() }
    }
    /// A window that nobody sees does not draw, and it gives memory back.
    fn seen(&self, v: &WebView, on: bool) {
        // SAFETY: called on the thread of the window
        let r = unsafe { v.controller().SetIsVisible(on) };
        if let Err(e) = r {
            log(&format!("seen: {e}"));
        }
        let _ = v.set_memory_usage_level(if on { MemoryUsageLevel::Normal } else { MemoryUsageLevel::Low });
    }
    fn tend(&self, v: &WebView) {
        let full = self.power();
        // SAFETY: called on the thread of the window; every handle is closed again
        unsafe {
            speed(GetCurrentProcess(), full);
            let Ok(l) = v.environment().cast::<ICoreWebView2Environment8>().and_then(|e| e.GetProcessInfos()) else { return };
            let mut n = 0;
            let _ = l.Count(&mut n);
            let mut now = vec![];
            for i in 0..n {
                let mut id = 0;
                if l.GetValueAtIndex(i).and_then(|p| p.ProcessId(&mut id)).is_ok() && id > 0 {
                    now.push(id as u32);
                }
            }
            let mut awake = self.awake.lock().unwrap();
            for id in now.iter().filter(|id| awake.contains(id) != full) {
                if let Ok(h) = OpenProcess(PROCESS_SET_INFORMATION, false, *id) {
                    speed(h, full);
                    let _ = CloseHandle(h);
                }
            }
            *awake = if full { now } else { vec![] };
        }
    }
    fn picture(&self, v: &WebView, to: PathBuf, done: lyrics_shared::stage::Done) {
        // SAFETY: called on the thread of the window, as WebView2 wants it
        let r = unsafe {
            (|| {
                let s = SHCreateStreamOnFileEx(&HSTRING::from(to.as_path()), (STGM_CREATE | STGM_READWRITE).0, 0, true, None)?;
                let keep = s.clone();
                let done = CapturePreviewCompletedHandler::create(Box::new(move |r| {
                    drop(keep);
                    done(r.is_ok().then_some(to));
                    Ok(())
                }));
                v.controller().CoreWebView2()?.CapturePreview(COREWEBVIEW2_CAPTURE_PREVIEW_IMAGE_FORMAT_PNG, &s, &done)
            })()
        };
        if let Err(e) = r {
            log(&format!("picture: {e}"));
        }
    }
    fn has(&self, _: Can) -> bool {
        true
    }
    fn quiet(&self) -> bool {
        store::by_itself()
    }
    fn extra(&self, _: &Path) -> Extra {
        Extra { store: store::is(), ..Extra::default() }
    }
    // (the installer leaves the program that takes everything away again)
    fn kind(&self, home: &Path) -> Kind {
        let (name, file) = match () {
            _ if store::is() => ("store", ""),
            _ if home.join("Uninstall.exe").is_file() => ("setup", "Lyrics-Windows-setup.exe"),
            _ => ("portable", ""),
        };
        Kind { name, file: file.into(), asks: false }
    }
    /// The installer asks this program to end, waits for that, and opens the new one.
    fn install(&self, _: &Kind, file: &Path, _: &Path, quiet: bool) -> Result<Then, Trouble> {
        let mut p = silent(file).args(["/S", if quiet { "/AGAIN=quiet" } else { "/AGAIN=1" }]).spawn().map_err(|e| {
            trouble(format!("The installer could not be started ({e}). A program that watches over this computer may have stopped it."), true)
        })?;
        // this program is not here any more when all goes well
        let end = p.wait();
        Err(trouble(format!("The installer has stopped ({}).", end.map_or("?".into(), |s| s.to_string())), true))
    }
    fn graphics(&self) -> lyrics_shared::serde_json::Value {
        let mut cards = Vec::new();
        // SAFETY: plain questions; the list ends with the first error
        unsafe {
            if let Ok(f) = CreateDXGIFactory1::<IDXGIFactory1>() {
                for i in 0..8 {
                    let Ok(d) = f.EnumAdapters1(i).and_then(|a| a.GetDesc1()) else { break };
                    if d.Flags & DXGI_ADAPTER_FLAG_SOFTWARE.0 as u32 == 0 {
                        // (the name ends with the first zero, and what comes after it can be anything)
                        let n = String::from_utf16_lossy(d.Description.split(|c| *c == 0).next().unwrap_or_default());
                        cards.push(lyrics_shared::serde_json::json!([n.trim(), d.DedicatedVideoMemory >> 20]));
                    }
                }
            }
            let mut m = DEVMODEW { dmSize: size_of::<DEVMODEW>() as u16, ..Default::default() };
            let hz = if EnumDisplaySettingsW(None, ENUM_CURRENT_SETTINGS, &mut m).as_bool() { m.dmDisplayFrequency } else { 0 };
            lyrics_shared::serde_json::json!({ "cards": cards, "hz": if hz > 20 { Some(hz) } else { None } })
        }
    }
    fn tell(&self, title: &str, text: &str, link: &str) {
        let kind = MB_ICONERROR | if link.is_empty() { MB_OK } else { MB_OKCANCEL };
        // SAFETY: the texts live until the box is closed
        let r = unsafe { MessageBoxW(None, &HSTRING::from(text), &HSTRING::from(title), kind) };
        if r == IDOK && !link.is_empty() {
            self.open(link);
        }
    }
}
