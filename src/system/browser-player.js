// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The browser version: plays files and playlists, or listens to another tab or the microphone, when there is no app window around the page
// ---------- the app by itself in a browser: its own player and its own ears ----------
// Used when no shell is around the page. Three places the music can come from:
// song files on this device, the sound of another tab (or of the whole computer), and the microphone.
var WebPlayer = (() => {
  let AC = window.AudioContext || window.webkitAudioContext,
    ac = null,
    tap = null,
    deck = null, // the player for files
    wire = null, // from the player into the tap
    list = [],
    at = -1,
    live = null, // { kind, stream, node, t, a, c, d, on, pos, from, quiet }
    words = {}, // lyrics files that came along with the songs
    info = "",
    secs = () => performance.now() / 1000,
    changed = () => window.dispatchEvent(new CustomEvent("players"));

  // ---- the last minutes of sound, in memory only
  let rate = 48000,
    parts = [],
    base = 0,
    end = 0,
    marks = [],
    drift = null,
    // eight minutes, or five where memory is short
    keep = (navigator.deviceMemory || 8) < 4 ? 300 : 480,
    timeOf = (f) => {
      let m = marks[0];
      for (let k of marks) if (k[0] <= f) m = k;
      return m ? m[1] + (f - m[0]) / rate : 0;
    },
    frameOf = (t) => {
      let i = marks.length - 1;
      while (i >= 0 && marks[i][1] > t) i--;
      if (i < 0) return base;
      return Math.max(base, Math.min(i + 1 < marks.length ? marks[i + 1][0] : end, marks[i][0] + Math.floor((t - marks[i][1]) * rate)));
    },
    dropTo = (f) => {
      f = Math.min(Math.max(f, base), end);
      if (f <= base) return;
      let t = timeOf(f);
      while (parts.length && parts[0].f + parts[0].d.length / 2 <= f) parts.shift();
      if (parts.length && parts[0].f < f) parts[0] = { f, d: parts[0].d.slice((f - parts[0].f) * 2) };
      base = f;
      marks = [[f, t]].concat(marks.filter((m) => m[0] > f));
    },
    // one block of sound: left, right, and when its first sample was made (sound clock)
    block = (t, l, r) => {
      let raw = secs() - (t + l.length / rate);
      // the smallest gap between the two clocks is the true one, the rest is waiting time
      drift = drift == null || raw < drift || raw > drift + 2 ? raw : drift + 2e-6 * l.length;
      let when = t + drift,
        d = new Int16Array(l.length * 2);
      for (let i = 0; i < l.length; i++) {
        d[i * 2] = Math.max(-1, Math.min(1, l[i])) * 32767;
        d[i * 2 + 1] = Math.max(-1, Math.min(1, r[i])) * 32767;
      }
      if (!marks.length || Math.abs(timeOf(end) - when) > 0.03) marks.push([end, when]);
      parts.push({ f: end, d });
      end += l.length;
      if (end - base > keep * rate) dropTo(base + 60 * rate);
      beat(l, r, when);
    };

  // ---- beat, bass, loudness, spectrum and drops, the same way the desktop app hears them
  let N = 2048,
    HOP = 512,
    win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)),
    buf = new Float32Array(0),
    re = new Float32Array(N),
    im = new Float32Array(N),
    cosT = Float32Array.from({ length: N / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / N)),
    sinT = Float32Array.from({ length: N / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / N)),
    rev = Uint16Array.from({ length: N }, (_, i) => {
      let r = 0;
      for (let b = 0; b < 11; b++) r |= ((i >> b) & 1) << (10 - b);
      return r;
    }),
    A = null,
    fresh = () => ({
      log: new Float32Array(N / 2),
      env: [],
      hist: [],
      n: 0,
      bpm: 0,
      pend: 0,
      votes: 0,
      beat: 0,
      onset: 0,
      max: new Float32Array(28).fill(0.001),
      spec: new Float32Array(28),
      raw: new Float32Array(28),
      bMax: 0.001,
      bass: 0,
      fast: 0,
      slow: 0,
      drops: 0,
      dropAt: 0,
    }),
    fft = () => {
      for (let s = 2; s <= N; s *= 2) {
        let h = s / 2,
          q = N / s;
        for (let i = 0; i < N; i += s)
          for (let j = 0; j < h; j++) {
            let a = i + j,
              b = a + h,
              c = cosT[j * q],
              d = sinT[j * q],
              x = re[b] * c + im[b] * d,
              y = im[b] * c - re[b] * d;
            re[b] = re[a] - x;
            im[b] = im[a] - y;
            re[a] += x;
            im[a] += y;
          }
      }
    },
    beat = (l, r, when) => {
      A = A || fresh();
      let old = buf.length,
        b = new Float32Array(old + l.length);
      b.set(buf);
      for (let i = 0; i < l.length; i++) b[old + i] = (l[i] + r[i]) / 2;
      let p = 0;
      for (; p + N <= b.length; p += HOP) look(b, p, when + (p + N - old) / rate);
      buf = b.slice(p);
    },
    look = (x, o, now) => {
      let fps = rate / HOP,
        hz = rate / N,
        half = N / 2,
        sum = 0;
      A.n++;
      for (let i = 0; i < N; i++) {
        let v = x[o + i];
        sum += v * v;
        re[rev[i]] = v * win[i];
        im[rev[i]] = 0;
      }
      fft();
      let mag = (i) => Math.sqrt(re[i] * re[i] + im[i] * im[i]) / N,
        rms = Math.sqrt(sum / N);
      A.fast = A.fast * 0.9 + rms * 0.1;
      A.slow = A.slow * 0.998 + rms * 0.002;
      let bEnd = Math.max(3, Math.floor(160 / hz)),
        bs = 0,
        fEnd = Math.min(half, Math.floor(5000 / hz)),
        flux = 0;
      for (let i = 1; i < fEnd; i++) {
        let m = mag(i),
          lg = Math.log1p(m * 1000),
          d = lg - A.log[i];
        i < bEnd && (bs += m);
        d > 0 && (flux += i < bEnd ? d * 2 : d);
        A.log[i] = lg;
      }
      A.bMax = Math.max(A.bMax * 0.999, bs);
      A.bass = A.bass * 0.5 + Math.min(1, bs / A.bMax) * 0.5;
      A.env.push(flux);
      A.env.length > fps * 8 && A.env.shift();
      A.hist.push(flux);
      A.hist.length > fps && A.hist.shift();
      let mean = 0,
        sd = 0;
      for (let v of A.hist) mean += v;
      mean /= A.hist.length;
      for (let v of A.hist) sd += (v - mean) * (v - mean);
      sd = Math.sqrt(sd / A.hist.length);
      let hit = flux > mean + sd * 1.4 && now - A.onset > 0.18 && rms > 0.002;
      hit && (A.onset = now);
      if (A.n % Math.floor(fps / 2) === 0 && A.env.length > fps * 4) tempo(fps);
      if (A.bpm > 0) {
        let per = 60 / A.bpm,
          next = A.beat + per;
        if (hit && (Math.abs(now - next) < per * 0.18 || now - A.beat > per * 1.6)) A.beat = now;
        else if (now > next + per * 0.12) A.beat = next;
      } else if (hit) A.beat = now;
      if (A.fast > A.slow * 1.9 && A.fast > 0.03 && now - A.dropAt > 10) (A.drops++, (A.dropAt = now));
      if (A.n % 3) return;
      let hi = Math.min(14000, rate / 2 - 100);
      for (let k = 0; k < 28; k++) {
        let i0 = Math.max(1, Math.floor((40 * Math.pow(hi / 40, k / 28)) / hz)),
          i1 = Math.max(i0 + 1, Math.min(half, Math.floor((40 * Math.pow(hi / 40, (k + 1) / 28)) / hz))),
          s = 0;
        for (let i = i0; i < i1; i++) s += mag(i);
        let v = Math.log1p((s / (i1 - i0)) * 4000);
        A.raw[k] = v;
        A.max[k] = Math.max(A.max[k] * 0.991, v);
        A.spec[k] = A.spec[k] * 0.1 + Math.min(1, v / A.max[k]) * 0.9;
      }
      window.__audioIn &&
        window.__audioIn({
          own: 1,
          on: A.slow > 0.001 && A.bpm > 0,
          bpm: A.bpm,
          bass: A.bass,
          level: A.fast,
          beatAge: A.beat ? Math.round((secs() - A.beat) * 1000) : -1,
          drop: A.drops,
          spec: Array.from(A.spec),
          raw: Array.from(A.raw),
        });
    },
    tempo = (fps) => {
      let e = A.env,
        n = e.length,
        m = e.reduce((a, b) => a + b, 0) / n,
        c = Float32Array.from(e, (v) => Math.max(0, v - m)),
        best = 0,
        lag = 0;
      for (let q = Math.floor((fps * 60) / 185); q <= Math.floor((fps * 60) / 68); q++) {
        let s = 0;
        for (let i = q; i < n; i++) s += c[i] * c[i - q];
        let w = Math.log2((60 * fps) / q / 120),
          v = (s / (n - q)) * Math.exp((-w * w) / 0.6);
        v > best && ((best = v), (lag = q));
      }
      if (!lag) return;
      let t = (60 * fps) / lag;
      if (!A.bpm) A.bpm = t;
      else if (Math.abs(t - A.bpm) / A.bpm < 0.06) ((A.bpm = A.bpm * 0.8 + t * 0.2), (A.votes = 0));
      else {
        Math.abs(t - A.pend) / Math.max(A.pend, 1) < 0.06 ? A.votes++ : ((A.pend = t), (A.votes = 1));
        if (A.votes >= 4) ((A.bpm = A.pend), (A.votes = 0));
      }
    };

  // ---- the sound engine
  let TAP = `class T extends AudioWorkletProcessor{constructor(){super();this.f()}f(){this.l=new Float32Array(1024);this.r=new Float32Array(1024);this.n=0}process(i){let a=i[0];if(!a||!a.length)return true;let l=a[0],r=a[1]||l;this.l.set(l,this.n);this.r.set(r,this.n);this.n+=l.length;if(this.n>=1024){this.port.postMessage([currentTime+l.length/sampleRate-1024/sampleRate,this.l,this.r],[this.l.buffer,this.r.buffer]);this.f()}return true}}registerProcessor("tap5",T)`,
    engine = async () => {
      if (!AC) throw Error("This browser cannot work with sound");
      if (!ac) {
        ac = new AC({ latencyHint: "playback" });
        rate = ac.sampleRate;
        let quiet = ac.createGain();
        quiet.gain.value = 0;
        quiet.connect(ac.destination);
        try {
          // (a page opened from the disk may not load a blob here, but a data address works)
          await ac.audioWorklet
            .addModule(URL.createObjectURL(new Blob([TAP], { type: "text/javascript" })))
            .catch(() => ac.audioWorklet.addModule("data:text/javascript," + encodeURIComponent(TAP)));
          tap = new AudioWorkletNode(ac, "tap5", { numberOfInputs: 1, numberOfOutputs: 1 });
          tap.port.onmessage = (e) => block(...e.data);
        } catch {
          // older browsers
          tap = ac.createScriptProcessor(1024, 2, 2);
          tap.onaudioprocess = (e) =>
            block(
              e.playbackTime || ac.currentTime,
              new Float32Array(e.inputBuffer.getChannelData(0)),
              new Float32Array(e.inputBuffer.getChannelData(1)),
            );
        }
        tap.connect(quiet);
      }
      // (without a click or without a sound card this would wait for ever)
      if (ac.state !== "running") await Promise.race([ac.resume(), new Promise((ok) => setTimeout(ok, 1500))]);
      return ac;
    },
    guest = null, // the demo song: it is no file of the person, but it is heard the same way
    hears = () => !!ac && ac.state === "running" && (!!live || (deck && !deck.paused) || (!!guest && !guest.paused)),
    through = async (el) => {
      try {
        await engine();
        if (ac.state !== "running") return;
        let w = ac.createMediaElementSource(el);
        (w.connect(tap), w.connect(ac.destination));
        guest = el;
        A = fresh();
      } catch {}
    };

  // ---- song files
  let clean = (s) =>
      String(s || "")
        .replace(/\0+$/g, "")
        .trim(),
    fromName = (n) => {
      let s = n
          .replace(/\.[a-z0-9]{2,5}$/i, "")
          .replace(/_/g, " ")
          .replace(/^\s*\d{1,3}\s*[-.)]\s+/, ""),
        m = /^(.+?)\s+[-\u2013\u2014]\s+(.+)$/.exec(s);
      return m ? { a: m[1].trim(), t: m[2].trim() } : { a: "", t: s.trim() };
    },
    pic = (b, type) => (b && b.length > 200 ? URL.createObjectURL(new Blob([b], { type: type || "image/jpeg" })) : ""),
    latin = (b) => String.fromCharCode(...b),
    // title, artist and cover from ID3 (mp3), FLAC and MP4 files
    tags = async (f) => {
      let o = {},
        b = new Uint8Array(await f.slice(0, 1 << 21).arrayBuffer()),
        v = new DataView(b.buffer),
        say = (d) => {
          let e = d[0],
            x = d.subarray(1);
          return clean(
            e === 1
              ? new TextDecoder(x[0] === 0xfe ? "utf-16be" : "utf-16le").decode(x.subarray(2))
              : e === 2
                ? new TextDecoder("utf-16be").decode(x)
                : new TextDecoder(e === 3 ? "utf-8" : "windows-1252").decode(x),
          );
        };
      if (latin(b.subarray(0, 3)) === "ID3") {
        let ver = b[3],
          syn = (p) => (b[p] << 21) | (b[p + 1] << 14) | (b[p + 2] << 7) | b[p + 3],
          stop = Math.min(b.length, 10 + syn(6)),
          p = 10;
        b[5] & 64 && (p += ver > 3 ? syn(10) : 4 + v.getUint32(10));
        while (p + 10 < stop && b[p]) {
          let three = ver < 3,
            id = latin(b.subarray(p, p + (three ? 3 : 4))),
            n = three ? (b[p + 3] << 16) | (b[p + 4] << 8) | b[p + 5] : ver > 3 ? syn(p + 4) : v.getUint32(p + 4),
            q = p + (three ? 6 : 10),
            d = b.subarray(q, q + n);
          if (/^(TIT2|TT2)$/.test(id)) o.t = say(d);
          if (/^(TPE1|TP1)$/.test(id)) o.a = say(d).replace(/\0/g, ", ");
          if (/^(APIC|PIC)$/.test(id) && !o.c && q + n <= b.length) {
            let e = d[0],
              k = three ? 5 : d.indexOf(0, 1) + 2,
              mime = three ? "" : latin(d.subarray(1, k - 2));
            if (e === 1 || e === 2) {
              while (k < d.length && (d[k] || d[k + 1])) k += 2;
              k += 2;
            } else k = d.indexOf(0, k) + 1;
            o.c = pic(d.slice(k), mime);
          }
          p = q + n;
        }
      } else if (latin(b.subarray(0, 4)) === "fLaC") {
        let p = 4,
          last = false;
        while (!last && p + 4 < b.length) {
          last = b[p] > 127;
          let kind = b[p] & 127,
            n = (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3],
            q = p + 4;
          if (kind === 4) {
            let x = q + 4 + v.getUint32(q, true),
              m = v.getUint32(x, true);
            x += 4;
            for (let i = 0; i < m && x < q + n; i++) {
              let l = v.getUint32(x, true),
                s = new TextDecoder().decode(b.subarray(x + 4, x + 4 + l)),
                e = s.indexOf("=");
              /^title$/i.test(s.slice(0, e)) && (o.t = s.slice(e + 1));
              /^artist$/i.test(s.slice(0, e)) && (o.a = o.a ? o.a + ", " + s.slice(e + 1) : s.slice(e + 1));
              x += 4 + l;
            }
          }
          if (kind === 6 && !o.c) {
            let x = q + 4,
              l = v.getUint32(x),
              mime = latin(b.subarray(x + 4, x + 4 + l));
            x += 4 + l;
            x += 4 + v.getUint32(x) + 16;
            l = v.getUint32(x);
            o.c = pic(b.slice(x + 4, x + 4 + l), mime);
          }
          p = q + n;
        }
      } else if (latin(b.subarray(4, 8)) === "ftyp") {
        // the list of tags may sit at the end of the file
        let all = b;
        if (f.size > b.length) {
          let tail = new Uint8Array(await f.slice(Math.max(0, f.size - (1 << 21))).arrayBuffer());
          all = new Uint8Array(b.length + tail.length);
          (all.set(b), all.set(tail, b.length));
        }
        let w = new DataView(all.buffer),
          find = (four) => {
            for (let i = 4; i + 24 < all.length; i++)
              if (
                all[i] === four[0] &&
                all[i + 1] === four[1] &&
                all[i + 2] === four[2] &&
                all[i + 3] === four[3] &&
                latin(all.subarray(i + 8, i + 12)) === "data"
              ) {
                let n = w.getUint32(i + 4);
                return all.slice(i + 20, i + 4 + n);
              }
          },
          txt = (x) => (x ? new TextDecoder().decode(x) : "");
        o.t = txt(find([0xa9, 0x6e, 0x61, 0x6d]));
        o.a = txt(find([0xa9, 0x41, 0x52, 0x54]));
        o.c = pic(find([0x63, 0x6f, 0x76, 0x72]));
      }
      return o;
    },
    player = () => {
      if (deck) return deck;
      deck = new Audio();
      deck.preload = "auto";
      deck.addEventListener("ended", () => step(1));
      deck.addEventListener(
        "error",
        () => list[at] && deck.src && ((info = list[at].t + " cannot be played by this browser"), step(1), changed()),
      );
      ["play", "pause", "loadedmetadata"].forEach((e) => deck.addEventListener(e, changed));
      return deck;
    },
    // the player runs through the listener, unless there is none: then it just plays
    plug = () => {
      if (wire || !ac || ac.state !== "running") return;
      wire = ac.createMediaElementSource(deck);
      (wire.connect(tap), wire.connect(ac.destination));
    },
    start = async (i) => {
      let s = list[i];
      if (!s) return;
      stopLive();
      at = i;
      player();
      await engine().catch(() => null);
      plug();
      s.u = s.u || URL.createObjectURL(s.f);
      deck.src = s.u;
      A = fresh();
      info = "";
      await deck
        .play()
        .catch((e) => (info = e.name === "NotAllowedError" ? "Press play to start" : "This file cannot be played by this browser"));
      changed();
    },
    step = (d) => {
      if (!list.length) return;
      let n = at + d;
      if (n < 0) n = 0;
      if (n >= list.length) return deck && deck.pause();
      start(n);
    },
    isSong = (f) => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|flac|wav|ogg|oga|opus|weba|aif|aiff)$/i.test(f.name),
    // as: what a pack says about its song, instead of what is written in the file
    add = async (files, play = true, as = null) => {
      let fs = [...files],
        songs = fs.filter(isSong);
      for (let f of fs.filter((x) => /\.(lrc|txt)$/i.test(x.name))) words[f.name.replace(/\.[a-z]+$/i, "").toLowerCase()] = await f.text();
      if (!songs.length) return 0;
      let first = list.length;
      for (let f of songs) {
        let n = fromName(f.name),
          g = await tags(f).catch(() => ({}));
        list.push({
          f,
          t: (as && as.t) || g.t || n.t,
          a: (as && as.a) || g.a || n.a || "Unknown artist",
          c: (as && as.c) || g.c || "",
          w: f.name.replace(/\.[a-z0-9]+$/i, "").toLowerCase(),
        });
      }
      play && (await start(first));
      changed();
      return songs.length;
    };

  // ---- the sound of a tab, of the whole computer, or of the room
  let stopLive = () => {
      if (!live) return;
      try {
        (live.node.disconnect(), live.stream.getTracks().forEach((t) => t.stop()));
      } catch {}
      live = null;
      changed();
    },
    open = async (kind) => {
      let md = navigator.mediaDevices,
        raw = { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        stream;
      if (!md || (kind === "tab" && !md.getDisplayMedia))
        throw Error(
          kind === "tab" ? "This browser cannot share the sound of a tab. Chrome and Edge can." : "This browser has no microphone access",
        );
      try {
        stream =
          kind === "tab"
            ? await md.getDisplayMedia({
                video: true,
                audio: Object.assign({ suppressLocalAudioPlayback: false }, raw),
                systemAudio: "include",
                selfBrowserSurface: "exclude",
              })
            : await md.getUserMedia({ audio: raw });
      } catch (e) {
        throw Error(e.name === "NotAllowedError" ? "Nothing was shared" : "The sound could not be opened");
      }
      if (!stream.getAudioTracks().length) {
        stream.getTracks().forEach((t) => t.stop());
        throw Error("The picture came without sound. Choose a tab and switch on the sound in the same window.");
      }
      stream.getVideoTracks().forEach((t) => t.stop());
      await engine();
      let was = live;
      deck && deck.pause();
      stopLive();
      live = {
        kind,
        stream,
        node: ac.createMediaStreamSource(new MediaStream(stream.getAudioTracks())),
        t: (was || {}).t || "",
        a: (was || {}).a || "",
        c: "",
        d: 0,
        on: false,
        pos: 0,
        from: 0,
        wait: true,
      };
      live.node.connect(tap);
      stream.getAudioTracks()[0].addEventListener("ended", stopLive);
      A = fresh();
      changed();
    },
    // the person says what is playing. now: it starts this moment, otherwise the first sound starts it
    name = (s, now) => {
      if (!live) return;
      Object.assign(live, { t: s.t, a: s.a, c: s.c || "", d: s.d || 0, pos: 0, on: !!now, from: secs(), wait: !now, quiet: 0 });
      changed();
    },
    where = () => (live.on ? live.pos + secs() - live.from : live.pos);
  // the sound itself says when a song starts, stops and goes on
  setInterval(() => {
    if (!live || !live.t || !A) return;
    let loud = A.fast > 0.0012,
      now = secs();
    if (loud) {
      live.quiet = 0;
      if (!live.on && live.wait) ((live.on = true), (live.wait = false), (live.from = now - 0.12), changed());
    } else if (live.on) {
      live.quiet = live.quiet || now;
      if (now - live.quiet > 3) ((live.pos = where() - (now - live.quiet)), (live.on = false), (live.wait = true), changed());
    }
    if (live.d && where() > live.d + 4) ((live.t = ""), (live.on = false), (live.pos = 0), changed());
  }, 120);

  // ---- the listeners, as WebAssembly in threads of their own
  let crew = {},
    asked = 0,
    DIR = "listen/",
    script = (n) =>
      new Promise((ok, no) => {
        let s = document.createElement("script");
        ((s.src = DIR + n), (s.onload = ok), (s.onerror = () => no(Error("The listener is missing: " + n))), document.head.append(s));
      }),
    member = (tool) => {
      if (crew[tool]) return crew[tool];
      let w = new Worker(URL.createObjectURL(new Blob(["(" + earsWorker + ")()"], { type: "text/javascript" }))),
        wait = {},
        me = (crew[tool] = {
          put: (name, d) => w.postMessage({ op: "put", name, d }, [d.buffer]),
          drop: (files) => w.postMessage({ op: "drop", files }),
          run: (o) =>
            me.ready.then(
              () => new Promise((ok, no) => ((wait[++asked] = [ok, no]), w.postMessage(Object.assign({ op: "run", n: asked }, o)))),
            ),
        });
      w.onmessage = (e) => {
        let q = wait[e.data.n];
        delete wait[e.data.n];
        q && (e.data.bad ? q[1](Error(e.data.bad)) : q[0](e.data.out));
      };
      me.ready = (async () => {
        let D = (window.LyricsListen = window.LyricsListen || {});
        for (let f of tool === "sync" ? ["sync.js", "sync-model.js"] : ["ears.js", "ears-model.js"]) D[f] || (await script(f));
        let [code, model] = tool === "sync" ? [D["sync.js"], D["sync-model.js"]] : [D["ears.js"], D["ears-model.js"]];
        w.postMessage({ op: "load", code, model });
        (delete D["sync-model.js"], delete D["ears-model.js"]);
      })();
      me.ready.catch(() => {});
      return me;
    };

  // ---- what the rest of the app asks for
  let api = {
    through,
    name: "web",
    can: { sound: !!AC && typeof WebAssembly === "object", apps: 0, tabs: 0, window: 0, own: 0, web: 1 },
    now: async () => {
      if (live)
        return live.t
          ? [live.on ? "playing" : "paused", live.t, live.a, live.c, where().toFixed(3), String(live.d || 0)].join("\t") + "\x01web"
          : "\x01web";
      let s = list[at];
      return s && deck && deck.src
        ? [
            deck.paused ? "paused" : "playing",
            s.t,
            s.a,
            s.c,
            deck.currentTime.toFixed(3),
            String(isFinite(deck.duration) ? deck.duration : 0),
          ].join("\t") + "\x01web"
        : "\x01web";
    },
    player: async (e) => {
      if (live) return "";
      if (e.do === "seek") deck && (deck.currentTime = Math.max(0, e.to));
      else if (e.do === "next") step(1);
      else if (e.do === "previous") deck && deck.currentTime > 4 ? (deck.currentTime = 0) : step(-1);
      else if (deck && deck.src) deck.paused ? (await engine().catch(() => null), plug(), await deck.play()) : deck.pause();
      else if (list.length) start(0);
      return "";
    },
    get: async (url, args = {}, wait = 9) => {
      let u = url + (Object.keys(args).length ? "?" + new URLSearchParams(args) : ""),
        c = new AbortController(),
        t = setTimeout(() => c.abort(), wait * 1000);
      try {
        return await (await fetch(u, { signal: c.signal })).text();
      } catch (e) {
        if (!/^https:\/\/itunes\.apple\.com\//.test(u)) throw e;
        // the music store also answers as a script, for browsers that are strict about other sites
        return await new Promise((ok, no) => {
          let cb = "lyr5cb" + ++asked,
            s = document.createElement("script"),
            done = () => (delete window[cb], s.remove());
          window[cb] = (o) => (done(), ok(JSON.stringify(o)));
          s.onerror = () => (done(), no(Error("not reachable")));
          s.src = u + "&callback=" + cb;
          document.head.append(s);
        });
      } finally {
        clearTimeout(t);
      }
    },
    // a question with a ticket in it, or with something to hand over
    send: async (url, o = {}) => {
      let c = new AbortController(),
        t = setTimeout(() => c.abort(), 9000),
        h = {};
      o.token && (h.Authorization = "Bearer " + o.token);
      o.json && (h["Content-Type"] = "application/json");
      o.form && (h["Content-Type"] = "application/x-www-form-urlencoded");
      try {
        let r = await fetch(url, { method: o.method || "GET", headers: h, body: o.json || o.form || undefined, signal: c.signal });
        return { status: r.status, text: await r.text(), wait: +r.headers.get("retry-after") || 0 };
      } finally {
        clearTimeout(t);
      }
    },
    door: async () => "",
    players: async () => [],
    services: async () => [],
    open: async (url) => (/^https?:\/\//.test(url || "") && window.open(url, "_blank", "noopener"), ""),
    search: async (t, a) => api.open("https://open.spotify.com/search/" + encodeURIComponent(t + " " + a)),
    allow: async () => "",
    copy: (t) => navigator.clipboard.writeText(t),
    paste: () => navigator.clipboard.readText().then((t) => t.slice(0, 4000)),
    app: async () => "missing",
    openApp: async () => "",
    playlists: async () => [],
    playlist: async () => "",
    playSong: async (t, a) => {
      let i = list.findIndex((s) => s.t === t && s.a === a);
      i >= 0 && start(i);
      return i >= 0 ? "ok" : "";
    },
    playLink: async (uri) => api.open(String(uri).replace(/^spotify:(\w+):(\w+)$/, "https://open.spotify.com/$1/$2")),
    songLink: async () => "",
    tabs: async () => "[]",
    ownLyrics: async (artist, track) => {
      let s = list[at];
      return (s && s.t === track && words[s.w]) || words[(artist + " - " + track).toLowerCase()] || "";
    },
    ownRules: () => Promise.reject(Error("none")),
    canTranslate: async () => false,
    translate: () => Promise.reject(Error("none")),
    // sounds are marked with the time they were made; lat is how long they still take to the ear
    clock: async () => ({
      lat: live ? (live.kind === "mic" ? -0.02 : 0.02) : ac ? Math.min(0.5, ac.outputLatency || ac.baseLatency || 0) : 0,
      on: hears(),
      from: marks.length ? timeOf(base) : 0,
      res: "",
      dir: "",
      t: secs(),
    }),
    forget: async (t) => (marks.length && dropTo(frameOf(t)), ""),
    heard: async (from, to, name) => {
      let f0 = frameOf(from),
        f1 = Math.max(f0, frameOf(to)),
        d = new Int16Array((f1 - f0) * 2),
        m = f1 > f0 ? [[0, timeOf(f0)]] : [];
      for (let p of parts) {
        let a = Math.max(f0, p.f),
          b = Math.min(f1, p.f + p.d.length / 2);
        b > a && d.set(p.d.subarray((a - p.f) * 2, (b - p.f) * 2), (a - f0) * 2);
      }
      for (let k of marks) k[0] > f0 && k[0] < f1 && m.push([k[0] - f0, k[1]]);
      member(/b\.pcm$/.test(name) ? "ears" : "sync").put(name, new Uint8Array(d.buffer));
      return { rate, ch: 2, n: f1 - f0, marks: m };
    },
    listen: (tool, id, job, o = {}) => member(tool).run({ id, job, fresh: o.fresh || "", trim: o.trim || null }),
    drop: async (files) => (Object.values(crew).forEach((m) => m.drop(files)), ""),
    window: (m) => {
      let d = document;
      if (m === "full")
        d.fullscreenElement
          ? d.exitFullscreen()
          : d.documentElement.requestFullscreen && d.documentElement.requestFullscreen().catch(() => {});
      if ((m === "windowed" || m === "hide") && d.fullscreenElement) d.exitFullscreen();
    },
    // for the pages of the app
    own: {
      add,
      start,
      step,
      open,
      name,
      stop: stopLive,
      list: () => list,
      at: () => at,
      live: () => live,
      info: () => info,
      level: () => (A ? A.fast : 0),
    },
  };
  return api;
})();
