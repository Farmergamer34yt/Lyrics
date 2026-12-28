// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! The way back from a page where somebody signs in to a music service. The page of the service sends the browser to
//! `http://127.0.0.1:8943/callback?...`, and this small server picks up the address. It answers this computer only, one
//! time, and only while somebody is signing in. What the address is worth is decided by the page, which knows what it asked for.
use std::io::{Read, Write};
use std::net::{Ipv4Addr, TcpListener, TcpStream};
use std::sync::atomic::{AtomicU32, Ordering::Relaxed};
use std::time::{Duration, Instant};

pub const PORT: u16 = 8943;
/// Every sign-in has a number. When a new one begins, the one before gives up.
static TURN: AtomicU32 = AtomicU32::new(0);

const BYE: &str = "<!doctype html><meta charset=utf-8><title>Lyrics</title><meta name=viewport content='width=device-width'>\
<body style='margin:0;min-height:100vh;display:grid;place-content:center;background:#17131f;color:#fff;font:600 28px system-ui;text-align:center'>\
Done. You can close this page and go back to Lyrics.";

/// Waits for the browser and gives what comes after the question mark. `what`: "close" stops waiting.
pub fn wait(what: &str) -> Result<String, String> {
    let turn = TURN.fetch_add(1, Relaxed) + 1;
    if what == "close" {
        return Ok(String::new());
    }
    // (the one before needs a moment to leave)
    let start = Instant::now();
    let l = loop {
        match TcpListener::bind((Ipv4Addr::LOCALHOST, PORT)) {
            Ok(l) => break l,
            Err(_) if start.elapsed() < Duration::from_secs(1) => std::thread::sleep(Duration::from_millis(50)),
            Err(e) => return Err(format!("Another program uses the way back (port {PORT}): {e}")),
        }
    };
    l.set_nonblocking(true).map_err(|e| e.to_string())?;
    listen(&l, || TURN.load(Relaxed) == turn && start.elapsed() < Duration::from_secs(600))
}

fn listen(l: &TcpListener, go: impl Fn() -> bool) -> Result<String, String> {
    while go() {
        match l.accept() {
            Ok((c, _)) => {
                if let Some(q) = answer(c) {
                    return Ok(q);
                }
            }
            Err(_) => std::thread::sleep(Duration::from_millis(60)),
        }
    }
    Err("nobody came back".into())
}

/// Browsers also open connections that they never use, and they ask for a small picture. Only the right address counts.
fn answer(mut c: TcpStream) -> Option<String> {
    c.set_nonblocking(false).ok()?;
    c.set_read_timeout(Some(Duration::from_millis(1500))).ok()?;
    c.set_write_timeout(Some(Duration::from_millis(1500))).ok()?;
    let mut b = vec![];
    let mut part = [0u8; 2048];
    while b.len() < 16 << 10 && !b.windows(4).any(|w| w == b"\r\n\r\n") {
        match c.read(&mut part) {
            Ok(n) if n > 0 => b.extend_from_slice(&part[..n]),
            _ => break,
        }
    }
    let text = String::from_utf8_lossy(&b).to_string();
    let q = text.strip_prefix("GET /callback?").and_then(|t| t.split(' ').next()).map(String::from);
    let (status, body) = if q.is_some() { ("200 OK", BYE) } else { ("404 Not Found", "") };
    let _ = write!(
        c,
        "HTTP/1.1 {status}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n\r\n{body}",
        body.len()
    );
    let _ = c.flush();
    q
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ask(port: u16, path: &str) -> String {
        let mut c = TcpStream::connect(("127.0.0.1", port)).unwrap();
        write!(c, "GET {path} HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n").unwrap();
        let mut s = String::new();
        let _ = c.read_to_string(&mut s);
        s
    }

    #[test]
    fn the_browser_comes_back() {
        let l = TcpListener::bind("127.0.0.1:0").unwrap();
        l.set_nonblocking(true).unwrap();
        let port = l.local_addr().unwrap().port();
        let t = std::thread::spawn(move || listen(&l, || true));
        // (a connection that says nothing, and another question first)
        drop(TcpStream::connect(("127.0.0.1", port)).unwrap());
        assert!(ask(port, "/favicon.ico").starts_with("HTTP/1.1 404"));
        assert!(ask(port, "/callback?code=a-b_c&state=d").contains("close this page"));
        assert_eq!(t.join().unwrap().unwrap(), "code=a-b_c&state=d");
    }

    #[test]
    fn it_gives_up() {
        let l = TcpListener::bind("127.0.0.1:0").unwrap();
        l.set_nonblocking(true).unwrap();
        let until = Instant::now() + Duration::from_millis(150);
        assert!(listen(&l, || Instant::now() < until).is_err());
    }
}
