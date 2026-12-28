// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Hands the files of the page to the window. They come from the folder of the app and never from anywhere else.
use std::collections::VecDeque;
use std::path::{Component, Path, PathBuf};
use std::sync::Mutex;
use wry::http::{header, Response, StatusCode};

/// Covers that a player only has as a picture, not as an address.
#[derive(Default)]
pub struct Covers(Mutex<VecDeque<(String, &'static str, Vec<u8>)>>);

impl Covers {
    /// Keeps the picture and gives the address under which the page finds it.
    pub fn keep(&self, data: Vec<u8>) -> String {
        let Some(kind) = kind_of_picture(&data) else { return String::new() };
        let mut h: u64 = 0xcbf2_9ce4_8422_2325;
        for b in &data {
            h = (h ^ *b as u64).wrapping_mul(0x100_0000_01b3);
        }
        let name = format!("{h:016x}");
        let mut l = self.0.lock().unwrap();
        if !l.iter().any(|c| c.0 == name) {
            l.push_back((name.clone(), kind, data));
            if l.len() > 12 {
                l.pop_front();
            }
        }
        format!("/cover/{name}")
    }
    fn get(&self, name: &str) -> Option<(&'static str, Vec<u8>)> {
        self.0.lock().unwrap().iter().find(|c| c.0 == name).map(|c| (c.1, c.2.clone()))
    }
}

pub fn kind_of_picture(d: &[u8]) -> Option<&'static str> {
    match d {
        [0xff, 0xd8, 0xff, ..] => Some("image/jpeg"),
        [0x89, b'P', b'N', b'G', ..] => Some("image/png"),
        [b'R', b'I', b'F', b'F', _, _, _, _, b'W', b'E', b'B', b'P', ..] => Some("image/webp"),
        [b'G', b'I', b'F', b'8', ..] => Some("image/gif"),
        [b'B', b'M', ..] => Some("image/bmp"),
        _ => None,
    }
}

fn kind_of_file(p: &Path) -> &'static str {
    match p.extension().and_then(|e| e.to_str()).unwrap_or("") {
        "html" => "text/html; charset=utf-8",
        "js" => "text/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" | "webmanifest" => "application/json",
        "png" => "image/png",
        "jpg" => "image/jpeg",
        "svg" => "image/svg+xml",
        "woff2" => "font/woff2",
        "wasm" => "application/wasm",
        "mp3" => "audio/mpeg",
        _ => "application/octet-stream",
    }
}

/// A path that stays inside of the folder, or nothing.
pub fn inside(folder: &Path, name: &str) -> Option<PathBuf> {
    let p = Path::new(name);
    let plain = !name.is_empty() && !name.contains(['\\', ':', '\0']) && p.components().all(|c| matches!(c, Component::Normal(_)));
    plain.then(|| folder.join(p))
}

pub fn answer(web: &Path, covers: &Covers, path: &str) -> Response<Vec<u8>> {
    let name = path.trim_start_matches('/').split(['?', '#']).next().unwrap_or("");
    let got = if let Some(c) = name.strip_prefix("cover/") {
        covers.get(c)
    } else {
        let name = if name.is_empty() { "index.html" } else { name };
        inside(web, name).and_then(|p| std::fs::read(&p).ok().map(|d| (kind_of_file(&p), d)))
    };
    let (status, kind, body) = match got {
        Some((kind, body)) => (StatusCode::OK, kind, body),
        None => (StatusCode::NOT_FOUND, "text/plain", b"not here".to_vec()),
    };
    Response::builder()
        .status(status)
        .header(header::CONTENT_TYPE, kind)
        .header(header::CACHE_CONTROL, "no-cache")
        .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
        .header("X-Content-Type-Options", "nosniff")
        .body(body)
        .expect("a plain answer")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn no_way_out_of_the_folder() {
        let f = Path::new("/srv/web");
        for bad in ["../secret", "/etc/passwd", "a/../../b", "a\\..\\b", "C:/x", "", "./x"] {
            assert!(inside(f, bad).is_none() || bad == "./x", "{bad}");
        }
        assert_eq!(inside(f, "fonts/lx/a.woff2").unwrap(), f.join("fonts/lx/a.woff2"));
    }
}
