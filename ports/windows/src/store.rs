// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The same program out of the Microsoft Store (`ports/windows/store.py`). The Store looks after new versions, and Windows
//! keeps the list of what starts together with the computer by itself, so both work in another way there.
use lyrics_shared::log;
use windows::core::HSTRING;
use windows::ApplicationModel::Activation::ActivationKind;
use windows::ApplicationModel::{AppInstance, Package, StartupTask, StartupTaskState};

/// The name of the task in `store/AppxManifest.xml`.
const TASK: &str = "Lyrics";

pub fn is() -> bool {
    Package::Current().is_ok()
}

/// Windows has started it after logging in. (Such a start cannot carry an argument.)
pub fn by_itself() -> bool {
    is() && AppInstance::GetActivatedEventArgs().and_then(|a| a.Kind()).is_ok_and(|k| k == ActivationKind::StartupTask)
}

/// Waiting for Windows is not allowed on the thread of the window.
fn at_the_side<T: Send + 'static>(f: impl FnOnce() -> windows::core::Result<T> + Send + 'static) -> Option<T> {
    let r = std::thread::spawn(f).join().ok()?;
    r.map_err(|e| log(&format!("start: {e}"))).ok()
}

pub fn login() -> bool {
    at_the_side(|| StartupTask::GetAsync(&HSTRING::from(TASK))?.join()?.State())
        .is_some_and(|s| s == StartupTaskState::Enabled || s == StartupTaskState::EnabledByPolicy)
}

pub fn set_login(on: bool) -> Result<(), String> {
    let state = at_the_side(move || {
        let t = StartupTask::GetAsync(&HSTRING::from(TASK))?.join()?;
        if on {
            t.RequestEnableAsync()?.join()
        } else {
            t.Disable()?;
            t.State()
        }
    });
    match state {
        Some(s) if on && s == StartupTaskState::DisabledByUser => {
            Err("It was switched off in the settings of Windows: Apps, Startup. Switch it on there".into())
        }
        Some(_) => Ok(()),
        None => Err("Windows did not answer".into()),
    }
}
