// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Game: Fill the gaps
// ----- fill the gaps: words are missing from the song that plays; put them back before they are sung
var Gaps = {
  start() {
    Object.assign(Gaps, {
      song: "",
      score: 0,
      streak: 0,
      best: 0,
      right: 0,
      all: 0,
      lvl: 1,
      gap: null,
      ended: !1,
      typed: "",
      hint: 0,
      last: 0,
      lines: null,
      warn: "",
    });
    Gaps.how = Store("lyr_gaps_how") || 0;
    Gaps.fresh();
    Gaps.el = H("div.gap4");
    Gaps.hud = H("div.hud4", {}, H("b.pts", {}, "0"), H("span.mul", {}, ""), H("span.lv", {}, "Level 1"), H("span.hp77"));
    Gaps.box = H("div.box4");
    Gaps.el.append(Gaps.hud, Gaps.box);
    document.body.append(Gaps.el);
  },
  // what begins anew with every song. "Three lives": the third mistake ends the round, and everything counts half as much again
  fresh: () =>
    Object.assign(Gaps, { lives: Store("lyr_gaps_lives") ? 3 : 0, hard: !!Store("lyr_gaps_lives"), save: 0, no: 0, golden: 0, lost: [] }),
  stop() {
    Gaps.unhide();
    Gaps.el && Gaps.el.remove();
    Gaps.el = null;
  },
  LV: [
    null,
    { every: 9, lead: 5.5, n: 1 },
    { every: 7, lead: 5, n: 1 },
    { every: 5.5, lead: 4.6, n: 1 },
    { every: 5, lead: 5, n: 2 },
    { every: 4, lead: 4.6, n: 2 },
    { every: 5, lead: 5.5, n: 3 },
  ],
  dull: new Set(
    "the and you that with for this your are was have just like but not all what when from they will can its dont im ive our out too she him her has had were been then than them there here into onto cause got get gonna wanna yeah ooh uh oh".split(
      " ",
    ),
  ),
  // words worth guessing, line by line
  load(S) {
    let by = [];
    S.lines.forEach((l, C) =>
      l.words.forEach((w, M) => {
        let g = by[by.length - 1];
        (!g || g.ln !== l.ln || l.ln == null) && (l.ln == null && g && g.C === C ? 0 : by.push((g = { ln: l.ln, C, w: [] })));
        g.w.push({ s: w.s, a: w.a, b: w.b, C, M });
      }),
    );
    Gaps.by = by.filter((g) => g.w.length >= 3);
    let seen = new Map();
    Gaps.by.forEach((g) =>
      g.w.forEach((w, i) => {
        let k = bareWord(w.s),
          v = w.s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
        k.length > 2 && (i || !seen.has(k)) && seen.set(k, i || /^.[A-Z]/.test(v) ? v : v.charAt(0).toLowerCase() + v.slice(1));
      }),
    );
    Gaps.pool = [...seen];
    Gaps.lines = S.lines;
  },
  next(now) {
    let L = Gaps.LV[Math.min(6, Gaps.lvl)],
      from = Math.max(now + (Gaps.how ? L.lead + 1.5 : L.lead) * 0.8, Gaps.last + L.every),
      dull = Gaps.dull;
    for (let g of Gaps.by) {
      let c = g.w
        .map((w, i) => i)
        .filter(
          (i) =>
            i > 0 &&
            g.w[i].a >= from &&
            (bareWord(g.w[i].s).length >= 3 || /[\uac00-\ud7a3]{2}/.test(g.w[i].s)) &&
            bareWord(g.w[i].s).length <= 13,
        );
      if (!c.length) continue;
      let good = c.filter((i) => !dull.has(bareWord(g.w[i].s))),
        list = good.length ? good : c,
        i = list[Math.floor(castHash(Gaps.song + g.w[0].a) * list.length)],
        n = Math.min(Gaps.how ? 1 : L.n, g.w.length - i),
        words = g.w.slice(i, i + n),
        text = (l) => l.map((w) => w.s.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "")).join(" ");
      return { g, i, n, words, t: words[0].a, from: Math.max(now, words[0].a - (Gaps.how ? L.lead + 1.5 : L.lead)), text: text(words) };
    }
    return null;
  },
  choices(q) {
    let right = q.text,
      key = right.toLowerCase(),
      near = (a) => Math.abs(a.length - right.length) + (a.slice(-2).toLowerCase() === key.slice(-2) ? -3 : 0) + Math.random() * 3,
      used = new Set([bareWord(right)]),
      out = [right];
    if (q.n > 1) {
      // other bits of the same song of the same length
      let bits = Gaps.by
        .flatMap((g) => (g.w.length > q.n ? [g.w.slice(g.w.length - q.n), g.w.slice(1, 1 + q.n)] : []))
        .map((l) => l.map((w) => w.s.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "")).join(" "));
      for (let b of bits.sort((a, b2) => near(a) - near(b2)))
        if (out.length < 4 && !used.has(bareWord(b))) (used.add(bareWord(b)), out.push(b));
    }
    for (let [k, w] of Quiz.mix(Gaps.pool.filter((x) => !Gaps.dull.has(x[0]) || Gaps.dull.has(bareWord(right)))).sort(
      (a, b) => near(a[1]) - near(b[1]),
    ))
      if (out.length < 4 && !used.has(k)) (used.add(k), out.push(w));
    for (let w of Quiz.mix(["midnight", "forever", "thunder", "river", "shadow", "summer", "silver", "tomorrow"]))
      if (out.length < 4 && !used.has(w)) (used.add(w), out.push(w));
    return Quiz.mix(out);
  },
  ask(q) {
    Object.assign(Gaps, { gap: q, typed: "", hint: 0 });
    q.how = Gaps.how && !/[\u3040-\u30ff\u3400-\u9fff]/.test(q.text);
    q.type =
      q.how && /[\uac00-\ud7a3]/.test(q.text)
        ? romanize(q.text)
            .toLowerCase()
            .replace(/[^a-z ]/g, "") || q.text
        : q.text;
    q.list = q.how ? null : Gaps.choices(q);
    q.right = q.list ? q.list.indexOf(q.text) : 0;
    let a = Math.max(0, q.i - 7),
      part = (l) => l.map((w) => w.s).join(" "),
      before = part(q.g.w.slice(a, q.i)),
      after4 = part(q.g.w.slice(q.i + q.n, q.i + q.n + 6));
    // every sixth gap is a golden one
    q.gold = ++Gaps.no % 6 === 0;
    q.blank = H(
      q.gold ? "span.blank.gold77" : "span.blank",
      {},
      q.how
        ? [...q.type].map((c) => H("i", {}, /[\p{L}\p{N}]/u.test(c) ? "" : c))
        : q.words.map((w) => H("i.w", { style: { width: Math.max(1.6, bareWord(w.s).length * 0.52) + "em" } })),
    );
    q.bar = H("i.time");
    q.ans = q.list
      ? Quiz.buttons(q.list, Gaps.pick)
      : H("p.how", {}, q.type === q.text ? "Type the word" : "Type how it sounds, in our letters");
    q.tip = H(
      "button.tip",
      { type: "button", onClick: (e) => (e.currentTarget.blur(), Gaps.help()) },
      Touch.is
        ? q.list
          ? "Take two away, half the points"
          : "Show the first letter, half the points"
        : q.list
          ? "Take two away (H), half the points"
          : "Show the first letter (Tab), half the points",
    );
    Gaps.box.replaceChildren(
      H("p.line", {}, a > 0 && "\u2026 ", before + " ", q.blank, " " + after4),
      H("div.tm", {}, q.bar),
      q.ans,
      q.tip,
    );
    Gaps.box.className = "box4 on" + (q.gold ? " gold77" : "");
    q.gold && toast("A golden word: three times the points");
  },
  hide(on) {
    let q = Gaps.gap,
      root = document.querySelector("#w .ls");
    if (!q || !root) return;
    q.words.forEach((w) =>
      root
        .querySelectorAll(`.cam .xi [data-i="${w.C}"]`)
        .forEach((l) => l.children[w.M] && (on ? (l.children[w.M].dataset.q = "1") : delete l.children[w.M].dataset.q)),
    );
  },
  unhide: () => document.querySelectorAll('#w [data-q="1"]').forEach((e) => delete e.dataset.q),
  settle(ok, picked) {
    let q = Gaps.gap;
    if (!q || q.done) return;
    q.done = !0;
    q.at = performance.now();
    Gaps.all++;
    let left = clamp01((q.t - Gaps.re) / (q.t - q.from)),
      saved = !ok && Gaps.save > 0 && Gaps.streak > 0;
    if (ok) {
      Gaps.right++;
      Gaps.streak++;
      Gaps.best = Math.max(Gaps.best, Gaps.streak);
      let mul = Math.min(4, 1 + Math.floor(Gaps.streak / 4)),
        pts = Math.round(
          (100 * q.n * (q.how ? 1.6 : 1) + 100 * left) * mul * (Gaps.hint ? 0.5 : 1) * (q.gold ? 3 : 1) * (Gaps.hard ? 1.5 : 1),
        );
      q.gold && Gaps.golden++;
      // eight in a row earn a safety net: the next mistake does not cost the streak
      Gaps.streak % 8 === 0 && !Gaps.save && ((Gaps.save = 1), toast("Safety net: your next mistake keeps the streak"));
      Gaps.score += pts;
      q.pts = pts;
      if (Gaps.streak % 5 === 0 && Gaps.lvl < 6) (Gaps.lvl++, toast("Level " + Gaps.lvl));
      let L = window.__lyr;
      L && L.extra && ((L.extra.cheer = 1), (L.extra.kick = 0.05));
    } else if (saved) {
      Gaps.save = 0;
      Gaps.lost.push(q);
      toast("The safety net held");
    } else {
      Gaps.lost.push(q);
      Gaps.hard && Gaps.lives--;
      Gaps.streak = 0;
      Gaps.lvl > 1 && Gaps.all % 2 && Gaps.lvl--;
    }
    q.blank.replaceChildren(q.text);
    q.blank.classList.add(ok ? "ok" : "no");
    ok && q.blank.append(H("u", {}, "+" + q.pts));
    q.list && Quiz.mark(q.ans, q.right, picked);
    q.tip.disabled = !0;
    Gaps.last = q.t;
    Gaps.paint();
    Gaps.hard && Gaps.lives < 1 && setTimeout(() => Gaps.el && !Gaps.ended && window.__lyr && Gaps.finish(window.__lyr, !0), 1500);
  },
  pick(i) {
    let q = Gaps.gap;
    if (Gaps.ended || !q || q.done || !q.list) return;
    Gaps.settle(i === q.right, i);
  },
  paint() {
    let mul = Math.min(4, 1 + Math.floor(Gaps.streak / 4)),
      [p, m, l, h] = Gaps.hud.children;
    p.textContent = Gaps.score.toLocaleString("en-US");
    m.textContent = Gaps.streak > 1 ? `${Gaps.streak} in a row${mul > 1 ? `, ${mul}\u00d7` : ""}` : "";
    l.textContent = "Level " + Gaps.lvl;
    h.replaceChildren(
      ...(Gaps.hard ? [0, 1, 2].map((i) => H("i.life77" + (i < Gaps.lives ? "" : ".gone"))) : []),
      ...(Gaps.save ? [H("em", {}, "Safety net")] : []),
    );
  },
  // help: two wrong answers go away, or the first letter shows; the word is then worth half
  help() {
    let q = Gaps.gap;
    if (!q || q.done || Gaps.hint) return;
    Gaps.hint = 1;
    q.tip.disabled = !0;
    if (q.list)
      Quiz.mix([0, 1, 2, 3].filter((i) => i !== q.right))
        .slice(0, 2)
        .forEach((i) => (q.ans.children[i].disabled = !0));
    else ((Gaps.typed = [...q.type].find((c) => /[\p{L}\p{N}]/u.test(c)) || ""), Gaps.write());
  },
  key(e) {
    let q = Gaps.gap,
      how = q && q.how != null ? q.how : Gaps.how;
    if ((e.code === "KeyH" && !how) || (e.key === "Tab" && how)) return (Gaps.help(), !0);
    if (!how) return Quiz.KEY[e.code] != null ? (e.repeat || Gaps.pick(Quiz.KEY[e.code]), !0) : !1;
    if (!q || q.done || e.key.length > 1) return e.key === "Backspace" && ((Gaps.typed = Gaps.typed.slice(0, -1)), Gaps.write(), !0);
    if (e.key === " " && !Gaps.typed) return !1;
    let want = [...q.type].filter((c) => /[\p{L}\p{N}]/u.test(c)).length;
    /[\p{L}\p{N}]/u.test(e.key) && Gaps.typed.length < want && (Gaps.typed += e.key);
    Gaps.write();
    let a5 = plainName(Gaps.typed).replace(/ /g, ""),
      b5 = plainName(q.type).replace(/ /g, "");
    // (there is more than one way to spell a Korean word, so one letter may be off)
    (a5 === b5 || (q.type !== q.text && b5.length > 4 && a5.length === b5.length && [...a5].filter((c, k) => c !== b5[k]).length < 2)) &&
      Gaps.settle(!0);
    return !0;
  },
  write() {
    let q = Gaps.gap,
      i = 0;
    q &&
      [...q.blank.children].forEach((c, k) => /[\p{L}\p{N}]/u.test((q.type || q.text)[k] || "") && (c.textContent = Gaps.typed[i++] || ""));
  },
  finish(S, out) {
    Gaps.ended = !0;
    Gaps.unhide();
    let k = Gaps.all ? Gaps.right / Gaps.all : 0,
      stars = Gaps.all ? Math.max(1, Math.min(5, Math.round(k * 5))) : 0,
      all = Store("lyr_gaps") || {},
      id = songId(S.meta.artist, S.meta.track),
      old = (all[id] || {}).s || 0;
    Gaps.score > old && ((all[id] = { s: Gaps.score, stars, t: S.meta.track, a: S.meta.artist }), Store("lyr_gaps", all));
    // (the last few hundred songs are enough)
    let ids = Object.keys(all);
    ids.length > 400 && (ids.slice(0, ids.length - 400).forEach((k) => delete all[k]), Store("lyr_gaps", all));
    let xp = Gaps.all > 3 ? Club.add(Gaps.score / 60 + (out ? 0 : 10)) : 0,
      seen = new Set(),
      lost = Gaps.lost.filter((q) => !seen.has(q.text.toLowerCase()) && seen.add(q.text.toLowerCase())).slice(-5);
    Gaps.box.className = "box4";
    Gaps.el.append(
      Quiz.end({
        title: out ? "Out of lives" : S.meta.track,
        stars,
        score: Gaps.score,
        text: `${Gaps.right} of ${Gaps.all} words, ${Gaps.best} in a row at best${Gaps.golden ? `, ${Gaps.golden} golden` : ""}`,
        more: H(
          "div",
          {},
          lost.length > 0 &&
            H(
              "div.lost77",
              {},
              H("b", {}, "Words to remember"),
              lost.map((q) =>
                H(
                  "p",
                  {},
                  q.g.w
                    .slice(Math.max(0, q.i - 4), q.i)
                    .map((w) => w.s)
                    .join(" ") + " ",
                  H("mark", {}, q.text),
                ),
              ),
            ),
          xp > 0 && H("div.xp77", {}, Club.bar(), H("small", {}, "+" + xp)),
        ),
        best: Gaps.score > old && old ? "Your best on this song so far" : "",
        buttons: [
          button(
            "Again",
            () => {
              let e = Gaps.el.querySelector(".end4"),
                next = e && e.classList.contains("bye"); // (another song is on by now)
              e && e.remove();
              if (next) return songBefore();
              (S.seek(0), Object.assign(Gaps, { song: "" }));
            },
            !0,
          ),
          button("Leave", () => setPref({ party: 0 })),
        ],
      }),
    );
  },
  tick(x) {
    let S = x.S,
      m = S.meta || {},
      key = (m.artist || "") + "|" + (m.track || "");
    Gaps.re = x.re;
    let q4 = window.__plain && window.__plain.on && SYNC.state(),
      warn = !m.track
        ? "none"
        : S.raw === null
          ? "load"
          : !S.lines.length
            ? "words"
            : q4 && !q4.on
              ? q4.auto && q4.act
                ? "time"
                : "deaf"
              : "";
    if (warn !== Gaps.warn || (warn && !Gaps.box.firstChild)) {
      Gaps.warn = warn;
      if (warn)
        (Gaps.box.replaceChildren(
          H(
            "p.line",
            {},
            {
              none: "Play a song with words, and some of them go missing.",
              load: "Finding the words",
              words: "There are no words for this song. Try another one.",
              time: "Listening for the timing of this song. It starts in a moment.",
              deaf: "The words of this song came without times. Auto sync finds them by ear: it needs Auto sync and Listen to the music in the settings, Sound.",
            }[warn],
          ),
          warn === "none"
            ? H(
                "div.row4",
                { style: { justifyContent: "center" } },
                button("Play the demo", () => Demo.start(), !0),
                button("Play the K-pop demo", () => Demo.start("kpop")),
                button("My players", () => Menu.open("Players")),
              )
            : "",
        ),
          (Gaps.box.className = "box4 on"));
      else Gaps.box.className = "box4";
    }
    if (warn) return;
    if (key !== Gaps.song) {
      // the result stays for a few seconds of the next song
      let e = Gaps.el.querySelector(".end4:not(.bye)");
      e && (e.classList.add("bye"), setTimeout(() => e.remove(), 5000));
      Object.assign(Gaps, {
        song: key,
        score: 0,
        streak: 0,
        best: 0,
        right: 0,
        all: 0,
        lvl: 1,
        gap: null,
        ended: !1,
        last: 0,
        lines: null,
      });
      Gaps.fresh();
      Gaps.paint();
    }
    if (Gaps.lines !== S.lines) Gaps.load(S);
    if (Gaps.ended) return;
    let q = Gaps.gap,
      now = performance.now(),
      bye = q && Gaps.el.querySelector(".end4.bye");
    bye && bye.remove();
    // jumped somewhere else in the song
    if (q && (x.re < q.from - 1.5 || x.re > q.t + 6))
      (Gaps.unhide(), (Gaps.gap = q = null), (Gaps.last = x.re - 3), (Gaps.box.className = "box4"));
    if (q && !q.done) {
      Gaps.hide(!0);
      q.bar.style.transform = `scaleX(${clamp01((q.t - x.re) / (q.t - q.from)).toFixed(3)})`;
      x.re >= q.t - 0.04 && Gaps.settle(!1);
    }
    if (q && q.done && (x.re > q.t + 0.1 || now - q.at > 1400)) Gaps.hide(!1);
    if (q && q.done && now - q.at > 1300) ((Gaps.gap = q = null), (Gaps.box.className = "box4"));
    if (!q) {
      let n =
        Gaps.soon && Gaps.soon.lines === S.lines && Gaps.soon.at > now - 500
          ? Gaps.soon.q
          : (Gaps.soon = { lines: S.lines, at: now, q: Gaps.next(x.re) }).q;
      if (n && x.re >= n.from && x.playing) ((Gaps.soon = null), Gaps.ask(n));
      else if (!n && Gaps.all && x.re > S.lines[S.lines.length - 1].t + 1.5) Gaps.finish(S);
    }
  },
};
