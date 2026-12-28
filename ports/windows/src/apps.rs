// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The programs of the start menu: which music services have one, how they are called, and how they are opened.
//! Windows keeps them all in one list, no matter if they came from the Store, with an installer, or out of a browser.
use lyrics_shared::{log, services};
use std::sync::Mutex;
use std::time::{Duration, Instant};
use windows::core::PWSTR;
use windows::Win32::System::Com::{CoInitializeEx, CoTaskMemFree, CoUninitialize, COINIT_APARTMENTTHREADED};
use windows::Win32::UI::Shell::{
    BHID_EnumItems, FOLDERID_AppsFolder, IEnumShellItems, IShellItem, SHGetKnownFolderItem, KF_FLAG_DEFAULT, SIGDN, SIGDN_NORMALDISPLAY,
    SIGDN_PARENTRELATIVEPARSING,
};

#[derive(Clone, Debug)]
pub struct App {
    pub name: String,
    /// the name under which Windows and its media controls know it
    pub id: String,
}

static LIST: Mutex<Option<(Instant, Vec<App>)>> = Mutex::new(None);

fn text(p: windows::core::Result<PWSTR>) -> Option<String> {
    let p = p.ok()?;
    // SAFETY: the shell has made this text for us, and it is given back once
    unsafe {
        let s = p.to_string().ok();
        CoTaskMemFree(Some(p.0 as *const _));
        s
    }
}

fn read() -> windows::core::Result<Vec<App>> {
    let mut l = vec![];
    // SAFETY: plain questions to the shell, on a thread of our own
    unsafe {
        let all: IShellItem = SHGetKnownFolderItem(&FOLDERID_AppsFolder, KF_FLAG_DEFAULT, None)?;
        let each: IEnumShellItems = all.BindToHandler(None, &BHID_EnumItems)?;
        while l.len() < 4000 {
            let mut one = [None];
            let mut got = 0;
            if each.Next(&mut one, Some(&mut got)).is_err() || got == 0 {
                break;
            }
            let Some(i) = one[0].take() else { break };
            let get = |k: SIGDN| text(i.GetDisplayName(k));
            if let (Some(name), Some(id)) = (get(SIGDN_NORMALDISPLAY), get(SIGDN_PARENTRELATIVEPARSING)) {
                l.push(App { name, id });
            }
        }
    }
    Ok(l)
}

/// The list, looked up again when it is older than a minute.
pub fn all() -> Vec<App> {
    let mut l = LIST.lock().unwrap();
    if let Some((t, l)) = &*l {
        if t.elapsed() < Duration::from_secs(60) {
            return l.clone();
        }
    }
    let (out, got) = std::sync::mpsc::channel();
    let _ = std::thread::Builder::new().name("programs".into()).spawn(move || {
        // SAFETY: the thread is only here for this
        unsafe {
            let ok = CoInitializeEx(None, COINIT_APARTMENTTHREADED).is_ok();
            let r = read();
            if ok {
                CoUninitialize();
            }
            let _ = out.send(r);
        }
    });
    let new = match got.recv_timeout(Duration::from_secs(5)) {
        Ok(Ok(l)) => l,
        Ok(Err(e)) => {
            log(&format!("programs: {e}"));
            vec![]
        }
        Err(_) => vec![],
    };
    *l = Some((Instant::now(), new.clone()));
    new
}

/// (a program is called what the service is called; "Spotify Uninstaller" and the like are not what is meant)
fn service_of(a: &App) -> Option<&'static str> {
    if a.name.to_lowercase().contains("uninstall") || a.id.starts_with("http") {
        return None;
    }
    services::service(&a.name).or_else(|| services::service(&a.id))
}

pub fn installed() -> Vec<&'static str> {
    let mut l: Vec<_> = all().iter().filter_map(service_of).collect();
    l.sort_unstable();
    l.dedup();
    l
}

/// What has to be opened to start the program of a service.
pub fn door(service: &str) -> Option<String> {
    let l = all();
    // (iTunes also counts as Apple Music, but the newer program comes first when both are there)
    let a = l.iter().filter(|a| service_of(a) == Some(service)).min_by_key(|a| a.name.to_lowercase().contains("itunes"))?;
    Some(format!(r"shell:AppsFolder\{}", a.id))
}

/// How a program is called whose media controls carry this name.
pub fn name_of(id: &str) -> Option<String> {
    all().into_iter().find(|a| a.id.eq_ignore_ascii_case(id)).map(|a| a.name)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn programs_and_services() {
        let a = |name: &str, id: &str| App { name: name.into(), id: id.into() };
        assert_eq!(service_of(&a("Spotify", "Spotify")), Some("spotify"));
        assert_eq!(service_of(&a("Apple Music", "AppleInc.AppleMusicWin_nzyj5cx40ttqa!App")), Some("music"));
        assert_eq!(service_of(&a("YouTube Music", "Chrome._crx_cinhimbnkkghhklpknlkffjgod")), Some("ytmusic"));
        assert_eq!(service_of(&a("Uninstall Spotify", "x")), None);
        assert_eq!(service_of(&a("Notepad", "x")), None);
    }
}
