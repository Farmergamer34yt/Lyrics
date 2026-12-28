// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Graphics levels, and Auto, which finds the right one
// ---------- graphics: from a potato to a supercomputer ----------
// Every knob has steps from "runs on anything" to "needs a big graphics card". A level is one row of knobs.
var Gfx = (() => {
  let KNOB = {
      fps: {
        n: "Frame rate",
        l: ["20 per second", "30 per second", "45 per second", "60 per second", "120 per second", "As fast as it goes"],
        v: [20, 30, 45, 60, 120, 0],
      },
      res: {
        n: "Sharpness of the picture",
        l: ["Very soft", "Soft", "Normal", "Sharp", "Full", "Extra sharp"],
        v: [0.2, 0.32, 0.5, 0.75, 1, 1.5],
      },
      pic: { n: "Background pictures", l: ["Plain colors", "Only light ones", "All of them"], v: [0, 1, 2] },
      skip: { n: "Picture moves on", l: ["Every third frame", "Every second frame", "Every frame"], v: [3, 2, 1] },
      post: { n: "Light and film effects", l: ["Off", "Glow", "Glow, lens and grain", "All, with light rays"], v: [0, 1, 2, 3] },
      words: { n: "Word effects", l: ["Simple", "Normal", "Rich"], v: [0, 1, 2] },
      parts: { n: "Sparks and particles", l: ["None", "A few", "Normal", "Lots"], v: [0, 0.4, 1, 2] },
      band: { n: "Band on stage", l: ["Off", "Simple", "Normal", "Full"], v: [0, 1, 2, 3] },
      crowd: { n: "Crowd", l: ["Off", "Small", "Normal", "Huge"], v: [0, 1, 2, 3] },
      land: { n: "Landscapes and rides", l: ["Off", "On"], v: [0, 1] },
      scene: { n: "Scenes and visualizers", l: ["Off", "On"], v: [0, 1] },
      trans: { n: "Changes between pictures", l: ["Simple fade", "All of them"], v: [0, 1] },
      cam: { n: "Camera moves", l: ["Off", "On"], v: [0, 1] },
      glass: { n: "The show behind the menu", l: ["Off", "On"], v: [0, 1] },
      game: { n: "Game road", l: ["Simple", "Normal", "Full"], v: [0, 1, 2] },
    },
    KEYS = Object.keys(KNOB),
    //                 fps res pic skip post words parts band crowd land scene trans cam glass game
    LEVEL = {
      potato: { n: "Potato", d: "Old or very slow computers", k: [1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0] },
      low: { n: "Low", d: "Older laptops", k: [2, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0] },
      medium: { n: "Medium", d: "Most laptops, or to save battery", k: [3, 2, 2, 2, 0, 1, 2, 2, 1, 1, 1, 1, 1, 0, 1] },
      high: { n: "High", d: "Newer computers", k: [3, 3, 2, 2, 1, 2, 2, 2, 2, 1, 1, 1, 1, 1, 2] },
      ultra: { n: "Ultra", d: "Fast graphics", k: [4, 4, 2, 2, 2, 2, 2, 3, 2, 1, 1, 1, 1, 1, 2] },
      extreme: { n: "Extreme", d: "Big graphics cards and supercomputers", k: [5, 5, 2, 2, 3, 2, 3, 3, 3, 1, 1, 1, 1, 1, 2] },
    },
    ORDER = Object.keys(LEVEL),
    // the saved setting: 0 automatic, then in the order they were added over time
    PREF = ["auto", "ultra", "medium", "low", "potato", "high", "extreme", "custom"],
    mem = (() => {
      let m = {};
      try {
        m = JSON.parse(localStorage.getItem("lyr_gfx") || "{}") || {};
      } catch {}
      // up to 7.1 a fast screen could look like a slow computer, and the level went down for it. So Auto starts again from the test
      if (m.v !== 2) ((m.v = 2), m.t && m.t.best != null && (m.a = Object.keys(LEVEL)[m.t.best]), delete m.top, delete m.topAt);
      return m;
    })(),
    keep = () => {
      try {
        localStorage.setItem("lyr_gfx", JSON.stringify(mem));
      } catch {}
    },
    // the most dots the background may have, in millions, for each step of "Sharpness of the picture"
    DOTS = [0.5, 0.9, 2.1, 2.1, 3.7, 8.4],
    // and the drawings on top of it: sparks, band, crowd, scenes, games. On a 4K screen this decides how much work there is.
    // To smooth their edges the browser borrows up to eight times the memory of a drawing, and it keeps 96 or 256 MB of that at
    // most (gpu/config/skia_limits.cc in Chromium). One drawing with 8 million dots is too much already, and then all of it is
    // made again for every picture. So drawings over the whole window have one size, which they can share, below that limit
    DRAW = [0.5, 0.9, 2.1, 2.5, 2.5, 5.5],
    val = (row) => Object.fromEntries(KEYS.map((k, i) => [k, KNOB[k].v[row[i]]])),
    pref = 0,
    battery = false,
    level = "",
    // (the window around the page may know how often the screen changes; otherwise it is measured)
    sys = (Sys && Sys.graphics) || {},
    hz = sys.hz || (mem.t && mem.t.hz) || 60,
    // what runs right now
    api = {
      v: val(LEVEL.medium.k),
      Q: {},
      KNOB,
      KEYS,
      LEVEL,
      ORDER,
      PREF,
      mem,
      level: "medium",
      fps: 0,
      busy: 0,
      scale: 0.5,
      ease: 1, // drawings get this much softer while everything is too much
      pace: 1, // a new picture for every one, every second, every third... one the screen shows
      goal: 60,
      hz,
      log: [], // one entry for every second of the last minutes, for the page in the settings and for a report
      note: "",
      testing: false,
    };

  let autoLevel = () => {
      let i = ORDER.indexOf(mem.a);
      i < 0 && (i = 2);
      battery && (i = Math.min(i, 2));
      return ORDER[i];
    },
    apply = () => {
      let p = PREF[pref] || "auto",
        row = p === "custom" ? mem.c || LEVEL.medium.k : LEVEL[p === "auto" ? autoLevel() : p].k,
        was = level;
      level = p === "auto" ? autoLevel() : p;
      api.level = level;
      api.auto = p === "auto";
      api.v = val(row);
      api.row = row.slice();
      let v = api.v;
      // the lowest step of the picture is where the app may go by itself when a song is too much
      api.Q = {
        res: [Math.max(0.12, v.res * 0.55), v.res],
        cap: v.fps ? 1000 / v.fps : 0,
        lineOnly: v.words === 0,
        fx: v.words > 0,
        low: v.words === 0,
      };
      if (was !== level || !api.scale) api.scale = v.res;
      api.scale = Math.min(v.res, Math.max(api.Q.res[0], api.scale));
      ((api.pace = 1), (paceAt = 0), (before = null), ease());
      api.rev = (api.rev || 0) + 1;
      document.documentElement.dataset.gfx = level;
      let c = document.documentElement.classList;
      KEYS.forEach((k, i) => {
        for (let q = 0; q < 6; q++) c.toggle("g5-" + k + q, row[i] === q);
      });
      slow = fast = 0;
      listeners.forEach((f) => f());
      window.dispatchEvent(new CustomEvent("gfx-set"));
    },
    listeners = new Set(),
    slow = 0,
    fast = 0,
    drawn = 0,
    work = 0,
    since = 0,
    grace = 0,
    lastUp = -1e9,
    ivs = [],
    calmTill = 0,
    lastRaf = 0,
    paceAt = 0,
    paceWait = 6e4,
    before = null, // how fast it was before the picture got softer
    fell = null, // the same for the level
    roof = 9,
    roofTill = 0,
    roofWait = 3e4,
    held = 0,
    ease = () => {
      let k = api.scale / api.v.res;
      api.ease = k > 0.86 ? 1 : k > 0.66 ? 0.85 : 0.7;
    },
    most = (l = DOTS) => l[Math.max(0, KNOB.res.v.indexOf(api.v.res))] * 1e6;

  // how many dots per point a drawing over the whole window gets: what it wants, as long as that is not too many in total
  api.dots = (want = 1) => Math.min(want, Math.sqrt(most(DRAW) / Math.max(1, innerWidth * innerHeight))) * api.ease;

  // how sharp drawings are that are not the picture (rides, scenes, visualizers), in dots per point
  api.cv = () =>
    api.dots(
      Math.min(
        [0.5, 0.6, 0.75, 1, 1.25, 1.75][Math.max(0, KNOB.res.v.indexOf(api.v.res))],
        Math.max(1, window.devicePixelRatio || 1) * (api.v.res >= 1 ? 1.25 : 1),
      ),
    );
  // is it time for the next picture? The screen changes at fixed moments, so only every one, every second, every third...
  // of them can be used. Anything else looks uneven. cap: milliseconds a picture should last at least, 0 for no limit
  api.due = (now, last, cap) => {
    let want = cap ? 1000 / cap : 999,
      n = want >= 50 ? Math.max(api.pace, Math.floor(hz / want + 0.12), 1) : Math.max(api.pace, Math.ceil(hz / want - 0.12));
    api.goal = hz / n;
    return now - last >= ((n - 0.4) * 1000) / hz;
  };
  api.on = (f) => (listeners.add(f), () => listeners.delete(f));
  api.set = (n) => {
    n = n | 0;
    if (n === pref && level) return;
    pref = n;
    grace = performance.now() + 4000;
    apply();
  };
  api.pref = () => pref;
  api.power = (onMains) => {
    if (battery === !onMains) return;
    battery = !onMains;
    if (api.auto) apply();
  };
  api.battery = () => battery;
  api.knob = (k, step) => {
    let row = (api.row || LEVEL.medium.k).slice();
    row[KEYS.indexOf(k)] = Math.max(0, Math.min(KNOB[k].v.length - 1, step));
    mem.c = row;
    keep();
    pref = PREF.indexOf("custom");
    apply();
    return pref;
  };
  // fewer pictures on purpose
  api.calm = (now) => (calmTill = now + 1500);
  // called for every frame the screen shows; ms = how long our own work took, 0 when the frame was left out
  api.tick = (now, ms) => {
    let iv = now - lastRaf;
    if (lastRaf && iv < 60 && ivs.length < 240) ivs.push(iv);
    lastRaf = now;
    if (ms > 0) (drawn++, (work += ms), (api.worst = Math.max(api.worst || 0, ms)));
    if (now - since < 1000) return;
    let sec = (now - since) / 1000,
      fps = drawn / sec;
    if (sec > 2.5) ((fps = 0), (grace = Math.max(grace, now + 3000))); // the window was hidden
    if (ivs.length > 24) {
      // how often the screen changes. The window may have moved to another one. A computer that cannot keep up looks like a
      // slower screen, but then only every second or third change is missed, so half or a third of it does not count
      let l = ivs.sort((a, b) => a - b),
        at = (q) => l[Math.floor(l.length * q)],
        r = Math.round(Math.min(500, 1000 / Math.max(1, at(0.3)))),
        k = hz / r;
      if (
        k < 0.96 ||
        (k > 1.04 && r >= Math.min(48, (sys.hz || 99) * 0.9) && at(0.9) - at(0.1) < 2.5 && Math.abs(k - Math.round(k)) > 0.12)
      )
        hz = r;
    }
    ivs = [];
    api.fps = fps;
    api.busy = drawn ? work / drawn : 0;
    api.hz = hz;
    if (fps && now > calmTill) {
      api.log.push({
        fps: Math.round(fps),
        goal: Math.round(api.goal),
        ms: +api.busy.toFixed(1),
        worst: Math.round(api.worst || 0),
        soft: Math.round((api.scale / api.v.res) * 100),
        level,
        what:
          ((window.__lyr || {}).prefs && [0, 0, "Hit the beat", 0, 0, "Cut the words", "Night ride"][window.__lyr.prefs.party]) || "show",
      });
      api.log.length > 180 && api.log.shift();
    }
    api.worst = 0;
    drawn = work = 0;
    since = now;
    if (!fps || now < grace || api.testing) return ((slow = fast = 0), undefined);
    let r = fps / Math.max(10, api.goal),
      calm = now < calmTill,
      [lo, hi] = api.Q.res;
    if (r < 0.86) ((slow += r < 0.6 ? 2 : 1), (fast = 0));
    else if (r > 0.95 && !calm) (fast++, (slow = Math.max(0, slow - 1)));
    // first fewer pictures on a fast screen, as long as there are about 60: that keeps everything sharp and is steadier
    if (slow >= 2 && !calm && hz / (Math.round(hz / api.goal) + 1) > 55)
      ((api.pace = Math.round(hz / api.goal) + 1),
        (paceAt = now),
        (paceWait = Math.min(9e5, paceWait * 2)),
        (slow = 0),
        (grace = now + 1000));
    // then everything that is drawn gets softer
    else if (slow >= 2 && api.scale > lo + 0.01 && !(api.stuck > now)) {
      before = before || { fps, scale: api.scale };
      // (and it does not come back to what was too much for a while, or it would go up and down all the time)
      ((roof = api.scale * 0.96), (roofTill = now + (roofWait = Math.min(6e5, roofWait * 2))));
      ((api.scale = Math.max(lo, api.scale * (r < 0.5 ? 0.7 : 0.84))), (slow = 1), (grace = now + 1000), ease());
    } else if (slow >= 3 && before && fps < before.fps * 1.1) {
      // that did not help at all, so it is not the picture. Then it may as well be sharp
      ((api.scale = before.scale), (before = null), (api.stuck = now + 12e4), (slow = 3), (grace = now + 1000), ease());
    } else if (slow >= 6 && api.auto && !battery && !(held > now)) {
      let i = ORDER.indexOf(level);
      if (i < 2 && fell && fps < fell.fps * 1.1) {
        // far down and still no faster: back to where it was, and it stays there for a while
        mem.a = fell.level;
        delete mem.top;
        keep();
        ((held = now + 18e5), (api.stuck = now + 18e5), (fell = null), (grace = now + 3000));
        apply();
      } else if (i > 0) {
        fell = fell || { fps, level };
        mem.a = ORDER[i - 1];
        mem.top = i - 1;
        mem.topAt = Date.now();
        keep();
        grace = now + 5000;
        apply();
        api.note = "Graphics went down to " + LEVEL[level].n.toLowerCase() + " to keep things smooth";
        window.dispatchEvent(new CustomEvent("gfx-note"));
      }
    }
    let up = now < roofTill ? Math.min(hi, roof) : hi;
    if (fast >= 5) fell = null;
    if (fast >= 5 && api.scale < up - 0.01) ((api.scale = Math.min(up, api.scale * 1.12)), (fast = 2), (before = null), ease());
    // every now and then another try with all the pictures the screen can show
    else if (fast >= 20 && api.pace > 1 && now - paceAt > paceWait) ((api.pace = 1), (fast = 0), (grace = now + 1000));
    else if (fast >= 90 && api.auto && !battery && now - lastUp > 6e5) {
      // a minute and a half without trouble: try the next level, unless it was too much lately
      let i = ORDER.indexOf(level),
        best = (mem.t && mem.t.best) || 0,
        most = mem.top != null && Date.now() - (mem.topAt || 0) < 12096e5 ? mem.top : 5;
      // (one more than the test said, but the two highest only when the test found room for them)
      if (i < Math.min(most, Math.max(best, Math.min(best + 1, 3))))
        ((mem.a = ORDER[i + 1]), keep(), (lastUp = now), (grace = now + 4000), apply());
      fast = 0;
    }
  };

  // ---- the test: how much picture the graphics chip paints and how fast the rest of the computer draws
  let REF = `
vec3 S(vec2 u){ vec2 p=u*1.7; float n=fb(p+T*.1), m=fb(p*1.3+vec2(n*2.,T*.07)); float k=fb(p+vec2(m*1.8,n)); vec3 o=mix(a*.2,b,k)*n*1.6; for(int i=0;i<6;i++){ float f=float(i); o+=pal(f/6.+T*.02)*.006/(.02+abs(u.y-sin(u.x*2.+f+T)*.4)); } return o; }`;
  let SOFT = /swiftshader|llvmpipe|softpipe|software|basic render/i;
  // the name of the graphics chip that draws the page
  api.chip = () => {
    try {
      let gl = document.createElement("canvas").getContext("webgl"),
        x = gl.getExtension("WEBGL_debug_renderer_info"),
        n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
      (x = gl.getExtension("WEBGL_lose_context")) && x.loseContext();
      return n.slice(0, 90);
    } catch {
      return "";
    }
  };
  // what keeps this computer from being fast, when it is something that can be put right: { t, how }
  api.trouble = () => {
    let t = mem.t || {},
      n = chipInfo(t.name),
      win = Sys.name === "windows",
      cards = (sys.cards || []).slice().sort((a, b) => b[1] - a[1]),
      used = cards.find((c) => t.name && t.name.includes(c[0])),
      best = cards[0];
    let e = Engine.trouble();
    if (e) return e;
    if (t.at && !Engine.info() && (!t.thr || SOFT.test(t.name || "")))
      return {
        t: "The graphics card is not used. The processor draws everything, and that is slow at any size.",
        how: win
          ? "Install the newest driver for your graphics card and start the computer again. Over a remote desktop the card cannot be used."
          : Sys === WebPlayer
            ? "Switch on hardware acceleration in the settings of your browser and start it again."
            : "Install the driver for your graphics card and start the computer again.",
      };
    if (used && best !== used && best[1] > 1500 && best[1] > used[1] * 2)
      return {
        t: `This computer has two graphics cards, and the slower one is used: ${n} instead of ${best[0]}.`,
        how: "In the settings of Windows, open System, Display, Graphics. Add msedgewebview2.exe, choose High performance, and start Lyrics again.",
      };
    if ((sys.hz || t.raw || 60) < 48)
      return {
        t: `This screen only shows ${sys.hz || t.raw} pictures per second, so nothing can look smoother than that.`,
        how: win
          ? "In the settings of Windows, open System, Display, Advanced display, and choose 60 Hz or more. If it is not in the list, the cable or the plug is too slow for this size."
          : "Choose 60 Hz or more in the settings of the screen. If it is not in the list, the cable or the plug is too slow for this size.",
      };
    if (api.stuck > performance.now())
      return {
        t: "Softer pictures did not make it faster, so something else keeps this computer busy.",
        how: "Close other programs that work hard. If that does not help, take a lower level.",
      };
    return null;
  };
  let gpu = () => {
      let cv = document.createElement("canvas"),
        w = 480,
        h = 270;
      cv.width = w;
      cv.height = h;
      let gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
      if (!gl) return { thr: 0, name: "" };
      let name = "";
      try {
        let x = gl.getExtension("WEBGL_debug_renderer_info");
        name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "");
      } catch {}
      let mk = (t, s) => {
          let o = gl.createShader(t);
          return (gl.shaderSource(o, s), gl.compileShader(o), o);
        },
        p = gl.createProgram();
      (gl.attachShader(p, mk(gl.VERTEX_SHADER, "attribute vec2 v; void main(){ gl_Position=vec4(v,0.,1.); }")),
        gl.attachShader(p, mk(gl.FRAGMENT_SHADER, "#define LF 0.\n" + GenLib + REF + GenEnd)),
        gl.linkProgram(p));
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return { thr: 0, name };
      (gl.useProgram(p),
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()),
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW));
      let at = gl.getAttribLocation(p, "v");
      (gl.enableVertexAttribArray(at), gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0), gl.viewport(0, 0, w, h));
      let u = (n) => gl.getUniformLocation(p, n),
        one = new Uint8Array(4),
        run = (k) => {
          let t0 = performance.now();
          for (let i = 0; i < k; i++) (gl.uniform1f(u("T"), i * 0.37 + k), gl.drawArrays(gl.TRIANGLES, 0, 3));
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
          return performance.now() - t0;
        };
      (gl.uniform2f(u("R"), w, h),
        gl.uniform3f(u("a"), 1, 0.3, 0.6),
        gl.uniform3f(u("b"), 0.3, 0.6, 1),
        gl.uniform3f(u("c"), 1, 0.8, 0.3),
        gl.uniform3f(u("P"), 0, 0, 9));
      run(1);
      let k = 1,
        ms = run(1);
      while (ms < 26 && k < 4096) ((k *= ms < 4 ? 4 : 2), (ms = run(k)));
      let x = gl.getExtension("WEBGL_lose_context");
      x && x.loseContext();
      return { thr: (k * w * h) / 1e6 / Math.max(0.5, ms), name };
    },
    cpu = () => {
      let cv = document.createElement("canvas"),
        g = ((cv.width = 640), (cv.height = 360), cv.getContext("2d")),
        t0 = performance.now(),
        k = 0;
      while (performance.now() - t0 < 30 && k < 400) {
        for (let i = 0; i < 24; i++) {
          g.fillStyle = `hsl(${i * 15},80%,60%)`;
          g.beginPath();
          g.arc((i * 97) % 640, (i * 53) % 360, 30, 0, 6.3);
          g.fill();
        }
        let a = 0;
        for (let i = 0; i < 6e4; i++) a += Math.sin(i * 0.31) * Math.sqrt(i);
        window.__none5 = a;
        k++;
      }
      g.getImageData(0, 0, 1, 1);
      return (performance.now() - t0) / k; // ms for one portion of everyday work
    };
  // how long one frame of a level would take on this computer, in ms: [graphics, everything else]
  let POST = [0, 0.5, 0.62, 1.25],
    LOAD = { potato: 2.2, low: 4, medium: 5.5, high: 7, ultra: 8.5, extreme: 11 };
  api.guess = (lv, t = mem.t || {}, w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1) => {
    let v = val(LEVEL[lv].k),
      area = (w * h) / 1e6,
      heavy = v.pic === 2 ? 1.5 : 0.7,
      screen = area * dpr * dpr,
      dots = DOTS[KNOB.res.v.indexOf(v.res)],
      px =
        (Math.min(dots, area * v.res * v.res) * heavy) / v.skip +
        Math.min(Math.max(dots, 2.1), v.post > 1 ? screen : area) * POST[v.post] * 0.3 +
        Math.min(DRAW[KNOB.res.v.indexOf(v.res)], screen) * 0.06 * (v.band + v.scene + v.land) +
        screen * (0.12 + 0.06 * v.words);
    return [t.thr ? px / t.thr : 1e4, (t.cpu || 1) * LOAD[lv]];
  };
  // share of a frame the graphics may take, and how fast the chip has to be at least
  let ROOM = { potato: 9, low: 0.5, medium: 0.5, high: 0.42, ultra: 0.3, extreme: 0.14 },
    LEAST = { ultra: 1.2, extreme: 8 };
  api.pick = (t) => {
    let best = "potato";
    // no graphics chip at all: the processor draws every dot
    if (!t.thr || SOFT.test(t.name || "")) return best;
    for (let lv of ORDER) {
      let v = val(LEVEL[lv].k),
        [a, b] = api.guess(lv, t),
        room = 1000 / Math.min(v.fps || 60, 60);
      if (lv === "potato" || (a < room * ROOM[lv] && b < room * 0.62 && a + b < room * 0.86 && t.thr >= (LEAST[lv] || 0))) best = lv;
      else break;
    }
    return best;
  };
  api.test = async () => {
    if (api.testing) return mem.t;
    api.testing = true;
    listeners.forEach((f) => f());
    let wait = (ms) => new Promise((r) => setTimeout(r, ms));
    await wait(60);
    // how often the screen changes
    let iv = [];
    await new Promise((r) => {
      let t0 = 0,
        n = 0,
        f = (t) => {
          t0 && iv.push(t - t0);
          t0 = t;
          ++n < 26 && !document.hidden ? requestAnimationFrame(f) : r();
        };
      requestAnimationFrame(f);
      setTimeout(r, 1600);
    });
    iv.sort((a, b) => a - b);
    let g = { thr: 0, name: "" },
      c = 1;
    try {
      g = gpu();
      await wait(40);
      let g2 = gpu();
      g2.thr > g.thr && (g = g2);
    } catch {}
    await wait(40);
    try {
      c = cpu();
    } catch {}
    let t = {
      thr: +g.thr.toFixed(4),
      cpu: +c.toFixed(3),
      hz: iv.length > 8 && iv[4] > 3 ? Math.round(1000 / iv[Math.floor(iv.length * 0.35)]) : 60,
      name: g.name.slice(0, 90),
      at: Date.now(),
      by: Engine.stamp(),
      cores: navigator.hardwareConcurrency || 0,
    };
    // some screens report half their speed while the computer is busy starting
    t.raw = t.hz;
    t.hz = sys.hz || (t.hz < 45 ? 60 : t.hz);
    let lv = api.pick(t);
    t.best = ORDER.indexOf(lv);
    mem.t = t;
    mem.a = lv;
    delete mem.top;
    delete mem.topAt;
    keep();
    hz = t.hz;
    api.testing = false;
    grace = performance.now() + 5000;
    apply();
    return t;
  };
  // the size the background picture is drawn at. Pictures that are a lot of work are drawn a little softer, and so are
  // both of them while one turns into the next
  api.size = (style, old) => {
    let k = (StyleCost[style] || 1) + (old ? StyleCost[old] || 1 : 0),
      w = innerWidth,
      h = innerHeight,
      s =
        api.scale *
        Math.min(1, Math.sqrt(most() / (w * h * api.v.res * api.v.res))) *
        (api.v.res < 1.2 ? Math.min(1, Math.sqrt(1.9 / Math.max(0.4, k))) : 1);
    return [Math.max(32, Math.round((w * s) / 4) * 4), Math.max(18, Math.round((h * s) / 4) * 4)];
  };
  // the size of the finished picture with its light effects: as sharp as the screen, unless that is too many dots
  api.film = () => {
    let w = innerWidth,
      h = innerHeight,
      q = Math.min(
        api.v.post > 1 ? devicePixelRatio || 1 : 1,
        3840 / Math.max(w, 1),
        api.v.res < 1 ? 1 : 2,
        Math.sqrt(Math.max(most(), 2.1e6) / Math.max(1, w * h)),
      );
    return [Math.round(w * q), Math.round(h * q)];
  };
  return api;
})();
