// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// How letters ride on things: tow bars, carriages, wings
// ---------- vehicles that pull the whole lyric line ----------
// w/h are in vh. "x" drives across, "up" launches, "beam" hovers over the words.
var Rigs = {
  carR: { w: 46, ar: 150 / 440, mode: "x", road: 1, dust: 1 },
  carF: { w: 58, ar: 126 / 460, mode: "x", road: 1, dust: 1, fast: 1, look: "lux" },
  carS: { w: 30, ar: 210 / 250, mode: "x", road: 1, silly: 1 },
  moto: { w: 32, ar: 190 / 270, mode: "x", road: 1, dust: 1, fast: 1, wheelie: 1 },
  loco: { w: 38, ar: 190 / 330, mode: "x", rail: 1, steam: 1, look: "wagon" },
  jet: { w: 46, ar: 150 / 420, mode: "x", air: 1, look: "banner" },
  heli: { w: 36, ar: 170 / 360, mode: "x", air: 1, look: "banner" },
  yacht: { w: 48, ar: 190 / 400, mode: "x", sea: 1 },
  rocket: { w: 15, ar: 2, mode: "up" },
  ufo: { w: 44, ar: 130 / 320, mode: "beam" },
};
var measure = document.createElement("canvas").getContext("2d");
// dark brand colours (Rolls, Maybach...) stay dark on the car but the words need to be readable
var legible = (c) => {
  let n = parseInt(
    String(c)
      .replace("#", "")
      .replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3"),
    16,
  );
  if (!/^#/.test(c) || isNaN(n)) return c;
  let p = [n >> 16, (n >> 8) & 255, n & 255],
    l = (0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]) / 255,
    k = l < 0.5 ? 0.62 - l * 0.7 : 0;
  return `rgb(${p.map((v) => Math.round(v + (255 - v) * k)).join(",")})`;
};
// break words into n rows of roughly equal width
var splitRows = (ws, n) => {
  let total = ws.reduce((s, w) => s + w.em, 0),
    rows = [[]],
    run = 0;
  ws.forEach((w) => {
    if (rows.length < n && rows[rows.length - 1].length && run + w.em / 2 > (total * rows.length) / n) rows.push([]);
    rows[rows.length - 1].push(w);
    run += w.em;
  });
  return rows;
};
// every word of the sung line, even when the show is displaying it three words at a time
var wholeLine = (lines, i) => {
  let id = lines[i].ln,
    s = i,
    e = i;
  while (s > 0 && lines[s - 1].ln === id && lines[s - 1].words.length) s--;
  while (e + 1 < lines.length && lines[e + 1].ln === id && lines[e + 1].words.length) e++;
  let words = [];
  for (let k = s; k <= e; k++) words.push(...lines[k].words);
  return { words, next: e + 1 };
};
var outQuint = (p) => 1 - Math.pow(1 - p, 5);
var outBack = (p) => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
var makeTow = (root) => {
  let cur = null,
    gone = [],
    api = {},
    release = () => {
      if (!root.classList.contains("taken")) return;
      // the last few words of the towed line are still in the normal view: don't flash them on the way out
      root.querySelectorAll(".shot.out").forEach((n) => (n.style.visibility = "hidden"));
      root.classList.remove("taken");
    },
    stop = () => {
      gone.forEach((c) => c.el.remove());
      gone = [];
      if (!cur) return;
      cur.el.remove();
      release();
      cur = null;
    };
  api.busy = () => !!cur;
  api.stop = stop;
  api.start = (kind, color, lines, idx, re, loose, font) => {
    let R = Rigs[kind];
    if (!R) return !1;
    if (cur && (cur.kind === kind || cur.out)) {
      cur.out || api.honk();
      return !1;
    }
    let groups = [],
      line = lines[idx];
    if (line && line.words.length) {
      let one = wholeLine(lines, idx);
      groups.push(one.words);
      let last = one.words[one.words.length - 1],
        nx = lines[one.next];
      // called out at the very end of a line: hitch the next line on too, so nothing goes missing
      if (last.b - re < 1.5 && nx && nx.words.length && nx.t - last.b < 2.5) groups.push(wholeLine(lines, one.next).words);
    } else groups.push((loose || []).map((s, i) => ({ s, a: re + 0.4 + i * 0.35, b: re + 0.75 + i * 0.35 })));
    if (!groups[0].length) return !1;
    let W = innerWidth,
      H = innerHeight,
      vh = H / 100,
      fam = font || "Futura, -apple-system, system-ui, sans-serif";
    measure.font = `900 100px ${fam}`;
    let caps = R.look !== "lux",
      G = groups.map((g) =>
        g.map((w) => {
          let s = caps ? w.s.toUpperCase() : w.s;
          return { s, a: w.a, b: w.b, em: measure.measureText(s).width / 100 + (R.look === "wagon" ? 1.05 : 0.36) };
        }),
      ),
      vw = Math.min(R.w * vh, W * (R.mode === "x" ? 0.34 : 0.5)),
      vhgt = vw * R.ar,
      rows,
      fs = 0,
      width = (r) => r.reduce((s, w) => s + w.em, 0);
    // more rows only when they buy bigger words
    for (let n = 1; n <= 4; n++) {
      let t = G.flatMap((g) => splitRows(g, n)),
        room = R.mode === "x" ? W * 0.95 - vw - 4 * vh : W * (R.mode === "beam" ? 0.62 : 0.8),
        f = Math.min(
          (R.mode === "x" ? 9 : 8.5) * vh,
          room / Math.max(...t.map(width)),
          ((R.mode === "x" ? 36 : 42) * vh) / (t.length * 1.25),
        );
      if (f > fs * 1.12) ((fs = f), (rows = t));
    }
    let el = document.createElement("div");
    el.className = `tow tow-${kind} tl-${R.look || "bold"}`;
    el.style.setProperty("--car", color || "var(--a)");
    el.style.setProperty("--ct", color ? legible(color) : "var(--a)");
    el.innerHTML =
      (R.road || R.rail
        ? `<div class="troad ${R.rail ? "rail" : ""}"><i></i></div>`
        : R.sea
          ? '<div class="tsea"><i></i><i></i></div>'
          : "") +
      (R.mode === "beam" ? '<div class="tbeam"></div>' : "") +
      (R.mode === "x" ? '<svg class="ropes"></svg>' : "") +
      `<div class="veh" style="width:${vw}px;height:${vhgt}px">${Art[kind]()}</div>`;
    let ropes = el.querySelector(".ropes"),
      longest = Math.max(...rows.map(width)) * fs,
      words = [];
    rows.forEach((row, ri) => {
      let acc = 0,
        rw = width(row) * fs,
        order = R.mode === "x" ? row.slice().reverse() : row;
      order.forEach((w, k) => {
        let s = document.createElement("span");
        s.className = "tw";
        s.textContent = w.s;
        s.style.cssText = `font-family:${fam.replace(/"/g, "'")};font-size:${fs}px`;
        el.appendChild(s);
        let px = w.em * fs;
        words.push({
          el: s,
          a: w.a,
          b: w.b,
          k,
          ri,
          w: px,
          d: acc + px / 2,
          cx: -rw / 2 + acc + px / 2,
          x: null,
          y: null,
          st: "",
        });
        acc += px;
      });
      if (ropes) ropes.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
    });
    if (cur) {
      // a different ride got named: it takes over the line while the first one speeds off
      ((cur.out = cur.t), cur.el.classList.add("bye", "handoff"), gone.push(cur));
    }
    root.querySelector(".cam").after(el);
    root.classList.add("taken");
    let last = Math.max(...words.map((w) => w.b));
    cur = {
      el,
      R,
      kind,
      rows,
      words,
      fs,
      vw,
      vhgt,
      longest,
      ropes: ropes ? [...ropes.children] : [],
      veh: el.querySelector(".veh"),
      wheels: [...el.querySelectorAll(".wh")],
      road: el.querySelector(".troad i"),
      t: 0,
      out: 0,
      X: null,
      v: 0,
      dist: 0,
      hop: 0,
      hopV: 0,
      puff: 0,
      stopAt: Math.max(re + 1.7, Math.min(re + 8, last + 0.05)),
      re0: re,
    };
    cur.wheels.forEach((w) => {
      w.style.transformOrigin = `${w.dataset.x}px ${w.dataset.y}px`;
    });
    return !0;
  };
  api.honk = () => {
    if (!cur) return;
    cur.hopV = -90;
    let b = document.createElement("div");
    b.className = "thonk";
    b.textContent =
      { loco: "CHOO CHOO!", ufo: "✨ beep boop", yacht: "HOOONK", heli: "WOP WOP", jet: "WHOOSH", rocket: "GO GO GO" }[cur.kind] ||
      (cur.R.silly ? "HONK HONK!" : "BEEP BEEP!");
    cur.veh.appendChild(b);
    setTimeout(() => b.remove(), 900);
  };
  api.hit = (x, y) => {
    if (!cur) return !1;
    let b = cur.veh.getBoundingClientRect();
    return x > b.left && x < b.right && y > b.top && y < b.bottom;
  };
  // called every frame. beat is 0..1, puffAt(x, y, colour, size) drops a smoke puff on the particle canvas
  api.tick = (...args) => {
    gone.slice().forEach((c) => step(c, ...args));
    cur && step(cur, ...args);
  };
  let step = (c, dt, re, beat, playing, puffAt) => {
    // seeking away from the line: drive off instead of hanging around
    if (Math.abs(re - (c.re || re)) > 2.5) c.stopAt = 0;
    c.re = re;
    c.t += dt;
    let R = c.R,
      W = innerWidth,
      H = innerHeight,
      vh = H / 100,
      leaveDur = R.fast ? 0.85 : 1.05;
    if (!c.out && re >= c.stopAt && c.t > 1.2) ((c.out = c.t), c.el.classList.add("bye"));
    let pin = Math.min(1, c.t / 1.15),
      pout = c.out ? Math.min(1, (c.t - c.out) / leaveDur) : 0;
    if (c === cur && pout > 0.45) release();
    if (pout >= 1) {
      c.el.remove();
      if (c === cur) cur = null;
      else gone = gone.filter((x) => x !== c);
      return;
    }
    c.hopV += 420 * dt;
    c.hop = Math.min(0, c.hop + c.hopV * dt);
    if (c.hop === 0 && c.hopV > 0) c.hopV = 0;
    let bob = c.hop * vh * 0.06 - beat * 0.5 * vh;
    if (R.mode === "x") {
      let full = c.vw + 4 * vh + c.longest,
        rest = W / 2 + full / 2,
        drift = Math.min(1, c.t / 6) * W * 0.012,
        X = -vh * 6 + (rest + vh * 6) * outQuint(pin) + drift + Math.pow(pout, 2) * (full + W * 0.35);
      if (c.X == null) c.X = X;
      let v = (X - c.X) / Math.max(dt, 0.001);
      c.dv = (c.dv || 0) * 0.85 + (v - c.v) * 0.15;
      c.v = v;
      c.X = X;
      // the road keeps rolling under a car that is holding its spot on screen
      c.dist += v * dt + (R.air ? 0 : W * (R.fast ? 0.75 : 0.45) * dt * (playing ? 1 : 0));
      let lineY = R.air ? H * 0.42 + Math.sin(c.t * 1.7) * 1.2 * vh : H * 0.52,
        ground = R.air ? 0 : lineY + Math.max(c.vhgt * 0.5, (c.rows.length * c.fs * 1.25) / 2 + 1.5 * vh),
        top = R.air ? lineY - c.vhgt * 0.6 : ground - c.vhgt * 0.97,
        hitchY = R.air ? lineY : Math.max(top + c.vhgt * 0.6, lineY),
        tilt = Math.max(-5, Math.min(5, -c.dv * 0.004)) + (R.air || R.sea ? Math.sin(c.t * 1.9) * 2 : 0),
        wheel = R.wheelie ? -20 * Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, c.t - 1.2) * 1.5))) - pout * 14 : 0,
        wob = R.silly ? Math.sin(c.t * 17) * 3 : 0,
        scale = c.vw / (+c.veh.firstElementChild.viewBox.baseVal.width || 1);
      c.veh.style.transformOrigin = R.wheelie ? "21% 76%" : "50% 92%";
      c.veh.style.transform = `translate3d(${(X - c.vw).toFixed(1)}px,${(top + bob + (R.silly ? -Math.abs(Math.sin(c.t * 8.5)) * 1.4 * vh : 0)).toFixed(1)}px,0) rotate(${(tilt + wheel + wob).toFixed(2)}deg)`;
      c.wheels.forEach((w) => {
        w.style.transform = `rotate(${((c.dist / (w.dataset.r * scale)) * 57.3) % 360}deg)`;
      });
      if (c.road) {
        c.road.parentNode.style.top = ground - 1.4 * vh + "px";
        c.road.style.transform = `translate3d(${(-(c.dist % (R.rail ? 5 * vh : 18 * vh))).toFixed(1)}px,0,0)`;
      } else if (R.sea) c.el.firstChild.style.top = ground - 3 * vh + "px";
      let hitchX = X - c.vw * (R.air && c.kind === "jet" ? 0.95 : 0.97),
        paths = c.rows.map(() => ""),
        ends = [];
      c.words.forEach((w) => {
        let tx = hitchX - 4 * vh - w.d,
          rate = 1 - Math.exp(-dt * (15 / (1 + w.k * 0.22)));
        // the first frames teleport with the car, afterwards each word chases it and the chain stretches
        w.x = w.x == null ? tx : w.x + (tx - w.x) * rate;
        let ph = c.t * (R.air ? 5 : 4) - w.k * 0.62 - w.ri,
          amp = (R.air ? 1.1 : R.sea ? 0.9 : 0.32) * vh * (1 + Math.min(2, Math.abs(v) / W)) * (0.4 + w.k * 0.12),
          y = lineY + (w.ri - (c.rows.length - 1) / 2) * c.fs * 1.25 + Math.sin(ph) * amp + bob * 0.5,
          rot = Math.cos(ph) * (R.air ? 2.6 : 1.1) * (0.4 + w.k * 0.12);
        if (R.silly) ((y -= Math.abs(Math.sin(c.t * 8.5 - w.k * 0.7)) * 1.6 * vh), (rot += Math.sin(c.t * 8.5 - w.k) * 5));
        w.y = y;
        place(w, re, w.x, y, rot);
        let e = ends[w.ri] || (ends[w.ri] = { x: hitchX, y: hitchY });
        let r = w.x + w.w / 2 - c.fs * 0.14,
          sag = Math.max(0, 1 - Math.abs(v) / W) * 1.2 * vh;
        if (e.x - r > 2)
          paths[w.ri] +=
            `M${e.x.toFixed(1)} ${e.y.toFixed(1)}Q${((e.x + r) / 2).toFixed(1)} ${((e.y + y) / 2 + sag).toFixed(1)} ${r.toFixed(1)} ${y.toFixed(1)}`;
        ends[w.ri] = { x: w.x - w.w / 2 + c.fs * 0.14, y };
      });
      c.ropes.forEach((p, i) => p.setAttribute("d", paths[i] || "M0 0"));
      c.puff += dt * (R.steam ? 9 : (R.dust ? 7 : 3) + (pout > 0 || pin < 0.6 ? 26 : 0));
      while (c.puff > 1) {
        c.puff--;
        R.steam
          ? puffAt(X - c.vw * 0.17, top + c.vhgt * 0.12, "255,255,255", 2.6 * vh)
          : R.sea
            ? puffAt(X - c.vw * 0.94, ground - 2 * vh, "190,225,255", 1.8 * vh)
            : puffAt(X - c.vw * (R.air ? 0.92 : 0.9), top + c.vhgt * (R.air ? 0.4 : 0.86), "205,210,225", 1.7 * vh);
      }
    } else if (R.mode === "up") {
      let rowsH = c.rows.length * c.fs * 1.25,
        total = c.vhgt + rowsH,
        hold = H / 2 - total / 2 - Math.min(1, c.t / 6) * 2 * vh,
        Y = hold + (H * 1.05 - hold) * (1 - outQuint(Math.min(1, c.t / 1.3))) - Math.pow(pout, 2.6) * (total + H),
        jx = Math.sin(c.t * 31) * 0.18 * vh * (1 + pout * 5);
      c.veh.style.transform = `translate3d(${(W / 2 - c.vw / 2 + jx).toFixed(1)}px,${(Y + bob).toFixed(1)}px,0) rotate(${(Math.sin(c.t * 1.3) * 1.6).toFixed(2)}deg)`;
      c.words.forEach((w) => {
        let ty = Y + c.vhgt + w.ri * c.fs * 1.25 + c.fs * 0.6,
          rate = 1 - Math.exp(-dt * (13 / (1 + w.ri * 0.4)));
        w.y = w.y == null ? ty : w.y + (ty - w.y) * rate;
        place(w, re, W / 2 + w.cx + Math.sin(c.t * 2.4 - w.ri * 0.8) * 0.7 * vh, w.y, Math.sin(c.t * 2.4 - w.k) * 1.4);
      });
      c.puff += dt * (pout > 0 || pin < 0.8 ? 70 : 20);
      while (c.puff > 1) {
        c.puff--;
        puffAt(W / 2 + (Math.random() - 0.5) * c.vw, Y + c.vhgt * 0.92, Math.random() < 0.3 ? "255,170,80" : "225,225,235", 2.2 * vh);
      }
    } else {
      let come = outBack(Math.min(1, c.t / 1.1)),
        zip = Math.pow(Math.max(0, pout - 0.42) / 0.58, 2.2),
        ux = W / 2 + Math.sin(c.t * 1.1) * 3 * vh - (1 - come) * W * 0.5 + zip * W * 0.9,
        uy = 13 * vh + Math.sin(c.t * 2.1) * 1.1 * vh - (1 - come) * 30 * vh - zip * 60 * vh,
        suck = Math.min(1, pout / 0.42),
        mouth = uy + c.vhgt * 0.82,
        beam = c.el.querySelector(".tbeam");
      c.veh.style.transform = `translate3d(${(ux - c.vw / 2).toFixed(1)}px,${(uy + bob).toFixed(1)}px,0) rotate(${(Math.sin(c.t * 1.6) * 3 + zip * 18).toFixed(2)}deg)`;
      beam.style.transform = `translate3d(${ux.toFixed(1)}px,${mouth.toFixed(1)}px,0) translateX(-50%)`;
      beam.style.opacity = Math.max(0, Math.min(1, (c.t - 0.55) * 2.5)) * (1 - suck) * (0.8 + Math.sin(c.t * 23) * 0.08);
      c.words.forEach((w) => {
        let grow = outQuint(Math.max(0, Math.min(1, (c.t - 0.35 - w.ri * 0.08) / 0.8))),
          s = Math.max(0, Math.min(1, suck * 1.5 - w.ri * 0.15)),
          ease = s * s,
          x = W / 2 + w.cx + Math.sin(c.t * 1.8 + w.k) * 0.9 * vh,
          y = mouth + 13 * vh + w.ri * c.fs * 1.3 + (1 - grow) * 26 * vh + Math.sin(c.t * 2.2 + w.k * 1.1 + w.ri) * 1.1 * vh;
        place(
          w,
          re,
          x + (ux - x) * ease,
          y + (mouth - y) * ease,
          Math.sin(c.t * 1.7 + w.k) * 3 + ease * 160,
          (1 - ease) * (0.4 + 0.6 * grow),
          grow,
        );
      });
    }
  };
  let place = (w, re, x, y, rot, sc = 1, op = 1) => {
    let st = re >= w.b ? "sung" : re >= w.a - 0.08 ? "now" : "";
    if (st !== w.st) ((w.st = st), (w.el.dataset.s = st));
    // pop is a spring so words swell when sung instead of switching size
    w.pop = (w.pop || 0) + ((st === "now" ? 1 : 0) - (w.pop || 0)) * 0.2;
    w.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${rot.toFixed(2)}deg) scale(${(sc * (1 + w.pop * 0.13)).toFixed(3)})`;
    if (op !== 1 || w.op) ((w.op = 1), (w.el.style.opacity = op));
  };
  return api;
};
// keeps the previous scene on screen while the next one arrives, so scenes overlap instead of cutting
var Keep = ({ id, ms = 900, fx = "soft", children }) => {
  let ref = React.useRef({ cur: null, old: [], n: 0 }),
    [, bump] = React.useState(0),
    s = ref.current;
  if (!s.cur || s.cur.id !== id) {
    if (s.cur && s.cur.el) s.old = s.old.slice(-1).concat(Object.assign({}, s.cur, { out: 1, fx }));
    s.cur = { id, key: ++s.n, el: children, fx, first: s.n === 1 };
  } else s.cur.el = children;
  React.useEffect(() => {
    if (!s.old.length) return;
    let t = setTimeout(() => {
      ((s.old = []), bump((n) => n + 1));
    }, ms);
    return () => clearTimeout(t);
  }, [id]);
  return React.createElement(
    React.Fragment,
    null,
    [s.cur]
      .concat(s.old)
      .filter((x) => x.el)
      .map((x) =>
        React.createElement(
          "div",
          {
            key: x.key,
            className: `xf ${x.out ? "xo" : "xi"} ${x.first ? "x0" : ""} x-${x.fx}`,
            style: { "--ms": ms + "ms" },
          },
          x.el,
        ),
      ),
  );
};
