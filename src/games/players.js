// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Hit the beat with up to four players: who plays with what, everybody's own road, and one pause and one result for all
// Every controller is a player of its own, and two people can share a keyboard (left half and right half).
var PlayModes = [
  ["Versus", "Everybody for themselves. The highest score wins."],
  ["Together", "One band, one score. Start your overdrives at the same moment and they count more."],
  ["Battle", "Overdrive throws something at the others: fog on their road, tiny notes, a shaking stage."],
];
const makeRoom = (root, S, X) => {
  const KEEP = "lyr_room",
    COLORS = ["#ff4a8f", "#3aa5ff", "#ffc22e", "#2ee6a6"],
    LEFT = "KeyA KeyS KeyD KeyF KeyG".split(" "),
    RIGHT = "KeyH KeyJ KeyK KeyL Semicolon".split(" "),
    onLeft = (c) => /^(Key[QWERTASDFGZXCVB]|Digit[1-5]|Backquote|Tab|CapsLock|ShiftLeft|Space)$/.test(c),
    onRight = (c) => /^(Key[YUIOPHJKLNM]|Digit[6-90]|Semicolon|Quote|Comma|Period|Slash|BracketLeft|BracketRight)$/.test(c),
    keysOf = (l, od) =>
      Object.assign(Object.fromEntries(l.map((c, i) => ["l" + i, c])), { od, pause: "Escape", again: "", s0: "", s1: "" }),
    BACK = 3,
    BOTS = [
      ["Easygoing", 0.72],
      ["Steady", 0.88],
      ["Sharp", 0.95],
      ["Machine", 0.99],
    ],
    TRICKS = [
      ["fog", 7000, "FOG"],
      ["small", 7000, "TINY NOTES"],
      ["shake", 6000, "EARTHQUAKE"],
    ],
    esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
    num = (v) => Math.round(v).toLocaleString("en-US"),
    clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
    clean = (v) => ((v % 1) + 1) % 1;
  let keep = Object.assign({ mode: 0, start: 1, seats: [] }, Store(KEEP) || {}),
    on = !1,
    stage = "", // "lobby", "play", "paused", "end"
    box = null,
    seats = [],
    T = { playing: !1, now: 0 },
    padWas = {},
    padRest = {},
    timer = 0,
    cache = {},
    results = null, // of the song that has just ended
    wins = {},
    pickAt = 0, // which button of a panel is marked
    count = null, // three, two, one
    foes = 0,
    lastLeader = -1;
  const save = () => Store(KEEP, keep),
    names = () => {
      const w = Object.assign({ cur: 0, list: [{ id: 0, name: "Player 1" }] }, Store("lyr_fest_who") || {});
      return w.list.map((p) => ({ id: p.id, n: p.name })).concat([1, 2, 3, 4].map((i) => ({ id: "guest" + i, n: "Guest " + i })));
    },
    songKey = () => (S.meta && S.meta.track ? S.meta.artist + " - " + S.meta.track : ""),
    kbSeats = () => seats.filter((s) => s.dev === "kb"),
    kindOf = (id) =>
      /guitar|les paul|strat|xplorer|riffmaster|harmonix|1bad|12ba/i.test(id)
        ? "Guitar"
        : PadName.kind(id) === "ps"
          ? "PlayStation controller"
          : PadName.kind(id) === "nin"
            ? "Switch controller"
            : /xbox|045e|xinput/i.test(id)
              ? "Xbox controller"
              : "Controller",
    devName = (s) =>
      s.bot
        ? "Computer player"
        : s.dev === "pad"
          ? kindOf(s.padId) + " " + (s.index + 1)
          : kbSeats().length > 1
            ? s.side === "left"
              ? "Keyboard, left side"
              : "Keyboard, right side"
            : "Keyboard";

  // ----- somebody joins
  const join = (d) => {
    if (seats.length > 3) return null;
    const was = keep.seats[seats.length] || {},
      all = names(),
      free = (id) => !seats.some((s) => s.who === id),
      cur = (Store("lyr_fest_who") || { cur: 0 }).cur,
      pick = d.bot
        ? null
        : all.find((p) => p.id === was.who && free(p.id)) || all.find((p) => p.id === cur && free(p.id)) || all.find((p) => free(p.id)),
      c = COLORS.find((x) => !seats.some((s) => s.color === x)),
      s = Object.assign(
        {
          color: c,
          who: pick ? pick.id : "bot",
          name: pick ? pick.n : "The app",
          part: 0,
          level: 1,
          sp: 1,
          skin: seats.length ? [2, 3, 6][seats.length - 1] : -1,
          row: 0,
          ready: !!d.bot,
          fx: {},
          wins: 0,
          at: performance.now(),
        },
        d.bot
          ? {}
          : {
              part: was.part || 0,
              level: was.level == null ? 1 : was.level,
              sp: was.sp || 1,
              skin: was.skin == null ? (seats.length ? [2, 3, 6][seats.length - 1] : -1) : was.skin,
            },
        d,
      );
    if (d.bot) {
      s.skill = 1;
      s.name = BOTS[1][0];
      s.level = seats[0] ? seats[0].level : 2;
    }
    seats.push(s);
    order();
    paint();
    return s;
  };
  const leave = (s) => {
    seats = seats.filter((q) => q !== s);
    s.fest && (s.fest.off(), (s.fest = null));
    order();
    seats.length ? paint() : paint();
  };
  const order = () => seats.forEach((s, i) => (s.i = i));

  // ----- what a player can choose, row by row
  const ROWS = [
    {
      n: "Name",
      v: (s) => (s.bot ? BOTS[s.skill][0] : s.name),
      d: (s, k) => {
        if (s.bot) return ((s.skill = clamp(s.skill + k, 0, BOTS.length - 1)), (s.name = BOTS[s.skill][0]));
        const l = names().filter((p) => p.id === s.who || !seats.some((q) => q !== s && q.who === p.id)),
          i = l.findIndex((p) => p.id === s.who),
          p = l[(i + k + l.length) % l.length];
        ((s.who = p.id), (s.name = p.n));
      },
    },
    { n: "Level", v: (s) => CHART.LV[s.level].name, d: (s, k) => (s.level = clamp(s.level + k, 0, 4)) },
    {
      n: "Plays",
      v: (s) => (CHART.PARTS[s.part] === "Mix" ? "The whole mix" : CHART.PARTS[s.part]),
      d: (s, k) => (s.part = (s.part + k + CHART.PARTS.length) % CHART.PARTS.length),
    },
    {
      n: "Speed",
      v: (s) => s.sp.toFixed(1).replace(/\.0$/, "") + "\u00d7",
      d: (s, k) => (s.sp = clamp(Math.round((s.sp + k * 0.1) * 10) / 10, 0.6, 3)),
      no: (s) => s.bot,
    },
    {
      n: "Look",
      v: (s) => (s.skin < 0 ? "My own" : SkinNames[s.skin] || SkinNames[0]),
      d: (s, k) => (s.skin = ((s.skin + 1 + k + SkinNames.length + 1) % (SkinNames.length + 1)) - 1),
      no: (s) => s.bot,
    },
  ];
  let SkinNames = ["Classic"];
  const rowsOf = (s) => ROWS.filter((r) => !r.no || !r.no(s));

  // ----- the lobby
  const lanes = () =>
    [0, 1, 2, 3]
      .map((i) => {
        const s = seats[i];
        if (!s)
          return `<div class="rm-lane free" style="--c:${COLORS.find((x, j) => !seats.some((q) => q.color === x) && COLORS.filter((y) => !seats.some((q) => q.color === y)).indexOf(x) === i - seats.length) || "#fff"}"><div class="rm-wait"><b>${seats.length === i ? "Press any key<br>or button to join" : "Free"}</b></div><i class="rm-pad"></i></div>`;
        return (
          `<div class="rm-lane in${s.ready ? " ready" : ""}${s.lost ? " lost" : ""}" style="--c:${s.color}" data-i="${i}">` +
          `<button class="rm-x" data-k="out" data-i="${i}" title="Leave">\u00d7</button>` +
          `<span class="rm-dev">${s.lost ? "Controller is gone" : esc(devName(s))}</span>` +
          `<h3>${esc(ROWS[0].v(s))}</h3><div class="rm-rows">` +
          rowsOf(s)
            .map(
              (r, j) =>
                `<div class="rm-row${j === s.row && !s.ready ? " cur" : ""}"><small>${r.n}</small><button data-k="less" data-i="${i}" data-r="${j}">\u2039</button><b>${esc(r.v(s))}</b><button data-k="more" data-i="${i}" data-r="${j}">\u203a</button></div>`,
            )
            .join("") +
          `</div><button class="rm-ready" data-k="ready" data-i="${i}">${s.ready ? "Ready" : "Ready?"}</button>` +
          `<p>${s.bot ? "Plays along by itself" : s.dev === "pad" ? "Stick: choose. A: ready. B: leave" : kbSeats().length > 1 && s.side === "left" ? "W A S D: choose. E: ready. Q: leave" : kbSeats().length > 1 ? "Arrows: choose. Enter: ready. \u232b: leave" : "Arrows: choose. Enter: ready"}</p>` +
          `<i class="rm-pad"></i></div>`
        );
      })
      .join("");
  const paint = () => {
    if (!box) return;
    box.className = "rm7 " + stage;
    if (stage === "lobby")
      box.innerHTML =
        `<div class="rm-top"><h2>Who is playing?</h2><div class="rm-modes">${PlayModes.map((m, i) => `<button data-k="mode" data-v="${i}"${i === keep.mode ? ' class="on"' : ""}>${m[0]}</button>`).join("")}</div><p>${PlayModes[keep.mode][1]}</p></div>` +
        `<div class="rm-lanes">${lanes()}</div>` +
        `<div class="rm-foot"><button data-k="back">Leave</button>${seats.length < 4 ? `<button data-k="bot">Add a computer player</button>` : ""}<button data-k="start"${keep.start ? ' class="tick on"' : ' class="tick"'}>From the start of the song</button><button class="go" data-k="go"${seats.length ? "" : " disabled"}>Play</button></div>` +
        (kbSeats().length > 1
          ? `<p class="rm-tip">Left: ${LEFT.map(keyText).join(" ")}, overdrive V. Right: ${RIGHT.map(keyText).join(" ")}, overdrive N. If keys get lost when you both press, a controller helps.</p>`
          : "");
    else if (stage === "paused")
      box.innerHTML = panel(why.t, why.d, [
        ["on", "Go on"],
        ["over", "Start over"],
        ["people", "Change players"],
        ["back", "Leave"],
      ]);
    else if (stage === "end") box.innerHTML = panel(...ending());
    else box.innerHTML = `<div class="rm-band"></div><div class="rm-count"></div><div class="rm-hint"></div>`;
    marked();
  };
  const keyText = (c) => ({ Semicolon: ";" })[c] || c.slice(-1),
    panel = (t, d, b) =>
      `<div class="rm-panel"><h2>${t}</h2>${d}<div class="rm-go">${b.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join("")}</div><i class="rm-left"></i></div>`,
    marked = () => {
      const b = box ? [...box.querySelectorAll(".rm-go button")] : [];
      b.forEach((x, i) => x.classList.toggle("cur", i === pickAt));
    };
  let why = { t: "Paused", d: "" };

  // ----- off we go
  const ready = (s, v) => {
    s.ready = v == null ? !s.ready : v;
    paint();
    seats.length && seats.every((q) => q.ready) && go();
  };
  const boxOf = (s) => () => ({ x: (innerWidth / seats.length) * s.i, w: innerWidth / seats.length }),
    setOf = (s) => (o, kit) => {
      SkinNames = kit.SKINS.map((q) => q[0]);
      const guitar = s.dev === "pad" && /Guitar/.test(kindOf(s.padId || "")),
        more = {
          part: s.part,
          level: s.level,
          sp: s.sp,
          goal: 0,
          redo: 0,
          fail: 0,
          adapt: 0,
          strict: 0,
          turns: 0,
          recall: 0,
          map: 0,
          wide: 100,
          height: 77,
          dim: 0,
          cover: 0,
          lanes: 5,
          judge: 1,
          any: 0,
          ease: 0,
          order: 0,
          sight: 0,
          twist: 0,
          tick: 0,
        };
      if (typeof s.who !== "number") more.cal = o.cal;
      if (s.dev === "kb" && kbSeats().length > 1) more.kb = s.side === "left" ? keysOf(LEFT, "KeyV") : keysOf(RIGHT, "KeyN");
      else if (s.dev === "kb") more.kb = Object.assign({}, o.kb, { pause: "Escape", again: "" });
      if (s.dev === "pad" && guitar) ((more.pad = Object.assign({}, kit.PADS[2][1])), (more.strum = 1));
      else if (typeof s.who !== "number") ((more.pad = Object.assign({}, kit.PADS[0][1])), (more.strum = 0));
      if (s.dev === "kb") more.strum = kbSeats().length > 1 ? 0 : o.strum;
      return s.skin >= 0 ? Fest.wear(more, s.skin) : more;
    };
  const go = () => {
    if (!seats.length || stage !== "lobby") return;
    keep.seats = seats.filter((s) => !s.bot).map((s) => ({ who: s.who, part: s.part, level: s.level, sp: s.sp, skin: s.skin }));
    save();
    results = null;
    seats.forEach((s) => {
      s.fest && s.fest.off();
      Object.assign(s, {
        id: s.who,
        room,
        fx: {},
        bot: s.skill != null ? BOTS[s.skill][1] : 0,
        box: boxOf(s),
        set: setOf(s),
        slot: null,
        pad: () => (s.dev === "pad" ? [...navigator.getGamepads()].find((p) => p && p.index === s.index) : null),
        score: 0,
      });
      typeof s.who === "number" || (s.id = 0);
      s.fest = makeFest(root, S, X, s);
    });
    stage = "play";
    paint();
    if (keep.start && S.seek && songKey() && (S.re || 0) > 4) S.seek(0);
    T.playing || (songKey() && S.playpause && S.playpause());
  };
  const stopAll = () => seats.forEach((s) => s.fest && (s.fest.off(), (s.fest = null)));
  const lobby = () => {
    stopAll();
    seats.forEach((s) => !s.bot && (s.ready = !1));
    seats.forEach((s) => (s.skill != null && (s.bot = 1), (s.row = 0)));
    results = null;
    stage = "lobby";
    paint();
  };
  const halt = (t, d = "") => {
    if (stage !== "play") return;
    why = { t, d: d && `<p>${d}</p>` };
    pickAt = 0;
    stage = "paused";
    seats.forEach((s) => s.fest && s.fest.drop());
    T.playing && S.playpause && S.playpause();
    paint();
  };
  const goOn = () => {
    if (stage !== "paused") return;
    const at = Math.max(0, ...seats.map((s) => (s.fest ? s.fest.now : 0)));
    stage = "play";
    paint();
    if (at > 2 && S.seek && seats.some((s) => s.fest && s.fest.run && s.fest.run.got)) {
      seats.forEach((s) => s.fest && s.fest.rewind(at));
      S.seek(Math.max(0, at - BACK + SYNC.lat()));
    }
    T.playing || (S.playpause && S.playpause());
  };
  const over = () => {
    // the same song from its beginning (the player may already be on the next one)
    const other = results && results.key !== songKey();
    results = null;
    stage = "play";
    paint();
    if (other) return songBefore();
    S.seek && S.seek(0);
    T.playing || (S.playpause && S.playpause());
  };

  // ----- the result for everybody
  const ending = () => {
    const R = results,
      list = seats.map((s, i) => [s, R.of[i]]).filter((x) => x[1]),
      all = list.slice().sort((a, b) => b[1].s - a[1].s),
      top = Math.max(1, all[0][1].s),
      most = (f) => list.slice().sort((a, b) => f(b[1]) - f(a[1]))[0],
      sum = all.reduce((a, x) => a + x[1].s, 0),
      honors =
        list.length > 1
          ? [
              ["Longest streak", most((r) => r.best), (r) => num(r.best)],
              ["Most perfect hits", most((r) => r.n[3]), (r) => num(r.n[3])],
              ["Closest to the beat", most((r) => -r.off), (r) => Math.round(r.off * 1000) + " ms"],
            ]
          : [],
      stars = (r) => "\u2605".repeat(Math.min(5, r)) + `<i>${"\u2605".repeat(5 - Math.min(5, r))}</i>`,
      tie = all.length > 1 && all[0][1].s === all[1][1].s,
      head = keep.mode === 1 ? "What a band" : list.length < 2 ? "That was it" : tie ? "A draw" : `${esc(all[0][0].name)} wins`;
    return [
      head,
      `<em>${esc(R.track || "")}</em>` +
        (keep.mode === 1
          ? `<strong>${num(sum + (R.bonus || 0))}</strong><p>${R.bonus ? `${num(R.bonus)} of that for overdrives started together` : "Start your overdrives together for extra points"}</p>`
          : "") +
        `<ol class="rm-rank">${all
          .map(
            ([s, r], i) =>
              `<li style="--c:${s.color};--p:${((r.s / top) * 100).toFixed(1)}%"><b>${keep.mode === 1 ? "" : tie && i < 2 ? 1 : i + 1}</b><span>${esc(s.name)}<small>${CHART.LV[s.level].name}, ${r.p}% hit${r.fc ? ", full combo" : ""}</small></span><s class="rm-st">${stars(r.r)}</s><u>${num(r.s)}</u></li>`,
          )
          .join("")}</ol>` +
        (honors.length
          ? `<div class="rm-hon">${honors.map(([n, w, f]) => `<div style="--c:${w[0].color}"><small>${n}</small><b>${esc(w[0].name)}</b>${f(w[1])}</div>`).join("")}</div>`
          : "") +
        (keep.mode !== 1 && Object.keys(wins).length && list.length > 1
          ? `<p>Songs won: ${seats.map((s) => `${esc(s.name)} ${wins[s.color] || 0}`).join(", ")}</p>`
          : ""),
      [
        ["over", "Play it again"],
        ["people", "Change players"],
        ["back", "Leave"],
      ],
    ];
  };
  const finish = () => {
    if (!results || results.shown) return;
    results.shown = performance.now();
    const list = seats.map((s, i) => [s, results.of[i]]).filter((x) => x[1]);
    if (!list.length) return void (results = null);
    const best = Math.max(...list.map((x) => x[1].s));
    keep.mode !== 1 &&
      list.length > 1 &&
      list.filter((x) => x[1].s === best).length === 1 &&
      (wins[list.find((x) => x[1].s === best)[0].color] = (wins[list.find((x) => x[1].s === best)[0].color] || 0) + 1);
    pickAt = 0;
    stage = "end";
    X.cheer = 1;
    paint();
  };

  // ----- this is what every road calls
  let powers = [];
  const room = {
    once: (k, f) => {
      const t = performance.now(),
        c = cache[k];
      if (c && t - c.t < 20000) return c.v;
      Object.keys(cache).forEach((q) => t - cache[q].t > 20000 && delete cache[q]);
      return (cache[k] = { t, v: f() }).v;
    },
    pause: (s) => (stage === "play" ? halt("Paused", `By ${esc(s.name)}`) : stage === "paused" && goOn()),
    again: () => over(),
    // somebody started their overdrive
    power: (s) => {
      const t = performance.now();
      powers = powers.filter((p) => t - p.t < 2200 && p.s !== s).concat({ s, t });
      if (keep.mode === 1 && powers.length > 1) {
        const plus = 2500 * powers.length;
        room.bonus = (room.bonus || 0) + plus;
        powers.forEach((p) => p.s.fest.say(`TOGETHER +${num(plus)}`, "#7ff0c0"));
        powers = [];
      }
      if (keep.mode === 2) {
        const k = TRICKS[foes++ % TRICKS.length];
        seats.forEach((q) => {
          if (q === s || !q.fest) return;
          q.fx[k[0]] = t + k[1];
          q.fest.say(k[2], s.color);
        });
        s.fest.say(`${k[2]} FOR THE OTHERS`, "#ffe27a");
      }
    },
    done: (s, r) => {
      results = results && !results.shown ? results : { of: [], at: performance.now(), key: r.key, track: r.track, bonus: room.bonus || 0 };
      results.of[s.i] = r;
      room.bonus = 0;
      if (seats.every((q, i) => results.of[i])) setTimeout(finish, 900);
    },
    hud: (s) => {
      const r = s.fest && s.fest.run;
      if (!r || !s.fest.box) return;
      s.score = r.score;
      let tag = s.tag && s.tag.isConnected ? s.tag : null;
      if (!tag) {
        tag = s.tag = document.createElement("div");
        tag.className = "rm-tag";
        s.fest.box.appendChild(tag);
      }
      const place = 1 + seats.filter((q) => q !== s && (q.score || 0) > r.score).length,
        text = (keep.mode === 1 || seats.length < 2 || !r.got ? "" : `<b>${place}${["st", "nd", "rd", "th"][place - 1]}</b>`) + esc(s.name);
      tag._t !== text && ((tag._t = text), (tag.innerHTML = text));
      tag.classList.toggle("lead", place === 1 && seats.length > 1 && r.got > 8 && keep.mode !== 1);
    },
    get mode() {
      return keep.mode;
    },
  };

  // ----- keys and buttons
  const move = (s, w) => {
    // w: u d l r ok no pl pr
    if (stage === "lobby") {
      if (w === "pl" || w === "pr") return ((keep.mode = (keep.mode + (w === "pr" ? 1 : 2)) % 3), save(), paint());
      if (w === "no") return s.ready ? ready(s, !1) : leave(s);
      if (w === "ok") return ready(s);
      if (s.ready) return;
      const l = rowsOf(s);
      if (w === "u" || w === "d") s.row = (s.row + (w === "d" ? 1 : l.length - 1)) % l.length;
      else l[s.row].d(s, w === "r" ? 1 : -1);
      return paint();
    }
    if (stage !== "paused" && stage !== "end") return;
    if (stage === "end" && results && performance.now() - results.shown < 1100) return; // (fingers are still playing)
    const b = box.querySelectorAll(".rm-go button");
    if (w === "ok") b[pickAt] && b[pickAt].click();
    else if (w === "no") stage === "paused" ? goOn() : shutEnd();
    else if ("lrud".includes(w)) ((pickAt = (pickAt + (w === "r" || w === "d" ? 1 : b.length - 1)) % b.length), marked());
  };
  const PADNAV = {
    b12: "u",
    b13: "d",
    b14: "l",
    b15: "r",
    "a1-": "u",
    "a1+": "d",
    "a0-": "l",
    "a0+": "r",
    b0: "ok",
    b1: "no",
    b4: "pl",
    b5: "pr",
    b9: "ok",
  };
  const typing = () => window.__typing || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "");
  const key = (e) => {
    if (!on || typing() || Menu.isOpen || e.metaKey || e.ctrlKey || e.altKey) return;
    const dn = e.type === "keydown",
      eat = () => (e.preventDefault(), e.stopImmediatePropagation()),
      kb = kbSeats(),
      c = e.code;
    if (stage === "play") {
      if (dn && c === "Escape") return (eat(), e.repeat || halt("Paused"));
      for (const s of kb) if (s.fest && s.fest.put("kb", c, dn, e.repeat ? null : e)) return eat();
      return;
    }
    if (!dn) return;
    if (c === "Escape") return (eat(), stage === "lobby" ? S.set({ party: 0 }) : stage === "paused" ? goOn() : shutEnd());
    if (e.key === "?" || c === "Backslash" || /^F\d/.test(c)) return;
    eat();
    if (e.repeat && !/^Arrow/.test(c)) return;
    const arrows = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", Enter: "ok", NumpadEnter: "ok", Backspace: "no" }[c],
      wasd = { KeyW: "u", KeyS: "d", KeyA: "l", KeyD: "r", KeyE: "ok", KeyQ: "no", Space: "ok" }[c];
    if (stage !== "lobby") return void ((arrows || wasd) && move(kb[0] || seats[0], arrows || wasd));
    if (c === "Tab") return void move(kb[0] || {}, "pr");
    const l = kb.find((s) => s.side === "left"),
      r = kb.find((s) => s.side === "right");
    if (!kb.length) return void (seats.length > 3 || join({ dev: "kb", side: onRight(c) || (arrows && c !== "Enter") ? "right" : "left" }));
    if (kb.length === 1) {
      const s = kb[0];
      if (arrows) return move(s, arrows);
      // a letter on the other half of the keyboard: somebody else sits down
      if (s.side === "left" ? onRight(c) : onLeft(c) && c !== "Space")
        return void join({ dev: "kb", side: s.side === "left" ? "right" : "left" });
      if (s.side === "left" && wasd) return move(s, wasd);
      return;
    }
    if (arrows) return move(r, arrows);
    if (wasd) return move(l, wasd);
  };
  const button = (p, n, dn, e) => {
    const s = seats.find((q) => q.dev === "pad" && q.index === p.index);
    if (!s) {
      if (!dn || n[0] !== "b" || stage !== "lobby") {
        // a controller that was plugged in again takes its old place
        const l = dn && n[0] === "b" && seats.find((q) => q.lost);
        l && ((l.index = p.index), (l.padId = p.id), (l.lost = !1), paint());
        return;
      }
      const l = seats.find((q) => q.lost);
      if (l) return void ((l.index = p.index), (l.padId = p.id), (l.lost = !1), paint());
      return void join({ dev: "pad", index: p.index, padId: p.id });
    }
    if (stage === "play") return s.fest && s.fest.put("pad", n, dn, e);
    const w = PADNAV[n];
    dn && w && move(s, w);
  };
  const poll = () => {
    if (!on || !navigator.getGamepads) return;
    const here = new Set();
    for (const p of navigator.getGamepads()) {
      if (!p || p.connected === !1 || p.buttons.length < 4) continue;
      const k = p.index;
      here.add(k);
      const was = padWas[k] || {},
        rest = (padRest[k] = padRest[k] || p.axes.map((v) => (Math.abs(v) > 0.9 ? v : 0))),
        now = {},
        ch = [],
        put = (n, v, up, lo) => v > (was[n] ? lo : up) && ((now[n] = 1), was[n] || ch.push(n));
      p.buttons.forEach((b, i) => put("b" + i, b.value || (b.pressed ? 1 : 0), 0.4, 0.25));
      p.axes.forEach((v, i) => (put("a" + i + "+", v - rest[i], 0.6, 0.4), put("a" + i + "-", rest[i] - v, 0.6, 0.4)));
      padWas[k] = now;
      for (const n in was) now[n] || button(p, n, !1, { timeStamp: p.timestamp });
      if (Pad.holds()) continue; // (a menu is in front)
      // (the strum comes after the lanes that belong to it)
      ch.sort((a, b) => /^b1[23]$/.test(a) - /^b1[23]$/.test(b)).forEach((n) => button(p, n, !0, { timeStamp: p.timestamp }));
    }
    seats.forEach((s) => {
      if (s.dev !== "pad" || s.lost || here.has(s.index)) return;
      s.lost = !0;
      delete padWas[s.index];
      delete padRest[s.index];
      if (stage === "play") halt("A controller is gone", `${esc(s.name)}, plug it in again or press a button on another one.`);
      else paint();
    });
  };

  const shutEnd = () => {
    if (stage !== "end") return;
    results = null;
    stage = "play";
    paint();
  };
  const click = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    b.blur();
    const { k, i, r, v } = b.dataset,
      s = seats[+i];
    if (k === "mode") ((keep.mode = +v), save(), paint());
    else if (k === "out") s && leave(s);
    else if (k === "ready") s && ready(s);
    else if (k === "less" || k === "more") s && ((s.row = +r), rowsOf(s)[+r].d(s, k === "more" ? 1 : -1), (s.ready = !!s.bot), paint());
    else if (k === "bot") join({ dev: "bot", bot: 1 });
    else if (k === "start") ((keep.start = keep.start ? 0 : 1), save(), paint());
    else if (k === "go") go();
    else if (k === "back") S.set({ party: 0 });
    else if (k === "on") goOn();
    else if (k === "over") over();
    else if (k === "people") (T.playing && stage === "paused" && 0, lobby());
  };
  const open = () => {
    box = document.createElement("div");
    root.appendChild(box);
    box.addEventListener("click", click);
    ["keydown", "keyup"].forEach((n) => window.addEventListener(n, key, !0));
    ((stage = "lobby"), (seats = []), (wins = {}), (results = null), (padWas = {}), (cache = {}));
    // whatever is held down right now does not join
    for (const p of (navigator.getGamepads && navigator.getGamepads()) || [])
      if (p) p.buttons.forEach((b, i) => b.pressed && ((padWas[p.index] = padWas[p.index] || {})["b" + i] = 1));
    SkinNames = makeFest.skins();
    timer = setInterval(poll, 4);
    SYNC.play("game", !0);
    paint();
  };
  const close = () => {
    stopAll();
    clearInterval(timer);
    ["keydown", "keyup"].forEach((n) => window.removeEventListener(n, key, !0));
    const hush = (e) => e.key.length === 1 && (e.preventDefault(), e.stopPropagation());
    window.addEventListener("keydown", hush, !0);
    setTimeout(() => window.removeEventListener("keydown", hush, !0), 1200);
    SYNC.play("game", !1);
    box && box.remove();
    box = null;
    seats = [];
    stage = "";
    root.classList.remove("fest", "room7", "fend", "nolyr");
  };
  return {
    tick: (t, want) => {
      T = t;
      if (want !== on) ((on = want), want ? open() : close());
      if (!on) return;
      seats.forEach((s) => s.fest && s.fest.tick(t, !0));
      // (the show writes its classes anew with every line)
      const c = root.classList;
      c.contains("fest") || c.add("fest");
      c.contains("room7") || c.add("room7");
      c.contains("nolyr") !== (stage === "lobby") && c.toggle("nolyr");
      c.contains("fend") !== (stage === "end") && c.toggle("fend");
      const now = performance.now();
      if (stage === "play" && results && !results.shown && now - results.at > 3500) finish();
      if (stage === "end" && results) {
        // the next song is on: a few seconds more, then the roads are free
        const next = results.key !== songKey() && t.playing;
        results.since = next ? results.since || now : 0;
        const left = next ? 1 - (now - results.since) / 6000 : 1,
          bar = box.querySelector(".rm-left");
        bar && (bar.style.scale = `${next ? Math.max(0, left).toFixed(3) : 0} 1`);
        left <= 0 && shutEnd();
      }
      if (stage === "play") {
        const h = box.querySelector(".rm-hint"),
          r = seats[0] && seats[0].fest && seats[0].fest.run,
          text = !songKey()
            ? "Play a song. The notes come with it"
            : !t.playing
              ? "Paused"
              : r && !r.got && !r.notes.length
                ? "First time with this song: finding its beat"
                : "";
        h && h._t !== text && ((h._t = text), (h.innerHTML = text ? `<span>${text}</span>` : ""));
        const c = box.querySelector(".rm-band");
        if (c && keep.mode === 1) {
          const sum = num(seats.reduce((a, s) => a + ((s.fest && s.fest.run && s.fest.run.score) || 0), 0) + (room.bonus || 0));
          c._t !== sum && ((c._t = sum), (c.innerHTML = `<small>The band</small>${sum}`));
        }
      }
    },
    // a click on one of the roads
    mouse: (e) => {
      if (!on || stage !== "play") return !1;
      const s = seats[Math.floor((e.clientX / innerWidth) * seats.length)];
      return !!(
        s &&
        s.fest &&
        s.dev === "kb" &&
        s.fest.mouse({ clientX: e.clientX - s.box().x, clientY: e.clientY, timeStamp: e.timeStamp })
      );
    },
    off: () => on && ((on = !1), close()),
    get on() {
      return on;
    },
    get stage() {
      return stage;
    },
    get seats() {
      return seats;
    },
    get run() {
      return seats[0] && seats[0].fest ? seats[0].fest.run : null;
    },
    get results() {
      return results;
    },
    opt: keep,
  };
};
