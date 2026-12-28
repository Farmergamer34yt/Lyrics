// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Runs one of the two listeners. This program starts itself once more for that, so that a listener works at the side and
//! can never take the window down with it.
use std::ffi::{c_char, c_int, CString};
use std::fs;
use std::path::Path;
use std::process::{Command, Stdio};

extern "C" {
    fn lyricsync_plain(n: c_int, args: *mut *mut c_char) -> c_int;
    fn ears_plain(n: c_int, args: *mut *mut c_char) -> c_int;
    #[cfg(target_arch = "x86_64")]
    fn lyricsync_quick(n: c_int, args: *mut *mut c_char) -> c_int;
    #[cfg(target_arch = "x86_64")]
    fn ears_quick(n: c_int, args: *mut *mut c_char) -> c_int;
}

/// The other side: `lyrics --listener sync <model> <job>`. Never comes back when it was meant.
pub fn child() {
    let mut a = std::env::args_os().skip(1);
    if a.next().is_none_or(|x| x != "--listener") {
        return;
    }
    let rest: Vec<String> = a.map(|x| x.to_string_lossy().to_string()).collect();
    let mut c: Vec<CString> = rest.iter().filter_map(|x| CString::new(x.as_str()).ok()).collect();
    if c.len() < 3 {
        std::process::exit(1);
    }
    let ears = rest[0] == "ears";
    c.insert(3, CString::default());
    let mut p: Vec<*mut c_char> = c.iter().take(3).map(|x| x.as_ptr() as *mut c_char).collect();
    p.push(std::ptr::null_mut());
    // SAFETY: both are ordinary C programs with an ordinary main. The arguments live until the end of this process.
    let code = unsafe {
        #[cfg(target_arch = "x86_64")]
        if is_x86_feature_detected!("avx2") && is_x86_feature_detected!("fma") && std::env::var_os("LYRICS_PLAIN").is_none() {
            let r = if ears { ears_quick(3, p.as_mut_ptr()) } else { lyricsync_quick(3, p.as_mut_ptr()) };
            finish(r);
        }
        if ears {
            ears_plain(3, p.as_mut_ptr())
        } else {
            lyricsync_plain(3, p.as_mut_ptr())
        }
    };
    finish(code)
}

extern "C" {
    fn exit(code: c_int) -> !;
}
fn finish(code: c_int) -> ! {
    // (the C library has to write out what is left, so this is its own exit)
    unsafe { exit(code) }
}

/// Names of files that the page may use in the folder with the sound.
pub fn plain(n: &str, pattern: bool) -> bool {
    !n.is_empty() && !n.starts_with('.') && n.chars().all(|c| c.is_ascii_alphanumeric() || "_-.".contains(c) || (pattern && c == '*'))
}

fn fits(pattern: &str, name: &str) -> bool {
    match pattern.split_once('*') {
        None => pattern == name,
        Some((a, b)) => name.len() >= a.len() + b.len() && name.starts_with(a) && name.ends_with(b),
    }
}

pub struct Job<'a> {
    pub tool: &'a str,
    pub id: &'a str,
    pub job: &'a str,
    pub fresh: &'a str,
    pub trim: Option<(&'a str, usize)>,
}

pub fn run(folder: &Path, model: &Path, j: Job) -> Result<String, String> {
    if !plain(j.id, false) || !(j.fresh.is_empty() || j.fresh.split(' ').all(|f| plain(f, true))) || !j.trim.is_none_or(|t| plain(t.0, true)) {
        return Err("name".into());
    }
    let names = || fs::read_dir(folder).into_iter().flatten().flatten();
    for f in j.fresh.split(' ').filter(|f| !f.is_empty()) {
        names().filter(|e| fits(f, &e.file_name().to_string_lossy())).for_each(|e| drop(fs::remove_file(e.path())));
    }
    let file = format!("{}.job", j.id);
    fs::write(folder.join(&file), j.job).map_err(|e| e.to_string())?;
    let me = std::env::current_exe().map_err(|e| e.to_string())?;
    let mut c = Command::new(me);
    c.arg("--listener").arg(j.tool).arg(model).arg(&file).current_dir(folder);
    c.stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000 | 0x0000_4000); // no black window, and the game goes first
    }
    let r = c.output();
    let _ = fs::remove_file(folder.join(&file));
    let _ = fs::remove_file(folder.join(format!("{}.pcm", j.id)));
    if let Some((pattern, keep)) = j.trim {
        let mut l: Vec<_> = names()
            .filter(|e| fits(pattern, &e.file_name().to_string_lossy()))
            .filter_map(|e| Some((e.metadata().ok()?.modified().ok()?, e.path())))
            .collect();
        l.sort_by(|a, b| b.0.cmp(&a.0));
        l.iter().skip(keep).for_each(|e| drop(fs::remove_file(&e.1)));
    }
    r.map(|o| String::from_utf8_lossy(&o.stdout).to_string()).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_and_patterns() {
        assert!(plain("a1.bin", false) && !plain("../a", false) && !plain("a/b", false) && !plain("a*", false) && plain("*.band", true));
        assert!(fits("*.band", "x.band") && !fits("*.band", "x.bin") && fits("a*.bin", "ab.bin") && fits("a", "a"));
    }
}
