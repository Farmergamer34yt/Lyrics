// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
//! Our own window with the web view of the system in it.
use crate::ears::log;
use crate::stage::{Done, Heard, Mode, Page, Stage, Want};
use crate::Platform;
use serde_json::Value;
use std::path::PathBuf;
use std::sync::Arc;
use tao::dpi::{LogicalPosition, LogicalSize};
use tao::event_loop::EventLoopWindowTarget;
use tao::window::{Fullscreen, Icon, Window, WindowBuilder};
use wry::{NewWindowResponse, PageLoadEvent, WebContext, WebView, WebViewBuilder};

pub struct Own {
    p: Arc<dyn Platform>,
    window: Window,
    view: WebView,
    _context: WebContext,
    /// what the web view was told last: does anybody see it?
    seen: Option<bool>,
}

pub fn is_web(u: &str) -> bool {
    u.starts_with("https://") || u.starts_with("http://")
}

/// The web view with everything that the page needs, before it is put into a window.
fn builder<'a>(page: &Page, context: &'a mut WebContext) -> WebViewBuilder<'a> {
    let host = if cfg!(windows) { "lyrics.localhost" } else { "localhost" };
    let p = page.clone();
    let (files, talk, link, link2, loaded) = (p.files, p.say.clone(), p.say.clone(), p.say.clone(), p.say);
    let downloads = p.downloads;
    WebViewBuilder::new_with_web_context(context)
        .with_background_color((0, 0, 0, 255))
        .with_autoplay(true)
        .with_devtools(true)
        .with_clipboard(true)
        .with_initialization_script((p.script)(host))
        .with_custom_protocol("lyrics".into(), move |_, r| files(r.uri().path()).map(Into::into))
        .with_ipc_handler(move |r| talk(Heard::Message(r.into_body())))
        // only the app's own page is shown in this window. Links to the web open in the browser
        .with_navigation_handler(move |u| {
            let own = u.starts_with("lyrics://localhost/") || u.starts_with("https://lyrics.localhost/") || u.starts_with("http://lyrics.localhost/");
            if !own && is_web(&u) {
                link(Heard::Link(u.clone()));
            }
            own || u.starts_with("about:") || u.starts_with("blob:")
        })
        .with_new_window_req_handler(move |u, _| {
            if is_web(&u) {
                link2(Heard::Link(u));
            }
            NewWindowResponse::Deny
        })
        .with_download_started_handler(move |_, to| {
            let name = to.file_name().map_or("lyrics".into(), |n| n.to_owned());
            *to = downloads.join(name);
            true
        })
        .with_on_page_load_handler(move |e, _| {
            if matches!(e, PageLoadEvent::Finished) {
                loaded(Heard::Ready);
            }
        })
        .with_url("lyrics://localhost/")
}

impl Own {
    pub fn new<T: 'static>(p: Arc<dyn Platform>, el: &EventLoopWindowTarget<T>, page: &Page, icon: (Vec<u8>, u32, u32)) -> Result<Own, String> {
        let window = WindowBuilder::new()
            .with_title("Lyrics")
            .with_inner_size(LogicalSize::new(1280.0, 760.0))
            .with_min_inner_size(LogicalSize::new(360.0, 220.0))
            .with_background_color((0, 0, 0, 255))
            .with_window_icon(Icon::from_rgba(icon.0, icon.1, icon.2).ok())
            .with_theme(Some(tao::window::Theme::Dark))
            .with_visible(false)
            .build(el)
            .map_err(|e| format!("The window could not be opened: {e}"))?;
        let mut context = WebContext::new(Some(page.data.join("Web")));
        let view = p.view(builder(page, &mut context), &window).map_err(|e| format!("The page could not be opened: {e}"))?;
        let mut me = Own { p, window, view, _context: context, seen: None };
        // (started by the system, it may wait for music for hours before anybody sees it)
        me.look();
        Ok(me)
    }

    /// The place from the last time, if there still is a screen.
    fn seen(&self, place: Option<[f64; 4]>) -> Option<(LogicalPosition<f64>, LogicalSize<f64>)> {
        let [x, y, w, h] = place?;
        let seen = self.window.available_monitors().any(|m| {
            let k = m.scale_factor();
            let (p, z) = (m.position().to_logical::<f64>(k), m.size().to_logical::<f64>(k));
            x + w > p.x + 80.0 && x < p.x + z.width - 80.0 && y >= p.y - 10.0 && y < p.y + z.height - 60.0
        });
        seen.then_some((LogicalPosition::new(x, y), LogicalSize::new(w, h)))
    }
}

impl Stage for Own {
    fn js(&self, s: &str) {
        if let Err(e) = self.view.evaluate_script(s) {
            log(&format!("script: {e}"));
        }
    }

    fn news(&self, json: &str) {
        // (nobody looks at the bars of a window that is not there)
        if self.seen != Some(false) && !self.p.post(&self.view, json) {
            self.js(&format!("window.__audioIn&&window.__audioIn({json})"));
        }
    }

    fn tend(&self) {
        self.p.tend(&self.view);
    }

    fn look(&mut self) {
        let seen = self.window.is_visible() && !self.window.is_minimized();
        if self.seen != Some(seen) {
            self.seen = Some(seen);
            self.p.seen(&self.view, seen);
        }
    }

    fn show(&mut self, want: &Want) {
        let w = &self.window;
        w.set_visible(true);
        w.set_minimized(false);
        if want.mode == Mode::Full {
            let to = want.display.as_ref().and_then(|n| w.available_monitors().find(|m| m.name().as_ref() == Some(n)));
            w.set_decorations(true);
            w.set_fullscreen(Some(Fullscreen::Borderless(to.or_else(|| w.current_monitor()))));
        } else {
            w.set_fullscreen(None);
            w.set_decorations(want.mode == Mode::Window);
            let screen = w.current_monitor().or_else(|| w.primary_monitor()).map(|m| {
                let k = m.scale_factor();
                (m.position().to_logical::<f64>(k), m.size().to_logical::<f64>(k))
            });
            if let Some((p, z)) = self.seen(want.place) {
                w.set_inner_size(z);
                w.set_outer_position(p);
            } else if let Some((p, z)) = screen {
                if want.mode == Mode::Mini {
                    let mw = (z.width * 0.3).clamp(360.0, 640.0);
                    let mh = mw * 9.0 / 16.0;
                    w.set_inner_size(LogicalSize::new(mw, mh));
                    w.set_outer_position(LogicalPosition::new(p.x + z.width - mw - 18.0, p.y + z.height - mh - 64.0));
                } else {
                    let ww = (z.width * 0.8).min(1280.0);
                    let wh = (ww * 9.0 / 16.0).min(z.height * 0.8);
                    w.set_inner_size(LogicalSize::new(ww, wh));
                    w.set_outer_position(LogicalPosition::new(p.x + (z.width - ww) / 2.0, p.y + (z.height - wh) / 2.4));
                }
            }
        }
        w.set_always_on_top(want.on_top);
        w.set_focus();
        let _ = self.view.focus();
        self.p.shown();
        self.look();
    }

    fn hide(&mut self) {
        self.window.set_visible(false);
        self.look();
    }

    fn place(&self) -> Option<[f64; 4]> {
        if self.window.is_minimized() || self.window.is_maximized() {
            return None;
        }
        let k = self.window.scale_factor();
        let p = self.window.outer_position().map(|p| p.to_logical(k)).unwrap_or(LogicalPosition::new(-1.0, -1.0));
        let z: LogicalSize<f64> = self.window.inner_size().to_logical(k);
        Some([p.x, p.y, z.width, z.height])
    }

    fn on_top(&mut self, on: bool) {
        self.window.set_always_on_top(on);
    }

    fn drag(&self) {
        let _ = self.window.drag_window();
    }

    fn reload(&mut self) {
        let _ = self.view.reload();
    }

    fn tools(&mut self) {
        self.view.open_devtools();
    }

    fn picture(&self, to: PathBuf, done: Done) {
        self.p.picture(&self.view, to, done);
    }

    fn displays(&self) -> usize {
        self.window.available_monitors().count()
    }

    fn next_display(&mut self, full: bool) -> Option<String> {
        let l: Vec<_> = self.window.available_monitors().collect();
        if l.len() < 2 {
            return None;
        }
        let here = self.window.current_monitor().and_then(|m| m.name());
        let i = l.iter().position(|m| m.name() == here).unwrap_or(0);
        let to = &l[(i + 1) % l.len()];
        if full {
            self.window.set_fullscreen(None);
        }
        let k = to.scale_factor();
        let (p, z) = (to.position().to_logical::<f64>(k), to.size().to_logical::<f64>(k));
        let mine: LogicalSize<f64> = self.window.inner_size().to_logical(self.window.scale_factor());
        self.window
            .set_outer_position(LogicalPosition::new(p.x + (z.width - mine.width).max(0.0) / 2.0, p.y + (z.height - mine.height).max(0.0) / 2.0));
        if full {
            self.window.set_fullscreen(Some(Fullscreen::Borderless(Some(to.clone()))));
        }
        to.name()
    }

    fn about(&self) -> Value {
        self.p.drawing()
    }
}
