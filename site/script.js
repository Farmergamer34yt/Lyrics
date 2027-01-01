// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The website of Lyrics: the sung headings, the search, the right download, the demo
(() => {
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)],
    up = document.documentElement.dataset.up,
    still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ----- the first screen: word after word, with a ball that hops along
  const song = $(".sing");
  if (song && !still) {
    const words = $$("b", song),
      ball = document.createElement("i");
    ball.className = "ball";
    song.append(ball);
    let run = 0;
    const sing = async () => {
      const me = ++run,
        nap = (ms) => new Promise((r) => setTimeout(r, ms)),
        box = song.getBoundingClientRect(),
        at = words.map((w) => ((r) => [r.left - box.left + r.width / 2, r.top - box.top + r.height * 0.1])(w.getBoundingClientRect()));
      words.forEach((w) => w.style.setProperty("--p", 0));
      await nap(500);
      for (let i = 0; i < words.length && me === run; i++) {
        const [x, y] = at[i],
          [a, b] = at[i + 1] || [x + 60, y],
          ms = 240 + words[i].textContent.length * 65,
          up = words[i].offsetHeight * 0.34,
          t0 = performance.now();
        await new Promise((done) => {
          const step = (t) => {
            const k = Math.min(1, (t - t0) / ms);
            words[i].style.setProperty("--p", k);
            ball.style.opacity = i === words.length - 1 ? 1 - k : 1;
            ball.style.transform = `translate(${x + (a - x) * k}px, ${y + (b - y) * k - Math.sin(k * Math.PI) * up}px)`;
            k < 1 && me === run ? requestAnimationFrame(step) : done();
          };
          requestAnimationFrame(step);
        });
      }
    };
    document.fonts.ready.then(sing);
    song.addEventListener("click", sing);
  }

  // ----- a guide: its heading is sung while it is read, and the list on the right follows
  const title = $(".sung span"),
    heads = $$("article h2[id]"),
    marks = new Map($$(".here a").map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  if (title && !song) {
    const follow = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      title.style.setProperty("--p", max > 40 ? Math.min(1, scrollY / max) : 1);
      let now = heads.filter((h) => h.getBoundingClientRect().top < 140).pop();
      marks.forEach((a, id) => a.classList.toggle("now", !!now && now.id === id));
    };
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    follow();
  }
  const list = $(".list details"),
    wide = matchMedia("(min-width: 861px)"),
    open = () => list && (list.open = wide.matches);
  open();
  wide.addEventListener("change", open);
  const here = $(".list [aria-current]");
  here && wide.matches && here.offsetTop > innerHeight * 0.6 && ($(".list").scrollTop = here.offsetTop - innerHeight * 0.4);

  // ----- the lines for the terminal
  $$(".lines .copy").forEach((b) => {
    b.onclick = () =>
      navigator.clipboard.writeText(b.previousElementSibling.textContent).then(
        () => ((b.textContent = "Copied"), setTimeout(() => (b.textContent = "Copy"), 1500)),
        () => getSelection().selectAllChildren(b.previousElementSibling),
      );
  });

  // ----- copy buttons
  $$(".code").forEach((c) => {
    if (!navigator.clipboard) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "copy";
    b.textContent = "Copy";
    b.onclick = () => navigator.clipboard.writeText($("code", c).textContent).then(() => ((b.textContent = "Copied"), setTimeout(() => (b.textContent = "Copy"), 1500)));
    c.append(b);
  });

  // ----- the download that fits this computer
  const get = $("#get");
  if (get) {
    const a = navigator.userAgent,
      d = get.dataset,
      phone = /Android|iPhone|iPad|Mobile/.test(a) || (/Mac/.test(a) && navigator.maxTouchPoints > 2),
      [name, to] = /Android/.test(a) ? ["Download for Android", d.android] : phone ? ["Open it here", "play/"] : /Windows/.test(a) ? ["Download for Windows", d.windows] : /Mac/.test(a) ? ["Download for macOS", d.mac] : /Linux|X11/.test(a) ? ["Download for Linux", /Fedora|SUSE/.test(a) ? d.rpm : d.deb] : ["Install it", d.other];
    get.textContent = name;
    get.href = to;
    phone && !/Android/.test(a) && $(".get .quiet").remove();
  }

  // ----- one video at a time
  const films = [...document.querySelectorAll("video")];
  films.forEach((v) => v.addEventListener("play", () => films.forEach((o) => o !== v && o.pause())));

  // ----- the demo: the app itself, only when somebody asks for it
  const demo = $("#demo");
  demo &&
    (demo.onclick = () => {
      const f = document.createElement("iframe");
      f.allow = "autoplay; fullscreen";
      f.src = "play/?demo";
      f.title = "The demo of Lyrics";
      f.allow = "fullscreen; autoplay";
      demo.replaceWith(f);
      f.focus();
    });

  // ----- search
  const field = $("#find"),
    found = $("#found");
  let all = null,
    pick = -1;
  const load = () => (all ||= fetch(up + "search.json").then((r) => r.json()).catch(() => []));
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const look = async () => {
    const q = field.value.trim().toLowerCase(),
      words = q.split(/\s+/).filter(Boolean);
    if (!words.length) return void (found.hidden = true);
    const l = (await load())
      .map((x) => {
        const h = (x.h || x.p).toLowerCase(),
          p = x.p.toLowerCase(),
          t = x.t.toLowerCase();
        let n = 0;
        for (const w of words) {
          const v = (h === w ? 40 : h.startsWith(w) ? 24 : h.includes(w) ? 16 : 0) + (p.includes(w) ? 6 : 0) + (t.includes(w) ? 3 + Math.min(4, t.split(w).length - 1) : 0);
          if (!v) return null;
          n += v;
        }
        return { x, n: n + (t.includes(q) ? 6 : 0) };
      })
      .filter(Boolean)
      .sort((a, b) => b.n - a.n)
      .slice(0, 9);
    if (field.value.trim().toLowerCase() !== q) return;
    const mark = (s) => esc(s).replace(new RegExp("(" + words.map((w) => esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi"), "<mark>$1</mark>");
    found.innerHTML =
      l
        .map(({ x }) => {
          const hit = x.t.toLowerCase().indexOf(words[0]),
            i = hit < 45 ? 0 : x.t.indexOf(" ", hit - 45) + 1,
            s = (i ? "\u2026 " : "") + (x.t.length > i + 130 ? x.t.slice(i, x.t.lastIndexOf(" ", i + 130)) + " \u2026" : x.t.slice(i));
          return `<li><a href="${up}${x.u}"><strong>${mark(x.h || x.p)}</strong><span>${x.h ? esc(x.p) + ". " : ""}${mark(s)}</span></a></li>`;
        })
        .join("") || '<li class="none">Nothing found. Try another word.</li>';
    found.hidden = false;
    pick = -1;
  };
  field.addEventListener("focus", load);
  field.addEventListener("input", look);
  field.addEventListener("keydown", (e) => {
    const l = $$("a", found);
    if (e.key === "Escape") (found.hidden = true), field.blur();
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && l.length) {
      e.preventDefault();
      pick = (pick + (e.key === "ArrowDown" ? 1 : -1) + l.length) % l.length;
      l.forEach((a, i) => a.setAttribute("aria-selected", i === pick));
      l[pick].scrollIntoView({ block: "nearest" });
    }
    if (e.key === "Enter" && l.length) location.href = l[Math.max(0, pick)].href;
  });
  addEventListener("click", (e) => e.target.closest(".find") || (found.hidden = true));
  addEventListener("keydown", (e) => {
    if (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) e.preventDefault(), field.focus();
  });
})();
