// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The show itself: one component that brings everything on screen
var LINE_LAYOUTS = ["center", "stack", "left", "tilt"];
var SHOW_FONTS = ['"Avenir Next Condensed"', "Futura", "-apple-system, system-ui, sans-serif", "Didot"];
var rgbText = (e) => `rgb(${e.map((t) => Math.round(t * 255)).join(",")})`;
var DEFAULT_INKS = [
  [1, 0.35, 0.65],
  [0.3, 0.7, 1],
  [0.75, 0.55, 1],
];
var coverColors = (e, t) => {
  let n = new Image();
  ((n.crossOrigin = "anonymous"),
    (n.onload = () => {
      try {
        let r = document.createElement("canvas").getContext("2d");
        r.drawImage(n, 0, 0, 24, 24);
        let o = r.getImageData(0, 0, 24, 24).data,
          i = [],
          l = { lum: 0, sat: 0, warm: 0 };
        for (let c = 0; c < o.length; c += 4) {
          let u = [o[c], o[c + 1], o[c + 2]],
            m = Math.max(...u);
          ((l.lum += (0.299 * u[0] + 0.587 * u[1] + 0.114 * u[2]) / 255),
            (l.sat += m ? (m - Math.min(...u)) / m : 0),
            (l.warm += (u[0] - u[2]) / 255),
            i.push({ c: u.map((g) => g / Math.max(m, 1)), score: (m - Math.min(...u)) * m }));
        }
        i.sort((c, u) => u.score - c.score);
        let s = [];
        (i.forEach((c) => {
          s.length < 3 && s.every((u) => u.reduce((m, g, w) => m + Math.abs(g - c.c[w]), 0) > 0.45) && s.push(c.c);
        }),
          t(s.concat(DEFAULT_INKS).slice(0, 3), { lum: l.lum / 576, sat: l.sat / 576, warm: l.warm / 576 }));
      } catch {
        t(DEFAULT_INKS);
      }
    }),
    (n.onerror = () => t(DEFAULT_INKS)),
    (n.src = e));
};
var guessBeat = (e) => {
  let t = e.filter((r) => r.words.length).map((r) => r.t),
    n = { bpm: 100, off: 0, r: 0 };
  if (t.length > 7)
    for (let r = 75; r <= 165; r += 0.1) {
      let o = 0,
        i = 0;
      t.forEach((s) => {
        let c = ((s * r) / 60) * 6.28318;
        ((o += Math.cos(c)), (i += Math.sin(c)));
      });
      let l = Math.hypot(o, i) / t.length;
      l > n.r && (n = { bpm: r, off: ((Math.atan2(i, o) / 6.28318) * 60) / r, r: l });
    }
  return n.r > 0.3 ? n : { bpm: 100, off: 0, r: 0 };
};
var Show = ({ close: close }) => {
  let [song, setSong] = React.useState({ state: "", track: "", artist: "", art: "", dur: 0 }),
    [lyric, setLyric] = React.useState(null),
    [tweaks, setTweaks] = React.useState({ offset: 0, minHold: 6.8, hold: [], punch: [] }),
    stage = React.useRef({ stats: { words: 0, rides: 0, fx: {} } }),
    [castV, setCastV] = React.useState(0),
    [chosen, setPrefs] = React.useState(() =>
      Mods.settle(
        readPrefs("hud_stage", {
          scene: 0,
          size: 3,
          nudge: 0,
          look: 0,
          enter: 0,
          motion: 0,
          leave: 0,
          rain: 0,
          colors: 0,
          font: 0,
          tape: 0,
          bars: 0,
          scale: 100,
          power: 100,
          speed: 100,
          hue: 200,
          flow: 0,
          mood: 0,
          grade: 0,
          extras: 0,
          piece: 0,
          backdrop: 0,
          quality: 0,
          text: 0,
          particles: 0,
          atmo: 0,
          translate: 0,
          keywords: 0,
          dressing: 0,
          party: 0,
          viz: 0,
          crowd: 0,
          drops: 0,
          moves: 0,
          songs: 0,
          genre: 0,
          arc: 0,
          band: 0,
          kdance: 0,
          sticks: 0,
          chant: 0,
          roman: 0,
          kconcept: 0,
          ways: 0,
          way: 0,
          turns: 0,
          calm: 0,
          players: 0,
        }),
      ),
    ),
    [cur, setCur] = React.useState(0),
    lineAt = ((stage.current.lines || [])[cur] || {}).t || 0,
    // what a song brings along goes over what is set, as long as it plays
    prefs = Songs.dress(chosen, song, lineAt),
    [inks, setInks] = React.useState(DEFAULT_INKS),
    [coverTone, setCoverTone] = React.useState(null),
    [ending, setEnding] = React.useState(!1),
    [shownBpm, setShownBpm] = React.useState(100),
    rootRef = React.useRef(null),
    pictureRef = React.useRef(null),
    sparkRef = React.useRef(null),
    clock = React.useRef({ pos: 0, at: performance.now(), playing: !1 }),
    hudCfg = readPrefs("hud_cfg", { lyricSize: 52 }),
    [tapV, setTapV] = React.useState(0),
    [lyrV, setLyrV] = React.useState(0),
    rows = React.useMemo(
      () => (
        (window.__retime = () => setTapV((v) => v + 1)),
        (window.__shiftPos = (v) => (clock.current.pos += v)),
        buildRows(lyric, prefs.size, song.dur, tweaks, song)
      ),
      [lyric, prefs.size, song.dur, tweaks, tapV],
    ),
    wordBeat = React.useMemo(() => guessBeat(rows), [rows]),
    bpmKey = `hud_bpm:${song.artist}|${song.track}`;
  React.useEffect(() => {
    let C = wordBeat;
    try {
      let I = JSON.parse(localStorage.getItem(bpmKey));
      I && I.bpm && (C = I);
    } catch {}
    ((stage.current.beat = C), setShownBpm(Math.round(C.bpm)));
  }, [wordBeat, bpmKey]);
  let [translated, setTranslated] = React.useState({ map: {}, status: "" }),
    foreign = ASIAN.test(lyric || ""),
    wantsWords = prefs.translate === 1 || prefs.translate === 3;
  (React.useEffect(() => {
    if ((setTranslated({ map: {}, status: "" }), !foreign || !wantsWords || !song.track)) return;
    let C = !1,
      I = 0,
      Q,
      Y = () =>
        Sys.translate(song.artist, song.track)
          .then((q) => {
            if (C) return;
            let P = {};
            try {
              P = JSON.parse(q);
            } catch {}
            P.lines
              ? setTranslated({ map: P.lines, status: "done" })
              : P.pending && I++ < 150
                ? (setTranslated({ map: {}, status: "pending" }), (Q = setTimeout(Y, 3e3)))
                : setTranslated({ map: {}, status: P.error || "Translation failed." });
          })
          .catch(() => {
            C || setTranslated({ map: {}, status: "Translation failed." });
          });
    return (
      Y(),
      () => {
        ((C = !0), clearTimeout(Q));
      }
    );
  }, [foreign, wantsWords, song.track, song.artist]),
    React.useEffect(() => {
      song.art &&
        coverColors(song.art, (C, I) => {
          (setInks(C), setCoverTone(I || null));
        });
    }, [song.art]));
  let seed = song.track.length,
    sKey = song.artist + " - " + song.track,
    [found, setFound] = React.useState(null),
    [turn, setTurn] = React.useState(null);
  React.useEffect(() => {
    if (!song.track) return;
    let off = !1,
      put = () => {
        let k = GenreFind.known(song.artist, song.track);
        return (setFound(k ? Object.assign({ key: sKey }, k) : null), !!k);
      };
    put() ||
      GenreFind.ask(song.artist, song.track)
        .then((k) => {
          off || setFound(Object.assign({ key: sKey }, k || { g: "" }));
        })
        .catch(() => off || setFound({ key: sKey, g: "" }));
    window.addEventListener("genre-set", put);
    return () => {
      ((off = !0), window.removeEventListener("genre-set", put));
    };
  }, [song.track, song.artist]);
  React.useEffect(() => {
    let f = () => {
      Ears.key() === sKey &&
        setEars5((v) => {
          let had = v.startsWith(sKey + "|") ? v.slice(sKey.length + 1) : "",
            g = Ears.genre(had);
          return g && g !== had ? sKey + "|" + g : v;
        });
    };
    window.addEventListener("ears-new", f);
    return () => window.removeEventListener("ears-new", f);
  }, [sKey]);
  let doneRef = React.useRef(""),
    keep4 = React.useRef(null),
    since4 = React.useRef(["", 0]),
    [, wake4] = React.useState(0);
  since4.current[0] !== sKey && (since4.current = [sKey, performance.now()]);
  if (
    doneRef.current !== sKey &&
    ((stage.current.rFor === sKey && lyric !== null && (prefs.genre > 0 || (found && found.key === sKey))) ||
      performance.now() - since4.current[1] > 2600)
  )
    doneRef.current = sKey;
  React.useEffect(() => {
    let h = setTimeout(() => wake4((v) => v + 1), 2660);
    return () => clearTimeout(h);
  }, [sKey]);
  let hold4 = !!song.track && doneRef.current !== sKey,
    [ears5, setEars5] = React.useState(""),
    heard =
      React.useMemo(() => GenreFind.guess(rows, wordBeat.bpm), [rows, wordBeat]) ||
      (ears5.startsWith(sKey + "|") ? ears5.slice(sKey.length + 1) : ""),
    gInfo =
      prefs.genre > 1
        ? { g: GenreList[prefs.genre - 2], by: "all" }
        : prefs.genre === 1
          ? { g: "", by: "off" }
          : found && found.key === sKey && found.g
            ? found
            : { g: heard, by: heard ? "words" : "" },
    genre = gInfo.g,
    songMood = React.useMemo(
      () =>
        SongMood(
          rows,
          seasonMood(seasonOf(rows, song.track), () => guessMood(rows, coverTone, wordBeat.bpm)),
          genre,
        ),
      [rows, coverTone, wordBeat, song.track, genre],
    );
  let baseMood = prefs.mood ? BASE_MOODS[prefs.mood - 1] : songMood,
    prof = React.useMemo(() => Arc.load(songId(song.artist, song.track)), [song.track, song.artist]),
    plan = React.useMemo(
      () =>
        Plan4(rows, baseMood, seed, {
          g: genre,
          prof,
          turns: Arc.turns(songId(song.artist, song.track)),
          dur: song.dur,
          fixed: !!prefs.mood || !!prefs.arc,
          key: sKey,
          map: Demo.on && song.track === Demo.track ? Demo.moods : null,
        }),
      [rows, baseMood, seed, genre, prof, song.dur, prefs.arc, prefs.mood],
    ),
    inChorus = !!plan.chorus[cur],
    part = plan.sections[plan.section[cur]] || { n: 0, start: 0, end: 0, chapter: 0 },
    live = turn && turn.key === sKey && turn.chapter === part.chapter && cur >= turn.from && !prefs.mood && !prefs.arc ? turn.mood : "",
    mood = live || (prefs.mood ? baseMood : part.mood || songMood),
    concept5 = React.useMemo(() => (genre === "kpop" ? Kpop.of(sKey, songMood, rows) : ""), [sKey, genre, songMood, rows, prefs.kconcept]),
    cast = React.useMemo(
      () => ((Kpop.now = concept5), CastSong(sKey, genre, mood, plan, part)),
      [sKey, genre, mood, plan, plan.section[cur], concept5, Gfx.v.pic, castV],
    ),
    next = plan.sections[part.n + 1],
    warm = React.useMemo(
      () => (next ? CastSong(sKey, genre, prefs.mood ? baseMood : next.mood, plan, next).style : ""),
      [sKey, genre, plan, next, castV],
    ),
    moodRow = cast.ue,
    energy =
      plan.energy[cur] == null
        ? moodRow.base
        : clamp01(plan.energy[cur] + (live ? (MoodAt[live][0] - (MoodAt[part.mood] || [0.5])[0]) * 0.7 : 0)),
    ride = prefs.piece
      ? RideOrder[prefs.piece - 1]
      : prefs.chaos && part.piece
        ? RideOrder[(part.n * 5 + seed) % RideOrder.length]
        : part.piece || castFrom(RideTag, { key: sKey, g: genre, m: mood, b: moodFamily(mood), e: energy }, "any" + part.n, 1)[0],
    own = !!showOf(song) && !prefs.songs && prefs.quality !== 3,
    [way6x, setWay6x] = React.useState({ r: 0, x: null }),
    ways6 = React.useMemo(
      () =>
        rollUp.keep(
          stage.current,
          [
            sKey,
            way6x.r,
            genre,
            prefs.ways,
            prefs.way,
            !!prefs.chaos,
            innerWidth > innerHeight * 0.9,
            rows.length,
            rows.map((l) => l.text.length).join(""),
          ].join("|"),
          () =>
            rollUp.plan(
              rows,
              plan,
              {
                key: sKey,
                g: genre,
                how: prefs.ways || 0,
                fix: prefs.way || 0,
                chaos: !!prefs.chaos,
                demo: Demo.on && song.track === Demo.track && !way6x.r ? Demo.ways : null,
                wide: innerWidth > innerHeight * 0.9,
              },
              way6x.r || rollUp.of(sKey) || 0,
            ),
        ),
      [rows, plan, sKey, genre, prefs.ways, prefs.way, prefs.chaos, way6x.r],
    ),
    // Hit the beat can show the themes too: on a screen above the road
    [fest77, setFest77] = React.useState(Fest.ways),
    party77 = prefs.party && !(fest77 && prefs.party === 2 && !prefs.players),
    way6 =
      hold4 || party77 || !rows[cur]
        ? null
        : window.__storyForce
          ? {
              k: window.__storyForce,
              from: (window.__storyFrom = Math.min(cur, window.__storyFrom == null ? 1e9 : window.__storyFrom)),
              to: rows.length - 1,
            }
          : own
            ? null
            : way6x.x && way6x.x.s === sKey && cur >= way6x.x.from && cur <= way6x.x.to
              ? way6x.x
              : ways6[cur],
    fest77on = React.useEffect(() => {
      let f = () => setFest77(Fest.ways);
      f();
      window.addEventListener("fest-ways", f);
      return () => window.removeEventListener("fest-ways", f);
    }, []),
    wayD = way6 ? Ways.list[way6.k] : null,
    riding =
      !own &&
      !way6 &&
      !Calm.needs(prefs) &&
      rows.length > 0 &&
      (prefs.flow === 2 || (prefs.flow === 0 && !!part.piece && innerWidth > innerHeight * 0.9)),
    ridePlan = React.useMemo(() => planRide(ride, rows, prefs.scale / 100), [ride, rows, prefs.scale]),
    gfx5 = (Gfx.set(prefs.quality || 0), React.useState(0)),
    gfxOn = React.useEffect(() => Gfx.on(() => gfx5[1]((x) => x + 1)), []),
    level = Gfx.Q,
    land =
      (wayD && wayD.land && Gfx.v.land
        ? castFrom(Lands, { key: sKey, g: genre, m: mood, b: moodFamily(mood), e: energy }, "wayland" + part.n, 1)[0]
        : "") ||
      cast.land ||
      (riding ? (Rides[ride] || {}).land || (RideLand[ride] || [])[0] || "" : ""),
    onLand =
      !own &&
      !!song.track &&
      (prefs.backdrop === 2 ||
        (prefs.backdrop === 0 && Gfx.v.land && (riding || (wayD && wayD.land) || (!!cast.land && !prefs.chaos && !prefs.scene)))),
    readable = !prefs.text,
    wordTimed = React.useMemo(() => rows.some((C) => C.words.some((I) => I.x)), [rows]),
    dressing = prefs.dressing || (onLand && energy > 0.74 && !riding ? moodRow.dress[moodRow.dress.length - 1] : 1),
    rainKind = prefs.particles ? prefs.particles - 1 : onLand && !land && energy >= 0.35 ? moodRow.rain : 0,
    gradeName = prefs.grade || !onLand || land ? "none" : pick(MoodGrades[mood], part.n + seed),
    firstLine = rows.find((C) => C.words.length),
    opening = !!firstLine && firstLine.t > 5 && cur === 0 && !!rows[0] && !rows[0].words.length,
    openFor = Math.max(4.4, Math.min(10, (firstLine ? firstLine.t : 6) - 0.7)).toFixed(1) + "s",
    wasChorus = React.useRef(!1);
  React.useEffect(() => {
    (inChorus && !wasChorus.current && song.state === "playing" && stage.current.hype && stage.current.hype(),
      (wasChorus.current = inChorus));
  }, [inChorus]);
  let picture = prefs.scene
      ? StyleIds[prefs.scene - 1]
      : prefs.chaos
        ? StyleIds[(part.n * 17 + seed * 5) % StyleIds.length] || cast.style
        : cast.style,
    bright = !onLand && !own && (Styles[picture] || {}).tone === "light",
    songInks = Songs.colors(song, lineAt),
    colors = React.useMemo(
      () =>
        songInks && !prefs.colors
          ? songInks
          : prefs.colors === 6
            ? [hueToRgb(prefs.hue), hueToRgb(prefs.hue + 60), hueToRgb(prefs.hue + 200)]
            : prefs.colors === 7
              ? inks
              : PALETTES[prefs.colors] ||
                (["christmas", "halloween"].includes(moodFamily(mood))
                  ? tintForMood(inks, mood)
                  : Inks(inks, mood, genre, castHash(sKey + mood) * 40)),
      [prefs.colors, prefs.hue, inks, mood, genre, sKey, songInks],
    );
  if (hold4) {
    let k = keep4.current,
      home = stage.current.lastIdle;
    ((riding = !1), (opening = !1), (rainKind = 0), (gradeName = "none"));
    k
      ? ({ cs: cast, ue: moodRow, Le: mood, tt: energy, land, tn: onLand, Po: picture, bright, nn: colors } = k)
      : ((land = ""),
        (onLand = !1),
        (picture = home ? home.id : "lowfog"),
        (bright = !!home && Styles[picture].tone === "light"),
        home && (colors = home.cols));
  } else if (song.track) keep4.current = { cs: cast, ue: moodRow, Le: mood, tt: energy, land, tn: onLand, Po: picture, bright, nn: colors };
  let change = (C) =>
    setPrefs((I) => {
      let Q = Object.assign({}, I, C);
      Mods.remember(Q);
      return (localStorage.setItem("hud_stage", JSON.stringify(Q)), Q);
    });
  window.__recast = () => setCastV((v) => v + 1);
  window.__synced = SYNC.has(song.artist + " - " + song.track);
  // (with what was chosen before the show stood)
  (React.useLayoutEffect(() => {
    let C = (I) => change(I.detail || {});
    window.removeEventListener("lyrics-set", keepEarly);
    Object.keys(earlyPrefs).length && (change(earlyPrefs), (earlyPrefs = {}));
    return (window.addEventListener("lyrics-set", C), () => window.removeEventListener("lyrics-set", C));
  }, []),
    typeof window < "u" && ((window.__prefs = prefs), window.dispatchEvent(new CustomEvent("lyrics-prefs"))),
    Object.assign(stage.current, {
      lines: rows,
      meta: song,
      offset: window.__synced ? prefs.nudge - SYNC.nudge() : tweaks.offset + prefs.nudge,
      raw: lyric,
      style: picture,
      styleFx: prefs.scene || prefs.chaos ? (Styles[picture] || {}).fx : cast.fx,
      styleMs: part.turn || live ? 1900 : 1300,
      warm,
      gk: genre,
      genre: gInfo,
      part: part,
      cast: cast,
      sKey,
      setTurn,
      way: way6,
      stays6: !riding && !hold4 && !way6 && cur > 0 && sameLine(rows, cur - 1, cur),
      hold6: !!(hold4 || party77 || own || window.__storyForce),
      col: colors,
      chorus: inChorus,
      dur: song.dur,
      set: change,
      prefs: prefs,
      seed: seed,
      tkey: bpmKey,
      stairs: riding ? ridePlan : null,
      Q: level,
      landOn: onLand,
      landName: onLand ? (Lands[land] || {}).n || "" : "",
      readable: readable,
      E: energy,
      M: moodRow,
      mood: mood,
      plan: plan,
      dress: dressing,
      R: rainKind,
      atmo: !prefs.atmo && onLand && !land,
      setEnding: setEnding,
    }));
  let surprise = () => {
    let C = { hue: Math.floor(Math.random() * 360) };
    (["scene", "look", "enter", "motion", "leave", "particles", "colors", "font", "dressing"].forEach((I) => {
      C[I] = Mods.near(I, Math.floor(Math.random() * Options[I].length));
    }),
      change(C));
  };
  stage.current.surprise = surprise;
  stage.current.ways = ways6;
  stage.current.rollWays = () => setWay6x({ r: rollUp.next(sKey), x: null });
  // another theme, here and now
  stage.current.nextWay = () => {
    if (prefs.party) return "Themes rest while you play";
    if (own || !rows[cur]) return "This song has a show of its own";
    Hint.done();
    let ids = Object.keys(Ways.list).filter((k) => !WayTag[k].off && (innerWidth > innerHeight * 0.9 || Ways.list[k].tall)),
      n = (stage.current.wayN = (stage.current.wayN || 0) + 1),
      order = ids.sort((p, q) => castHash(sKey + p) - castHash(sKey + q)),
      k = order[(n + (way6 ? order.indexOf(way6.k) : 0)) % order.length],
      sec = (plan.sections || [])[plan.section[cur]] || { start: cur, end: cur },
      from = way6 ? way6.from : cur,
      to = way6 ? way6.to : Math.max(sec.end, Math.min(rows.length - 1, cur + 3));
    while (from > 0 && rows[from - 1].words.length && rows[from - 1].ln === rows[from].ln) from--;
    if (way6 && k === way6.k) k = order[(order.indexOf(k) + 1) % order.length];
    setWay6x({ r: way6x.r, x: { s: sKey, k, from, to } });
    return Ways.list[k].n;
  };
  let seek = (C) => {
      SYNC.jump();
      ((clock.current = { pos: C, at: performance.now(), playing: clock.current.playing, till: performance.now() + 350, loose: !0 }),
        playerCommand(`set player position to ${C.toFixed(2)}`));
    },
    songNow = () => {
      let was = clock.current,
        now = performance.now(),
        key = stage.current.meta ? stage.current.meta.artist + " - " + stage.current.meta.track : "",
        p = was.playing && key === window.__syncKey ? SYNC.pos(key, now) : null;
      p != null && ((p += offsetFor(key) - SYNC.lag(key)), (clock.current = { pos: p, at: now, playing: !0 }));
      return clock.current.pos + (was.playing ? (now - clock.current.at) / 1e3 : 0) + stage.current.offset;
    },
    tapBeat = () => {
      let E = stage.current,
        pos = songNow(),
        taps = E.taps || [];
      if (
        ((E.taps = (taps.length && pos - taps[taps.length - 1] < 2 && pos > taps[taps.length - 1] ? taps : []).concat(pos).slice(-8)),
        E.taps.length < 4)
      )
        return;
      let each = (pos - E.taps[0]) / (E.taps.length - 1);
      E.beat = { bpm: 60 / each, off: pos };
      try {
        localStorage.setItem(E.tkey, JSON.stringify(E.beat));
      } catch {}
      setShownBpm(Math.round(60 / each));
    };
  ((stage.current.tap = tapBeat),
    (stage.current.seek = seek),
    (stage.current.isPlaying = () => clock.current.playing),
    (stage.current.playpause = () => {
      const C = clock.current,
        now = performance.now();
      if (stage.current.meta && stage.current.meta.track) {
        SYNC.jump();
        clock.current = { pos: C.pos + (C.playing ? (now - C.at) / 1e3 : 0), at: now, playing: !C.playing, till: now + 350, loose: !0 };
      }
      playerCommand("playpause");
    }),
    React.useEffect(() => {
      let C = !1,
        I = 0,
        // Every question costs a little work, on a Mac even a whole program. While a song plays, one per second keeps the words
        // exact. When nothing plays, or nobody looks, the window speaks up as soon as something changes, so it can rest
        restAfter = () => {
          let c = clock.current,
            left = stage.current.dur ? stage.current.dur - c.pos - (performance.now() - c.at) / 1e3 : 99,
            q = SYNC.state();
          if (Sys.can.web || Demo.on) return 1e3;
          if (!showOpen || document.hidden) return 4e3;
          if (!c.playing) return performance.now() - c.at < 5e3 ? 1e3 : 2500;
          // (on a Mac, a song that was heard from start to end needs less looking after. Its end is not missed)
          return Sys.name === "mac" && q.on && q.sure > 0.85 && left > 6 ? 2e3 : 1e3;
        },
        Q = () => {
          let Y = performance.now();
          I = 0;
          nowRow()
            .then((q) => {
              if (C) return;
              let [P = "", K = "", x = "", de = "", bt, gn] = (q || "").trim().split("	"),
                Dr = (Y + performance.now()) / 2,
                To = toNumber(bt),
                Pn = clock.current,
                Wr = P === "playing",
                St = Pn.pos + (Pn.playing ? (Dr - Pn.at) / 1e3 : 0),
                Hr = To - St;
              (Y < (Pn.till || 0) ||
                (clock.current = { pos: Pn.loose || Math.abs(Hr) > 0.4 || Wr !== Pn.playing ? To : St + Hr * 0.25, at: Dr, playing: Wr }),
                (() => {
                  let put = () =>
                    !C &&
                    setSong((ct) =>
                      ct.track === K && ct.artist === x && ct.state === P
                        ? ct
                        : { state: P, track: K, artist: x, art: de, dur: toNumber(gn) },
                    );
                  let was = stage.current.nowKey,
                    key = K + "|" + x;
                  stage.current.nowKey = key;
                  if (was && was !== key && K) {
                    window.dispatchEvent(new CustomEvent("song-swap"));
                    let ls = document.querySelector("#w .ls"),
                      E = stage.current;
                    ls && ls.classList.add("swap4");
                    setTimeout(() => {
                      E.tow && (E.tow.stop(), E.stage.clear(), E.extra.reset());
                      ls && ls.classList.remove("swap4");
                    }, 420);
                    E.stats = { words: 0, rides: 0, fx: {} };
                    put();
                  } else put();
                })());
            })
            .catch(() => {})
            .then(() => {
              C || (I = setTimeout(Q, again ? 30 : restAfter()));
              again = !1;
            });
        },
        again = !1;
      // the window says that a player has changed something: no waiting for the next second
      window.__nowSoon = () => (I ? (clearTimeout(I), (I = setTimeout(Q, 10))) : (again = !0));
      return (
        Q(),
        () => {
          ((C = !0), clearTimeout(I), (window.__nowSoon = null));
        }
      );
    }, []),
    React.useEffect(() => {
      if (!song.track) return;
      let dead = !1;
      (setLyric(null), setCur(0), (stage.current.idx = 0), (stage.current.rFor = ""));
      // remembers which song the words belong to
      let given = (Y) => ((stage.current.rFor = song.artist + " - " + song.track), setLyric(Y));
      let I = `${song.artist.trim().toLowerCase()}|${song.track.trim().toLowerCase()}`,
        Q = null;
      try {
        let Y = JSON.parse(localStorage.getItem("hud_lrc_last"));
        Y && Y.key === I && Y.raw && (Q = Y.raw);
      } catch {}
      Q = WordsFile.own(song.artist, song.track) || SYNC.other(song.artist + " - " + song.track) || Songs.words(song.track, song.artist) || Q;
      window.__newLyrics = (raw) => (raw ? setLyric(raw) : setLyrV((v) => v + 1));
      return (
        Q
          ? given(Q)
          : (function look(n) {
              LyricFinder.get(song.artist, song.track, song.dur)
                .catch(() => "")
                .then((Y) => {
                  if (dead) return;
                  let text = SYNC.other(song.artist + " - " + song.track) || Y || "";
                  given(text);
                  // (no connection for a moment, or a busy library: the song is still on, so there is time to ask again)
                  !text && LyricFinder.broke && n < 4 && setTimeout(() => dead || look(n + 1), [4e3, 1e4, 25e3, 6e4][n]);
                });
            })(0),
        Sys.ownRules(I)
          .then((Y) => {
            if (dead) return;
            let [q, P] = Y.split("@@"),
              K = JSON.parse(q),
              x = (JSON.parse(P || "{}").tracks || {})[I] || {},
              de = K.words || {},
              bt = K.artists || {},
              gn = Object.assign({ offsetSec: 0, minHoldSec: 6.8 }, bt.default, bt[song.artist.toLowerCase()], x);
            setTweaks({
              offset: gn.offsetSec,
              minHold: gn.minHoldSec,
              hold: (de.sustain || []).concat(x.sustainWords || []).map(bareWord),
              punch: (de.punch || []).concat(x.punchWords || []).map(bareWord),
            });
          })
          .catch(() => {}),
        () => {
          dead = !0;
        }
      );
    }, [song.track, song.artist, lyrV]),
    React.useEffect(() => {
      let fr5 = 0,
        busy5 = !0, // is anything drawn on the canvas for sparks
        work5 = !0,
        camX = null,
        picCanvas = pictureRef.current,
        gen = makeGen(picCanvas),
        sparks = sparkRef.current,
        g = sparks.getContext("2d"),
        motes = [],
        motesFor = "",
        bolts = [],
        beats = 0,
        lastPhase = 0,
        lastSection = -1,
        noise = null,
        camTo = { rz: 0, x: 0, sc: 1 },
        camAt = { rz: 0, x: 0, sc: 1 },
        colNow = null,
        genX = null,
        sz5 = [16, 9],
        film5 = [16, 9],
        SMALL5 = [320, 180],
        FOG5 = [480, 270],
        under5 = !1, // is the menu in front of everything
        q5 = 1, // dots per point on the canvas for sparks
        dropAt = -1e5,
        warmAt = 0,
        spec4 = new Float32Array(16),
        dressNow = null,
        dressA = 1,
        landAt = 0,
        blobs = {},
        raf,
        lastFrame = performance.now(),
        flash = 0,
        shake = 0,
        thump = 0,
        showTime = 0,
        mouseAt = lastFrame,
        pressedAt = 0,
        sparksLive = [],
        rainLive = [],
        trail = [],
        dragged = null,
        bits = [],
        rings = [],
        flashColor = "#fff",
        camY = null,
        lastRide = null,
        lastDrop = 0,
        classTill = {},
        firedAt = {},
        hop = { g: -1, x: 0, y: 0, fx: 0, fy: 0, t0: 0, dur: 300, flip: 1, sq: 0, air: !1, spin: !1 },
        mouse = { x: 0, y: 0 },
        ripple = { x: 0, y: 0, at: -9999 };
      let sizeSparks = () => {
          let q = Gfx.dots(1),
            w = Math.round(innerWidth * q),
            h = Math.round(innerHeight * q);
          if (q === q5 && w === sparks.width && h === sparks.height) return;
          ((q5 = q), (sparks.width = w), (sparks.height = h), g.setTransform(q, 0, 0, q, 0, 0));
        },
        resize = () => (sizeSparks(), (genX = null));
      resize();
      let burst = (_, H, z) => {
          for (let E = 0; E < ((20 + z * 120) * stage.current.prefs.power * Math.min(1.5, Gfx.v.parts)) / 100; E++) {
            let ie = Math.random() * 6.3,
              re = 100 + Math.random() * (300 + z * 700);
            sparksLive.push({ x: _, y: H, vx: Math.cos(ie) * re, vy: Math.sin(ie) * re, life: 1, c: E % 3 });
          }
          ((sparksLive = sparksLive.slice(-300)),
            (ripple.x = (_ * 2 - window.innerWidth) / window.innerHeight),
            (ripple.y = 1 - (H * 2) / window.innerHeight),
            (ripple.at = performance.now()),
            (shake = Math.max(shake, z)));
        },
        blob = (_) => {
          if (!blobs[_]) {
            let H = document.createElement("canvas");
            H.width = H.height = 64;
            let z = H.getContext("2d"),
              E = z.createRadialGradient(32, 32, 0, 32, 32, 32);
            (E.addColorStop(0, _),
              E.addColorStop(0.6, _.replace("rgb(", "rgba(").replace(")", ",.4)")),
              E.addColorStop(1, "rgba(0,0,0,0)"),
              (z.fillStyle = E),
              z.fillRect(0, 0, 64, 64),
              (blobs[_] = H));
          }
          return blobs[_];
        },
        grain = () => {
          if (!noise) {
            let _ = document.createElement("canvas");
            _.width = _.height = 192;
            let H = _.getContext("2d"),
              z = H.createImageData(192, 192);
            for (let E = 0; E < z.data.length; E += 4) {
              let ie = Math.random() * 255;
              ((z.data[E] = z.data[E + 1] = z.data[E + 2] = ie), (z.data[E + 3] = 255));
            }
            (H.putImageData(z, 0, 0), (noise = g.createPattern(_, "repeat")));
          }
          return noise;
        },
        lightning = () => {
          let _ = innerHeight,
            H = Math.random() * innerWidth,
            z = 0,
            E = [[H, z]];
          for (; z < _ * (0.5 + Math.random() * 0.4);) ((H += (Math.random() - 0.5) * 80), (z += 20 + Math.random() * 40), E.push([H, z]));
          (bolts.push({ pts: E, life: 1 }), (flashColor = "#d9c8ff"), (flash = Math.max(flash, 0.35)));
        },
        propAt = {},
        songCar = () => {
          let _ = stage.current;
          if (_._carFor === _.lines) return _._car;
          _._carFor = _.lines;
          let H = "carR",
            z = "",
            E = !1,
            ie = !1,
            re = new Set();
          ((_.lines || []).forEach((ne) =>
            ne.words.forEach((J) => {
              let $e = J.kw,
                Z = bareWord(J.s);
              ($e === "car_fancy" && ((E = !0), z || (z = CAR_COLORS[Z] || "")),
                $e === "car_silly" && (ie = !0),
                $e === "car_reg" && CAR_COLORS[Z] && !z && (z = CAR_COLORS[Z]),
                $e && EffectParts[$e] && EffectParts[$e].prop && re.add(EffectParts[$e].prop));
            }),
          ),
            (H = E ? "carF" : ie ? "carS" : "carR"));
          let nt = rootRef.current;
          if (nt) {
            let ne = nt.querySelector(".prop-warm");
            (ne || ((ne = document.createElement("div")), (ne.className = "prop-warm"), nt.appendChild(ne)),
              (ne.innerHTML = [...re]
                .map((J) => (Props[J] ? Props[J]() : ""))
                .join("")
                .replace(/pf(fb|ug)/g, "pfw$1")));
          }
          return (_._car = { tier: H, color: z });
        },
        playProp = (_, H, z) => {
          let E = rootRef.current,
            ie = performance.now();
          if (!E) return;
          let re = songCar(),
            nt = stage.current.dbgWord
              ? stage.current.dbgWord
              : z
                ? z.firstChild && z.childNodes.length
                  ? [...z.childNodes]
                      .filter((Et) => Et.className !== "ext")
                      .map((Et) => Et.textContent)
                      .join("")
                  : z.textContent
                : "",
            ne = bareWord(nt),
            J = _,
            $e = "";
          _ === "car" &&
            ((J = H === "car_fancy" ? "carF" : H === "car_silly" ? "carS" : re.tier),
            ($e =
              CAR_COLORS[ne] ||
              re.color ||
              (J === "carS"
                ? BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)]
                : J === "carF"
                  ? PAINT_COLORS[Math.floor(Math.random() * PAINT_COLORS.length)]
                  : "")));
          if (Rigs[J]) {
            let A = stage.current;
            if (A.storyOn || A.prefs.party === 3 || (window.__songOwn && A.extra.song.id)) return;
            if (A.stairs && A.stairs.kind === "car" && J.startsWith("car")) return A.swapCar(J, $e);
            let raw = A.fireLine && A.fireLine.words.length ? A.fireLine.words.map((w) => w.s) : [nt.trim()];
            if (
              A.tow.start(J, $e, A.lines, A.idx || 0, A.re || 0, raw, z ? getComputedStyle(z).fontFamily : getComputedStyle(E).fontFamily)
            ) {
              (A.stats.rides++, E.style.setProperty("--pc", $e ? legible($e) : "var(--a)"), E.classList.add("ptint"));
              clearTimeout(A.tintT);
              A.tintT = setTimeout(() => E.classList.remove("ptint"), 7500);
            }
            return;
          }
          if (!Props[J] || (propAt[J] != null && propAt[J] > ie - 3e3)) return;
          propAt[J] = ie;
          let Z = E.querySelector(".props");
          Z || ((Z = document.createElement("div")), (Z.className = "props"), E.appendChild(Z));
          let Ct = document.createElement("div");
          ((Ct.className = "prop prop-" + J),
            $e && Ct.style.setProperty("--car", $e),
            (Ct.innerHTML = Props[J]().replace(/pf(fb|ug)/g, "pf$1" + Math.floor(ie))));
          let ve = stage.current.fireLine,
            Be = ve && ve.words.length ? ve.words.map((Et) => Et.s) : [nt.trim()],
            rn = Ct.querySelector(".trail");
          (rn &&
            ((rn.style.fontFamily = z ? getComputedStyle(z).fontFamily : ""),
            Be.forEach((Et, on) => {
              let Yr = document.createElement("span");
              ((Yr.textContent = Et), Yr.style.setProperty("--k", String(Be.length - 1 - on)), rn.appendChild(Yr));
            })),
            Ct.querySelectorAll(".cap").forEach((Et) => {
              Et.textContent = Be.join(" ");
            }),
            Z.appendChild(Ct));
          let photo = Ct.querySelector("canvas.ph");
          if (photo) {
            let g = photo.getContext("2d"),
              col = stage.current.col.map(rgbText),
              bg = g.createLinearGradient(0, 0, 480, 340),
              txt = Be.join(" ").toUpperCase(),
              size = 64;
            (bg.addColorStop(0, col[1]), bg.addColorStop(1, col[0]));
            ((g.fillStyle = bg), g.fillRect(0, 0, 480, 340), (g.fillStyle = "rgba(0,0,0,.35)"), g.fillRect(0, 0, 480, 340));
            g.globalCompositeOperation = "screen";
            genX && gen.draw(genX);
            [picCanvas, sparks].forEach((c) => c.width && g.drawImage(c, 0, 0, 480, 340));
            g.globalCompositeOperation = "source-over";
            do g.font = `900 ${size}px ${z ? getComputedStyle(z).fontFamily : "sans-serif"}`;
            while (g.measureText(txt).width > 430 && (size -= 4) > 18);
            ((g.textAlign = "center"),
              (g.fillStyle = "#fff"),
              (g.shadowColor = "#000"),
              (g.shadowBlur = 12),
              g.fillText(txt, 240, 170 + size / 3));
          }
          let An = PROP_TIME[J] || 3e3;
          setTimeout(() => Ct.remove(), An);
        },
        fireEffect = (kind, el) => {
          if (Calm.on && !stage.current.forceFx) return; // (somebody is playing)
          let E = stage.current,
            now = performance.now(),
            box = rootRef.current,
            W = innerWidth,
            H = innerHeight;
          if (firedAt[kind] > now - 700) return;
          firedAt[kind] = now;
          let r = el ? el.getBoundingClientRect() : { left: W / 2, top: H / 2, width: 0, height: 0 },
            x = r.left + r.width / 2,
            y = r.top + r.height / 2;
          if (((thump = 1), kind.startsWith("c:"))) {
            ((flashColor = (ModWords[kind.slice(2)] || {}).c || WordColors[kind.slice(2)]), (flash = 0.55));
            return;
          }
          let fx = EffectParts[kind];
          if (!fx) return;
          E.Q.fx && !E.forceFx && (Finds.add(kind, E.stats), E.prefs.moves !== 1 && !E.storyOn && E.extra.combo(kind));
          if (
            (fx.cls && (box.classList.add("fx-" + fx.cls), (classTill[fx.cls] = now + (fx.dur || 1e3))),
            fx.flash && (flash = Math.max(flash, fx.flash)),
            fx.shake && (shake = Math.max(shake, fx.shake)),
            fx.boom && burst(x, y, fx.boom),
            fx.ring && rings.push({ x: x, y: y, life: 1 }),
            fx.trick && (E.trick = !0),
            fx.works)
          )
            for (let ve = 0; ve < 6; ve++)
              setTimeout(() => {
                (burst(W * (0.15 + Math.random() * 0.7), H * (0.12 + Math.random() * 0.4), 0.9), (flash = Math.max(flash, 0.12)));
              }, ve * 260);
          fx.fx &&
            (!E.storyOn || E.forceFx) &&
            !(window.__songOwn && !E.forceFx && E.extra.song.skip.has(fx.fx)) &&
            (Gfx.v.scene || E.forceFx) &&
            E.stage.play(fx.fx, x, y, E.forceFx);
          fx.prop && playProp(fx.prop, kind, el);
          let count = Math.round((fx.n || 0) * Math.min(1.5, E.prefs.power / 100) * Math.min(1.6, Gfx.v.parts));
          for (let ve = 0; ve < count; ve++) {
            let Be = Math.random() * 6.283,
              rn = 120 + Math.random() * 380;
            fx.drop
              ? bits.push({
                  k: "drop",
                  x: Math.random() * W,
                  y: -Math.random() * H * 0.3,
                  vx: -60,
                  vy: 900 + Math.random() * 500,
                  life: 1.6,
                })
              : fx.sky
                ? bits.push({
                    k: "g",
                    g: fx.g,
                    c: fx.c,
                    x: Math.random() * W,
                    y: -20 - Math.random() * 200,
                    vx: Math.random() * 40 - 20,
                    vy: 60 + Math.random() * 90,
                    life: 3,
                    s: 14 + Math.random() * 18,
                    rot: 0,
                    vr: Math.random() - 0.5,
                    grav: 0,
                  })
                : fx.ember
                  ? bits.push({
                      k: "ember",
                      x: ve % 2 ? Math.random() * W : x + (Math.random() - 0.5) * r.width,
                      y: ve % 2 ? H + 10 : y,
                      vx: Math.random() * 60 - 30,
                      vy: -(150 + Math.random() * 350),
                      life: 1.6,
                      s: 2 + Math.random() * 4,
                    })
                  : fx.coin
                    ? bits.push({
                        k: "coin",
                        x: x,
                        y: y,
                        vx: Math.cos(Be) * rn,
                        vy: -300 - Math.random() * 500,
                        life: 2,
                        s: 8 + Math.random() * 8,
                        rot: Math.random() * 6,
                        vr: 6 + Math.random() * 8,
                        grav: 1100,
                      })
                    : fx.lines
                      ? bits.push({
                          k: "line",
                          x: W / 2,
                          y: H / 2,
                          a: Be,
                          d: 40 + Math.random() * 200,
                          v: 1400 + Math.random() * 1400,
                          life: 0.7,
                        })
                      : fx.g &&
                        bits.push({
                          k: "g",
                          g: fx.g,
                          c: fx.c,
                          x: x,
                          y: y,
                          vx: Math.cos(Be) * rn,
                          vy: Math.sin(Be) * rn - (fx.lift ? 150 : 0),
                          life: 1.6,
                          s: 16 + Math.random() * 22,
                          rot: Math.random() - 0.5,
                          vr: (Math.random() - 0.5) * 3,
                          grav: fx.lift ? -60 : 300,
                        });
          }
          bits = bits.slice(-500);
        };
      ((stage.current.tow = makeTow(rootRef.current)),
        (stage.current.stage = makeStage(rootRef.current)),
        Finds.load(),
        (stage.current.extra = makeExtra(rootRef.current, stage.current)),
        (stage.current.flash = (v) => (flash = Math.max(flash, v))),
        (stage.current.react = (c, ms) => (rootRef.current.classList.add("fx-" + c), (classTill[c] = performance.now() + ms))),
        (stage.current.fireWord = (k, el, words) => {
          let E = stage.current;
          ((firedAt[k] = -1e9), delete propAt[k]);
          for (let ie in propAt) delete propAt[ie];
          ((E.fireLine = { words: words.map((s) => ({ s })) }), (E.dbgWord = el.textContent), (E.forceFx = !0));
          fireEffect(k, el);
          ((E.forceFx = !1), (E.dbgWord = null));
        }),
        (stage.current.stageInfo = Object.fromEntries(Object.keys(Stage).map((k) => [k, Stage[k].d]))),
        (stage.current.swapCar = (k, c) => {
          let b = rootRef.current.querySelector(".xi .buddy");
          if (!b || !b.firstChild || b._k === k + c) return;
          b._k = k + c;
          c && b.style.setProperty("--car", c);
          b.firstChild.innerHTML = Art[k]();
          b.classList.remove("swap");
          void b.offsetWidth;
          b.classList.add("swap");
          stage.current.stats.rides++;
          thump = 1;
        }),
        (stage.current.puff = (px, py, c, r) => {
          bits.push({
            k: "puff",
            x: px,
            y: py,
            vx: -40 - Math.random() * 70,
            vy: -12 - Math.random() * 30,
            life: 0.9,
            s: r,
            c,
          });
        }),
        (stage.current.fire = fireEffect),
        (stage.current.dbg = (_, H) => {
          firedAt[_] = -1e9;
          for (let ie in propAt) delete propAt[ie];
          let z = rootRef.current && (rootRef.current.querySelector('.w[data-s="now"]') || rootRef.current.querySelector(".shot .w")),
            E = stage.current;
          ((E.fireLine =
            z && z.parentElement
              ? {
                  words: [...z.parentElement.querySelectorAll(".w")].map((ie) => ({
                    s: [...ie.childNodes]
                      .filter((re) => re.className !== "ext")
                      .map((re) => re.textContent)
                      .join(""),
                  })),
                }
              : { words: [{ s: H || "debug" }, { s: "mode" }] }),
            (E.dbgWord = H || null),
            (E.forceFx = !0),
            fireEffect(_, z),
            (E.forceFx = !1),
            (E.dbgWord = null));
        }),
        (window.__lyr = stage.current),
        (stage.current.hype = () => {
          if (Calm.on) return;
          ((flash = 0.4), burst(window.innerWidth / 2, window.innerHeight / 2, 1));
        }));
      let frame = (now) => {
          raf = requestAnimationFrame(frame);
          let Q = Gfx.Q,
            t05 = performance.now();
          // behind the menu, and when the song has been paused for a while, fewer pictures are enough
          let cap6 = Q.cap || 0,
            calm6 = Menu.isOpen
              ? Gfx.v.glass
                ? 50
                : 120 // (nothing of the show can be seen)
              : clock.current.playing || now - mouseAt < 3000
                ? 0
                : now - (stage.current.playedAt || 0) > 5000
                  ? // (nobody has touched anything for three minutes, and nothing plays)
                    now - Math.max(mouseAt, stage.current.playedAt || 0) > 18e4
                    ? 90
                    : stage.current.lines.length
                      ? 45
                      : 33
                  : 0;
          clock.current.playing && (stage.current.playedAt = now);
          calm6 > cap6 && ((cap6 = calm6), Gfx.calm(now));
          if (!Gfx.due(now, lastFrame, cap6)) return Gfx.tick(now, 0);
          let dtReal = Math.max(0, Math.min(0.25, (now - lastFrame) / 1e3)),
            dt = Math.min(0.05, dtReal);
          lastFrame = now;
          fr5++;
          dt *= stage.current.slow || 1;
          let E = stage.current,
            box = rootRef.current,
            pos = songNow(),
            playing = clock.current.playing,
            idx = 0;
          for (; idx + 1 < E.lines.length && E.lines[idx + 1].t <= pos + 0.1;) idx++;
          if (idx !== E.idx) {
            let y = box.querySelector(`.cam .xi [data-i="${E.idx}"]`);
            (y &&
              Array.from(y.children).forEach((M) => {
                M.dataset.s && (M.dataset.s = "sung");
              }),
              (E.idx = idx),
              setCur(idx));
          }
          E.re = pos;
          colNow = colNow
            ? colNow.map((c, i) =>
                c.map(
                  (v, k) => v + ((window.__songOwn && E.extra.song.cols ? E.extra.song.cols : E.col)[i][k] - v) * (1 - Math.exp(-dt * 2.6)),
                ),
              )
            : E.col.map((c) => c.slice());
          let au = window.__audio,
            hears = !!au && au.on && now - au.at < 700 && au.bpm > 0;
          hears !== box.classList.contains("live") && box.classList.toggle("live", hears);
          let tempo = hears ? { bpm: au.bpm, off: pos - (now - au.beatAt) / 1e3 } : E.beat || { bpm: 100, off: 0 },
            phase = (((((pos - tempo.off) * tempo.bpm) / 60) % 1) + 1) % 1;
          if (hears) {
            ((thump = Math.max(thump, au.bass * 0.9)),
              au.drop &&
                au.drop !== lastDrop &&
                ((lastDrop = au.drop), (dropAt = now), (flash = Math.max(flash, 0.3)), (shake = Math.max(shake, 0.25))));
            let y = box.querySelector(".brk-eq .eq");
            if (y && au.spec)
              for (let M = 0; M < y.children.length; M++)
                y.children[M].style.transform = `scaleY(${(0.06 + (au.spec[M % au.spec.length] || 0) * 0.94).toFixed(3)})`;
          }
          let beat = playing ? Math.exp(-phase * 5) : 0;
          E.tow.tick(dt, pos, beat, playing, E.puff);
          Mods.frame({ E, root: box, re: pos, now, dt, beat, phase, bpm: tempo.bpm, playing, live: hears ? au : null, cols: colNow });
          E.stage.tick(colNow.map(rgbText));
          E.extra.tick({
            dt: dt,
            now: now,
            re: pos,
            beat: beat,
            phase: phase,
            bpm: tempo.bpm,
            live: hears ? au : null,
            playing: playing,
            idx: idx,
            cols: colNow,
          });
          (Quiz.set(E.prefs.party || 0), Quiz.frame({ S: E, re: pos, playing: playing }));
          Arcade.set(Arcade.IDS[E.prefs.party || 0]);
          Arcade.d && Arcade.frame({ S: E, re: pos, playing, dt, beat, phase, bpm: tempo.bpm, cols: colNow.map(rgbText) });
          autoMove(E, box, {
            now: now,
            n: beats,
            playing: playing,
            energy: E.E == null ? 0.5 : E.E,
            big: E.chorus && E.part ? "c" + E.part.n : dropAt > 0 && now - dropAt < 300 ? "d" + lastDrop : "",
          });
          ((thump *= Math.pow(0.02, dt)), (flash *= Math.pow(0.01, dt)), (shake *= Math.pow(0.03, dt)));
          Calm.on && ((flash = shake = 0), (camTo.rz = camTo.x = 0), (camTo.sc = 1));
          let energyNow = E.E == null ? 0.5 : E.E,
            moodNow = E.M,
            kick = Math.min(1.4, beat * (0.3 + energyNow * 0.9) + thump * 0.6),
            power = (E.prefs.power / 100) * moodNow.power * (0.5 + energyNow),
            rainNow = E.R;
          if (
            ((showTime +=
              dt *
              (E.prefs.speed / 100) *
              moodNow.speed *
              (0.6 + energyNow * 0.8) *
              (playing ? (E.chorus ? 1.3 : 1) + kick : E.idleStyle ? 0.9 : 0.15)),
            playing && !Calm.on && phase < lastPhase - 0.5)
          ) {
            if (
              (beats++,
              energyNow > 0.7 &&
                beats % 4 === 0 &&
                ((camTo.rz = (Math.random() - 0.5) * 9), (camTo.sc = 1 + Math.random() * 0.12), (camTo.x = (Math.random() - 0.5) * 60)),
              (moodFamily(E.mood) === "hyper" || moodFamily(E.mood) === "fierce") && energyNow > 0.8 && (shake = Math.max(shake, 0.15)),
              E.atmo && moodFamily(E.mood) === "hyper" && energyNow > 0.6)
            )
              for (let y = 0; y < 10; y++)
                bits.push({
                  k: "line",
                  x: innerWidth / 2,
                  y: innerHeight / 2,
                  a: Math.random() * 6.283,
                  d: 60 + Math.random() * 150,
                  v: 1600 + Math.random() * 1200,
                  life: 0.45,
                });
            (E.atmo && moodFamily(E.mood) === "fierce" && energyNow > 0.55 && Math.random() < 0.22 && lightning(),
              moodFamily(E.mood) === "hyper" && energyNow > 0.85 && (flash = Math.max(flash, 0.1)));
          }
          if (((lastPhase = phase), energyNow <= 0.7)) {
            let y = Math.pow(0.15, dt);
            ((camTo.rz *= y), (camTo.x *= y), (camTo.sc = 1 + (camTo.sc - 1) * y));
          }
          let lineEl = box.querySelector(`.cam .xi [data-i="${idx}"]`);
          lineEl &&
            E.lines[idx] &&
            E.lines[idx].words.forEach((y, M) => {
              let B = lineEl.children[M];
              if (!B) return;
              let R = E.Q.lineOnly ? (pos >= E.lines[idx].t - 0.05 ? "sung" : "") : pos >= y.b ? "sung" : pos >= y.a - 0.08 ? "now" : "";
              if (R === "now" && y.hold) {
                let Ce = Math.max(0, Math.min(1, (pos - y.a) / Math.max(0.5, y.b - y.a)));
                B.style.setProperty("--hp", Ce.toFixed(3));
                let rt = B.lastChild;
                if (rt && rt.className === "ext" && rt.dataset.ch) {
                  let ze = Math.min(7, Math.floor(Ce * 8));
                  rt._n !== ze &&
                    (ze < (rt._n || 0) || B.getBoundingClientRect().right < window.innerWidth * 0.9) &&
                    ((rt._n = ze), (rt.textContent = rt.dataset.ch.repeat(ze)));
                }
                if (E.Q.fx && now - (B._sp || 0) > 160) {
                  B._sp = now;
                  let ze = B.getBoundingClientRect();
                  for (let Tt = 0; Tt < 3 + Ce * 5; Tt++) {
                    let wn = Math.random() * 6.3,
                      In = 60 + Math.random() * 160;
                    sparksLive.push({
                      x: ze.right - 4,
                      y: ze.top + ze.height * Math.random(),
                      vx: Math.cos(wn) * In + 80,
                      vy: Math.sin(wn) * In,
                      life: 0.7,
                      c: Tt % 3,
                    });
                  }
                }
              }
              if ((B.dataset.s || "") === R) return;
              let Me = R === "now";
              if (
                ((B.dataset.s = R),
                !!Me &&
                  E.prefs.party !== 4 &&
                  E.extra.fresh(idx, M, now) &&
                  ((thump = 1),
                  E.stats.words++,
                  E.extra.word(y, B, idx, M),
                  y.kw && !y.kw.startsWith("s_") && (E.stats.fx[y.kw] = (E.stats.fx[y.kw] || 0) + 1),
                  nameMood(E.gk, y) && !E.extra.took && !E.prefs.keywords && E.Q.fx
                    ? ((E.fireLine = E.lines[idx]), fireEffect(nameMood(E.gk, y), B))
                    : E.prefs.chaos &&
                      E.Q.fx &&
                      M === 0 &&
                      !E.storyOn &&
                      now - (E.chaosAt || 0) > 4200 &&
                      Math.random() < 0.5 &&
                      ((E.chaosAt = now),
                      (E.fireLine = E.lines[idx]),
                      fireEffect(
                        Math.random() < 0.5
                          ? "s_" + Object.keys(Stage)[Math.floor(Math.random() * Object.keys(Stage).length)]
                          : RIDE_KINDS[Math.floor(Math.random() * RIDE_KINDS.length)],
                        B,
                      )),
                  y.punch || y.hold))
              ) {
                let Ce = B.getBoundingClientRect();
                Calm.on || ((flash = 0.25), burst(Ce.left + Ce.width / 2, Ce.top + Ce.height / 2, 0.5));
              }
            });
          E.stays6 && stayLine(box, E, idx);
          if (
            lineEl &&
            E.lines[idx + 1] &&
            E.lines[idx + 1].words.length &&
            E.lines[idx].words.length &&
            !E.stairs &&
            !sameLine(E.lines, idx, idx + 1)
          ) {
            let lw = E.lines[idx].words[E.lines[idx].words.length - 1],
              nx = E.lines[idx + 1].t - 0.1,
              lead = Math.min(0.32, (nx - lw.b) * 0.7);
            lead > 0.07 &&
              !E.turnNext &&
              pos > nx - lead &&
              pos < nx + 0.2 &&
              !lineEl.classList.contains("out") &&
              (lineEl.style.setProperty("--out", Math.max(0.14, lead).toFixed(2) + "s"),
              lineEl.classList.add("out"),
              box.querySelectorAll(".cam .stay6").forEach((e) => e.classList.add("gone6")));
            pos < nx - lead - 0.4 && lineEl.classList.contains("out") && lineEl.classList.remove("out");
          }
          tempo.bpm !== E.btWas &&
            ((E.btWas = tempo.bpm), box.style.setProperty("--bt", (60 / Math.max(50, Math.min(210, tempo.bpm))).toFixed(3) + "s"));
          // the song itself may turn: a beat switch, a dark quiet part
          if (playing) {
            let S4 = E.plan && E.plan.sections,
              pa = E.part,
              nextTurn = 99;
            if (S4 && pa)
              for (let i = pa.n + 1; i < S4.length; i++)
                if (S4[i].turn) {
                  nextTurn = E.lines[S4[i].start].t - pos;
                  break;
                }
            let kEar = E.meta ? songId(E.meta.artist, E.meta.track) : "";
            kEar && Ear.key !== kEar && Ear.reset(kEar);
            let m4 = Ear.tick({
              fixed: E.prefs.mood || E.prefs.arc,
              now: now,
              pos: pos,
              au: au,
              playing: playing,
              mood: E.mood,
              song: E.mood,
              g: E.gk,
              next: nextTurn,
            });
            m4 && !E.prefs.mood && !E.prefs.arc && pa && E.setTurn({ key: E.sKey, mood: m4, from: idx, chapter: pa.chapter });
          }
          let ease = 1 - Math.exp(-dt * 7);
          ((camAt.rz += (camTo.rz - camAt.rz) * ease), (camAt.x += (camTo.x - camAt.x) * ease), (camAt.sc += (camTo.sc - camAt.sc) * ease));
          let charge = pressedAt ? Math.min(1, (now - pressedAt) / 1200) : 0,
            shakeX = (Math.sin(now * 0.071) + Math.sin(now * 0.113 + 1)) * 0.27 * (shake + charge * 0.4) * 40 * power,
            shakeY = (Math.sin(now * 0.083 + 2) + Math.sin(now * 0.127)) * 0.27 * (shake + charge * 0.4) * 40 * power;
          box.querySelector(".cam").style.transform =
            `perspective(900px) translate(${shakeX + E.extra.jx}px, ${shakeY + E.extra.jy}px) rotateY(${mouse.x * 9}deg) rotateX(${mouse.y * 7}deg) rotateZ(${camAt.rz}deg) translateX(${camAt.x}px) scale(${(1 + kick * 0.035 + charge * 0.12) * camAt.sc * E.extra.sc})`;
          let section = E.plan ? E.plan.section[idx] : 0;
          if (section !== lastSection) {
            if (lastSection !== -1 && !Calm.on) {
              let y = CAMERA_MOVES[(section * 7 + E.seed) % CAMERA_MOVES.length];
              (box.classList.add("fx-" + y), (classTill[y] = now + 1300), energyNow > 0.7 && (flash = Math.max(flash, 0.12)));
            }
            lastSection = section;
          }
          let lastL = E.lines[E.lines.length - 1],
            lastW = lastL && lastL.words[lastL.words.length - 1],
            Tl = !!E.dur && pos > Math.max(E.dur - 7, lastW ? Math.min(lastW.b + 0.8, E.dur - 1.5) : 0) && pos < E.dur + 5;
          Tl !== E.ending && ((E.ending = Tl), E.setEnding(Tl));
          for (let y in classTill)
            now > classTill[y] &&
              (box.querySelectorAll(".w[data-s]:not([data-s=''])").forEach((w) => (w.dataset.done = "1")),
              box.classList.remove("fx-" + y),
              delete classTill[y]);
          flash < 0.03 && (flashColor = "#fff");
          if (!E.landOn) landAt = now + 1500;
          let flashEl = box.querySelector(".fl"),
            tilesEl = box.querySelector(".tiles");
          (tilesEl && tilesEl.style.setProperty("--beat", beat.toFixed(2)),
            (flashEl.style.background = window.__songOwn ? E.extra.song.tint : flashColor),
            (flashEl.style.opacity = Math.min(E.readable ? 0.3 : 1, (window.__songOwn ? 0.45 : 1) * flash * Math.min(1, power))));
          let world = E.stairs,
            worldEl = box.querySelector(".xi .world"),
            buddy = worldEl && worldEl.querySelector(".buddy");
          world !== lastRide && ((lastRide = world), (hop.g = -1), (camY = null), (camX = null));
          let landX = 0;
          if (world && buddy && world.steps.length) {
            let y = E.lines[idx] ? E.lines[idx].words : [],
              M = 0;
            y.forEach((ze, Tt) => {
              pos >= ze.a - (world.hop ? 0.08 : 0.5) && (M = Tt);
            });
            let B = Math.min(world.steps.length - 1, (world.cum[idx] || 0) + M),
              nl = E.lines[idx + 1],
              R;
            !world.hop && nl && nl.words.length && pos >= nl.t - 0.5 && world.cum[idx + 1] != null && (B = world.cum[idx + 1]);
            R = world.steps[B];
            let Me = 0;
            if (world.hop) {
              let ze = R.x + R.w / 2,
                Tt = R.y + (world.kind === "balloons" ? 4 : 0);
              if ((hop.g < 0 && ((hop.g = B), (hop.x = ze), (hop.y = Tt), (hop.t0 = now - 9999)), B !== hop.g)) {
                ((hop.fx = hop.x), (hop.fy = hop.y), (hop.g = B), (hop.t0 = now));
                let jo = y[M + 1] ? y[M + 1].a : E.lines[idx + 1] ? E.lines[idx + 1].t : pos + 1;
                ((hop.dur = Math.max(110, Math.min(480, 48e3 / tempo.bpm, (jo - pos) * 850))),
                  (hop.flip = ze < hop.x - 1 ? -1 : ze > hop.x + 1 ? 1 : hop.flip),
                  (hop.spin = !!E.trick),
                  (E.trick = !1));
              }
              let wn = Math.min(1, (now - hop.t0) / hop.dur),
                In = wn < 1;
              if (In)
                ((hop.x = hop.fx + (ze - hop.fx) * (1 - (1 - wn) * (1 - wn))),
                  (hop.y = hop.fy + (Tt - hop.fy) * wn - Math.sin(wn * Math.PI) * world.unit * (hop.spin ? 1.8 : 0.9)));
              else {
                if (hop.air) {
                  hop.sq = 0.35;
                  let jo = buddy.getBoundingClientRect();
                  for (let Al = 0; Al < 12; Al++)
                    sparksLive.push({
                      x: jo.left + jo.width / 2,
                      y: jo.bottom,
                      vx: (Math.random() - 0.5) * 320,
                      vy: -Math.random() * 140,
                      life: 0.5,
                      c: Al % 3,
                    });
                }
                ((hop.x = ze), (hop.y = Tt));
              }
              ((hop.air = In), (hop.sq *= Math.pow(0.002, dt)));
              let Bc = hop.sq + (In ? -0.12 : beat * 0.14);
              ((buddy.dataset.air = In ? "1" : ""),
                (buddy.style.transform = `translate(${hop.x - world.cw / 2}px, ${hop.y - world.ch}px) rotate(${In && hop.spin ? wn * 360 * hop.flip : 0}deg) scale(${hop.flip * (1 + Bc)}, ${1 - Bc})`));
            } else {
              let ze = R.x + R.w + world.lead;
              (hop.g < 0 && ((hop.g = B), (hop.x = ze)), (hop.g = B));
              let Tt = hop.x + (ze - hop.x) * Math.min(1, dtReal * 6);
              ((buddy.dataset.move = Math.abs(Tt - hop.x) > dt * 30 ? "1" : ""),
                (hop.x = Tt),
                buddy.querySelectorAll(".wh").forEach((w) => {
                  let vb = w.ownerSVGElement.viewBox.baseVal.width;
                  ((w.style.transformOrigin = `${w.dataset.x}px ${w.dataset.y}px`),
                    (w.style.transform = `rotate(${((((hop.x / ((w.dataset.r * world.cw) / vb)) * 57.3) % 360) + 360) % 360}deg)`));
                }),
                (hop.y = world.yFn(hop.x) + world.dy),
                world.kind !== "train" && (Me = (Math.atan((world.yFn(hop.x + 6) - world.yFn(hop.x - 6)) / 12) * 180) / Math.PI),
                (buddy.style.transform = `translate(${(hop.x - world.cw / 2).toFixed(1)}px, ${(hop.y - world.ch).toFixed(1)}px) rotate(${Me.toFixed(2)}deg) scaleY(${(1 - beat * 0.04).toFixed(3)})`));
            }
            let Ce = world.axis === "x" ? hop.x - world.CW * 0.62 : 0,
              rt = hop.y - world.CH * (world.axis === "x" ? 0.58 : 0.5);
            ((camX = camX === null ? Ce : camX + (Ce - camX) * Math.min(1, dtReal * 3.5)),
              (camY = camY === null ? rt : camY + (rt - camY) * Math.min(1, dtReal * (world.axis === "x" ? 2.5 : 6))),
              (worldEl.style.transform = `translate3d(${(-camX).toFixed(1)}px, ${(-camY).toFixed(1)}px, 0)`),
              (landX = camX));
          }
          if (E.landOn) {
            let y = (window.innerHeight * 16) / 9;
            Gfx.v.res >= 0.5 && (E.drift6 = (E.drift6 || 0) + dt * (world ? 0 : playing ? 17 + 10 * energyNow : 5));
            box.querySelectorAll(".ll").forEach((M) => {
              let B = (landX + (E.drift6 || 0) + mouse.x * 300) * +M.dataset.f;
              M.style.transform = `translate3d(${-(((B % y) + y) % y).toFixed(1)}px,0,0)`;
            });
          }
          ((box.dataset.idle = now - mouseAt > 2500 ? "1" : ""),
            // behind the menu only the colors of the picture can be seen, so a few dots of it are enough
            under5 !== (Menu.isOpen && now - (Menu.since || 0) > 250) && box.classList.toggle("under5", (under5 = !under5)),
            under5 && !Gfx.v.glass
              ? 0
              : !under5 && (window.__songOwn || Ways.covers || (E.landOn && now >= landAt))
                ? now > (E.cutAt || 0) && ((E.cutAt = now + 400), gen.cut(E.style))
                : (fr5 % Gfx.v.skip === 0 || gen.styles().old || !genX) &&
                  gen.draw(
                    (genX = {
                      id: E.idleStyle ? E.idleStyle.id : E.style,
                      fx: E.idleStyle ? E.idleStyle.fx : E.styleFx,
                      ms: E.styleMs,
                      w: (sz5 = under5 ? SMALL5 : Gfx.size(E.idleStyle ? E.idleStyle.id : E.style, gen.styles().old))[0],
                      h: sz5[1],
                      cw: (film5 = under5 ? FOG5 : Gfx.film())[0],
                      ch: film5[1],
                      sharp: under5 ? 0 : Math.max(0, Math.min(1.2, ((innerWidth * (devicePixelRatio || 1)) / sz5[0] - 1.1) * 0.9)),
                      post: Gfx.v.post,
                      fog: under5,
                      simple: !Gfx.v.trans,
                      flat: !Gfx.v.pic,
                      light: !!E.light4,
                      fr5,
                      now: now,
                      t: showTime,
                      beat: Math.min(1.2, kick * 0.75 + charge),
                      energy: E.idleStyle ? 0.6 : energyNow,
                      bass: hears ? au.bass : beat * 0.5,
                      n: beats,
                      seed: E.seed + (E.sKey ? castHash(E.sKey) * 80 : 0),
                      drop: Math.max(0, 1 - (now - dropAt) / 1400) * (hears ? 1 : 0),
                      cols: E.idleStyle ? E.idleStyle.cols : colNow,
                      mx: mouse.x,
                      my: -mouse.y,
                      px: ripple.x,
                      py: ripple.y,
                      pt: (now - ripple.at) / 1e3,
                      spec: spec16(hears ? au.spec : null, showTime, beat, spec4),
                    }),
                  ),
            Ways.frame(
              E,
              {
                re: pos,
                now: now,
                dt: dt,
                beat: beat,
                phase: phase,
                bpm: tempo.bpm,
                bass: hears ? au.bass : beat * 0.5,
                spec: hears ? au.spec : null,
                playing: playing,
                gl: picCanvas,
              },
              (box._w6 = box._w6 && box._w6.isConnected ? box._w6 : box.querySelector(".w6s")),
            ),
            Hint.seen || (playing && Hint.frame(E, now)),
            Ways.covers !== box.classList.contains("way-full") && box.classList.toggle("way-full", Ways.covers),
            now > warmAt && ((warmAt = now + 1200), E.warm ? gen.warm(E.warm) : E.idleStyle && (warmAt = Home.bake(gen, now))),
            (E.light4 = litGlow(gen.styles(), E)),
            E.light4 !== box.classList.contains("light") && box.classList.toggle("light", E.light4),
            (work5 =
              !under5 &&
              !!(
                bits.length ||
                sparksLive.length ||
                rainLive.length ||
                trail.length ||
                rings.length ||
                rainNow ||
                (Gfx.v.parts &&
                  (E.dress > 1 ||
                    (dressA > 0 && dressNow > 1) ||
                    (E.atmo &&
                      E.Q.fx &&
                      !Calm.on &&
                      !window.__songOwn &&
                      (E.mood !== "hyper" || energyNow > 0.6) &&
                      (E.mood !== "fierce" || bolts.length))))
              )),
            work5 !== busy5 &&
              ((busy5 = work5), (sparks.style.visibility = work5 ? "" : "hidden"), g.clearRect(0, 0, innerWidth, innerHeight)),
            work5 && (sizeSparks(), g.clearRect(0, 0, innerWidth, innerHeight)),
            (g.globalCompositeOperation = "lighter"));
          let W = innerWidth,
            H = innerHeight,
            inkCss = colNow.map(rgbText),
            barH = E.prefs.bars ? 0 : H * E.extra.bar,
            dressKind =
              ((dressA = Math.max(0, Math.min(1, dressA + (dressNow === E.dress && !window.__songOwn ? dt : -dt) * 2))),
              (dressNow == null || !dressA) && (dressNow = E.dress),
              Gfx.v.parts ? dressNow : 0);
          if (dressKind === 2 || dressKind === 6)
            for (let y = 0; y < 2; y++)
              for (let M = 0; M < 4; M++) {
                let B = Math.sin(showTime * 0.9 + M + y * 2) * 0.3,
                  R = y ? -Math.PI + 0.3 + M * 0.3 + B : -0.3 - M * 0.3 - B,
                  Me = y ? W : 0,
                  Ce = W + H;
                ((g.strokeStyle = inkCss[M % 3]),
                  [
                    [10, 0.1 + beat * 0.25],
                    [2, 0.45 + beat * 0.45],
                  ].forEach(([rt, ze]) => {
                    ((g.lineWidth = rt),
                      (g.globalAlpha = ze * dressA),
                      g.beginPath(),
                      g.moveTo(Me, H - barH),
                      g.lineTo(Me + Math.cos(R) * Ce, H - barH + Math.sin(R) * Ce),
                      g.stroke());
                  }));
              }
          if (dressKind === 3 || dressKind === 6)
            for (let y = 0, M = 56, B = W / M; y < M; y++) {
              let R =
                  hears && au.spec
                    ? (au.spec[Math.floor(Math.abs(y - 27.5))] || 0) * 1.05
                    : Math.abs(Math.sin(y * 0.37 + showTime * 3.1 + Math.sin(y * 1.31 + showTime) * 2)) * (0.35 + 0.65 * beat) +
                      thump * 0.25,
                Me = H * 0.16 * Math.min(1.2, R * (0.6 + 0.4 * Math.sin((y / M) * 3.14)));
              ((g.fillStyle = inkCss[y % 3]),
                (g.globalAlpha = 0.55 * dressA),
                g.fillRect(y * B + 2, H - barH - Me, B - 4, Me),
                (g.globalAlpha = 0.18 * dressA),
                g.fillRect(y * B + 2, barH, B - 4, Me * 0.6));
            }
          if (dressKind === 4 || dressKind === 6)
            for (let y = 0; y < 3; y++) {
              let M = W * (0.2 + y * 0.3),
                B = Math.PI / 2 + Math.sin(showTime * 0.6 + y * 2.1) * 0.5,
                R = 0.16 + beat * 0.03,
                Me = H * 1.1,
                Ce = g.createLinearGradient(M, barH, M + Math.cos(B) * Me, barH + Math.sin(B) * Me);
              (Ce.addColorStop(0, inkCss[y]),
                Ce.addColorStop(1, "rgba(0,0,0,0)"),
                (g.fillStyle = Ce),
                (g.globalAlpha = (0.22 + beat * 0.2) * dressA),
                g.beginPath(),
                g.moveTo(M, barH),
                g.lineTo(M + Math.cos(B - R) * Me, barH + Math.sin(B - R) * Me),
                g.lineTo(M + Math.cos(B + R) * Me, barH + Math.sin(B + R) * Me),
                g.fill());
            }
          if (dressKind === 5 || dressKind === 6)
            for (let y = 0; y < 2; y++) {
              let M = H * (0.3 + y * 0.12) * (1 + beat * 0.06),
                B = 28 + y * 12;
              for (let R = 0; R < B; R++) {
                let Me = (R / B) * 6.283 + showTime * (y ? -0.4 : 0.3),
                  Ce = Math.sin(Me * 3 + showTime) * 0.5 + 0.5;
                ((g.globalAlpha = (0.35 + 0.4 * Ce) * dressA),
                  (g.fillStyle = inkCss[(R + y) % 3]),
                  g.beginPath(),
                  g.arc(W / 2 + Math.cos(Me) * M * 1.5, H / 2 + Math.sin(Me) * M * 0.55, 2 + 3 * Ce + beat * 3, 0, 6.3),
                  g.fill());
              }
            }
          if (E.atmo && Gfx.v.parts && E.Q.fx && !Calm.on && !window.__songOwn) {
            let y = E.mood;
            if ((y !== motesFor && ((motesFor = y), (motes = [])), y === "melancholy")) {
              for (; motes.length < 45;)
                motes.push({
                  x: Math.random() * W,
                  y: Math.random() * H,
                  r: 2 + Math.random() * 6,
                  v: 0,
                  stick: Math.random() * 3,
                });
              ((g.lineWidth = 1.2),
                motes.forEach((M) => {
                  (M.stick > 0
                    ? (M.stick -= dt)
                    : ((M.v = Math.min(260, M.v + 90 * dt * M.r)),
                      (M.y += M.v * dt),
                      Math.random() < 0.01 && ((M.stick = Math.random() * 2), (M.v = 0))),
                    M.y > H + 10 && ((M.y = -10), (M.x = Math.random() * W)),
                    (g.globalAlpha = 0.5),
                    (g.strokeStyle = "rgba(220,235,255,.55)"),
                    (g.fillStyle = "rgba(255,255,255,.05)"),
                    g.beginPath(),
                    g.arc(M.x, M.y, M.r, 0, 6.3),
                    g.fill(),
                    g.stroke(),
                    (g.globalAlpha = 0.7),
                    (g.fillStyle = "#fff"),
                    g.fillRect(M.x - M.r * 0.4, M.y - M.r * 0.5, 1.5, 1.5));
                }),
                (g.strokeStyle = "#b8c8e8"),
                (g.globalAlpha = 0.09),
                (g.lineWidth = 1),
                g.beginPath());
              for (let M = 0; M < 40; M++) {
                let B = Math.random() * W,
                  R = Math.random() * H;
                (g.moveTo(B, R), g.lineTo(B - 8, R + 40));
              }
              g.stroke();
            } else if (y === "dreamy") {
              for (; motes.length < 22;)
                motes.push({
                  x: Math.random() * W,
                  y: Math.random() * H,
                  r: 30 + Math.random() * 90,
                  v: 8 + Math.random() * 20,
                  c: motes.length % 3,
                  ph: Math.random() * 6,
                });
              motes.forEach((M) => {
                ((M.y -= M.v * dt),
                  (M.x += Math.sin(showTime * 0.3 + M.ph) * 10 * dt),
                  M.y < -M.r && ((M.y = H + M.r), (M.x = Math.random() * W)),
                  (g.globalAlpha = 0.25 + 0.2 * Math.sin(showTime + M.ph)),
                  g.drawImage(blob(inkCss[M.c]), M.x - M.r, M.y - M.r, M.r * 2, M.r * 2));
              });
            } else if (y === "romantic") {
              for (; motes.length < 34;)
                motes.push({
                  x: Math.random() * W,
                  y: Math.random() * H,
                  vx: 20 + Math.random() * 40,
                  vy: 30 + Math.random() * 50,
                  rot: Math.random() * 6,
                  vr: Math.random() * 2 - 1,
                  s: 6 + Math.random() * 8,
                  c: ["#ffb3c7", "#ff8fab", "#ffd6e0"][motes.length % 3],
                });
              motes.forEach((M) => {
                ((M.x += (M.vx + Math.sin(showTime + M.rot) * 30) * dt),
                  (M.y += M.vy * dt),
                  (M.rot += M.vr * dt),
                  (M.y > H + 20 || M.x > W + 20) && ((M.y = -20), (M.x = Math.random() * W - 100)),
                  g.save(),
                  g.translate(M.x, M.y),
                  g.rotate(M.rot),
                  g.scale(Math.cos(M.rot * 1.7), 1),
                  (g.globalAlpha = 0.75),
                  (g.fillStyle = M.c),
                  g.beginPath(),
                  g.ellipse(0, 0, M.s, M.s * 0.55, 0, 0, 6.3),
                  g.fill(),
                  g.restore());
              });
            } else if (y === "fierce")
              ((bolts = bolts.filter((M) => (M.life -= dt * 5) > 0)),
                bolts.forEach((M) =>
                  [
                    [10, 0.25, inkCss[0]],
                    [2.5, 1, "#fff"],
                  ].forEach(([B, R, Me]) => {
                    ((g.lineWidth = B),
                      (g.globalAlpha = R * M.life),
                      (g.strokeStyle = Me),
                      g.beginPath(),
                      M.pts.forEach(([Ce, rt], ze) => (ze ? g.lineTo(Ce, rt) : g.moveTo(Ce, rt))),
                      g.stroke());
                  }),
                ));
            else if (y === "hyper")
              energyNow > 0.6 &&
                ((g.globalAlpha = beat * 0.6),
                (g.strokeStyle = inkCss[beats % 3]),
                (g.lineWidth = 14),
                g.strokeRect(7, barH + 7, W - 14, H - barH * 2 - 14));
            else {
              for (; motes.length < 40;)
                motes.push({ x: Math.random() * W, y: Math.random() * H, v: 6 + Math.random() * 14, ph: Math.random() * 6 });
              ((g.fillStyle = "#ffe9c8"),
                motes.forEach((M) => {
                  ((M.x += M.v * dt),
                    (M.y += Math.sin(showTime * 0.5 + M.ph) * 6 * dt),
                    M.x > W + 5 && (M.x = -5),
                    (g.globalAlpha = 0.25 + 0.25 * Math.sin(showTime * 2 + M.ph)),
                    g.fillRect(M.x, M.y, 2, 2));
                }));
            }
            if (y === "melancholy" || y === "chill" || y === "nostalgic") {
              let M = Math.random() * 190,
                B = Math.random() * 190;
              ((g.globalCompositeOperation = "source-over"),
                (g.globalAlpha = 0.06),
                (g.fillStyle = grain()),
                g.save(),
                g.translate(-M, -B),
                g.fillRect(0, 0, W + M, H + B),
                g.restore(),
                (g.globalCompositeOperation = "lighter"));
            }
          }
          ((bits = bits.filter((y) => (y.life -= dt) > 0)),
            bits.forEach((y) => {
              let M = Math.min(1, y.life);
              if (((g.globalAlpha = M), y.k === "line")) {
                ((y.d += y.v * dt),
                  (g.strokeStyle = "#fff"),
                  (g.lineWidth = 2),
                  g.beginPath(),
                  g.moveTo(y.x + Math.cos(y.a) * y.d, y.y + Math.sin(y.a) * y.d),
                  g.lineTo(y.x + Math.cos(y.a) * (y.d + 140), y.y + Math.sin(y.a) * (y.d + 140)),
                  g.stroke());
                return;
              }
              ((y.vy += (y.grav || 0) * dt),
                (y.x += y.vx * dt),
                (y.y += y.vy * dt),
                y.k === "drop"
                  ? ((g.strokeStyle = "#9cc9ff"),
                    (g.lineWidth = 1.5),
                    g.beginPath(),
                    g.moveTo(y.x, y.y),
                    g.lineTo(y.x - y.vx * 0.03, y.y - y.vy * 0.03),
                    g.stroke())
                  : y.k === "puff"
                    ? ((y.s += y.s * 1.5 * dt),
                      (g.globalAlpha = 0.2 * M * M),
                      (g.fillStyle = `rgb(${y.c})`),
                      g.beginPath(),
                      g.arc(y.x, y.y, y.s, 0, 6.3),
                      g.fill())
                    : y.k === "ember"
                      ? ((y.vx += Math.sin(y.y * 0.02) * 200 * dt),
                        (g.fillStyle = y.life > 1 ? "#ffd27a" : "#ff5a1f"),
                        g.beginPath(),
                        g.arc(y.x, y.y, y.s * M, 0, 6.3),
                        g.fill())
                      : y.k === "coin"
                        ? ((y.rot += y.vr * dt), coinArt(g, y.x, y.y, y.s * Math.abs(Math.cos(y.rot)) + 1, y.s, Math.cos(y.rot) > 0))
                        : ((y.rot += y.vr * dt),
                          g.save(),
                          g.translate(y.x, y.y),
                          g.rotate(y.rot),
                          (y.c = y.c || inkCss[Math.floor(y.s) % 3]),
                          g.drawImage(glyphArt(y.g, y.c, y.s * q5), -y.s, -y.s, y.s * 2, y.s * 2),
                          g.restore()));
            }),
            (rings = rings.filter((y) => (y.life -= dt * 1.8) > 0)),
            rings.forEach((y) => {
              ((g.globalAlpha = y.life),
                (g.strokeStyle = inkCss[0]),
                (g.lineWidth = 3),
                g.beginPath(),
                g.arc(y.x, y.y, 30 + (1 - y.life) * 160, 0, 6.3),
                g.stroke());
            }),
            (sparksLive = sparksLive.filter((y) => (y.life -= dt * 1.1) > 0)),
            sparksLive.forEach((y) => {
              ((y.vx *= 0.97),
                (y.vy = y.vy * 0.97 + 260 * dt),
                (g.strokeStyle = rgbText(colNow[y.c])),
                (g.globalAlpha = y.life),
                (g.lineWidth = 1 + y.life * 3),
                g.beginPath(),
                g.moveTo(y.x, y.y),
                (y.x += y.vx * dt),
                (y.y += y.vy * dt),
                g.lineTo(y.x - y.vx * 0.03, y.y - y.vy * 0.03),
                g.stroke());
            }));
          let Hc = rainNow > 3;
          (rainNow &&
            rainLive.length < 110 &&
            Math.random() < 0.7 &&
            rainLive.push({
              x: Math.random() * W,
              y: Hc ? H : 0,
              vx: Math.random() * 60 - 30,
              vy: (Hc ? -1 : 1) * (50 + Math.random() * 130),
              s: 4 + Math.random() * 11,
              a: Math.random() * 6,
            }),
            (rainLive = rainNow ? rainLive.filter((y) => y.y > -20 && y.y < H + 20) : []),
            // (only the hearts are letters. Setting a font makes the browser look at all styles again, so not in every frame)
            rainNow === 2 && rainLive.length && (g.font = "28px serif"),
            rainLive.forEach((y) => {
              ((y.x += (y.vx + Math.sin(showTime * 2 + y.a) * 40) * dt),
                (y.y += y.vy * dt * (1 + kick)),
                (y.a += dt * 3),
                (g.globalAlpha = 0.8),
                (g.fillStyle = g.strokeStyle = rainNow === 3 ? "#fff" : rgbText(colNow[Math.floor(y.s) % 3])),
                (g.lineWidth = 2),
                rainNow === 1
                  ? (g.save(), g.translate(y.x, y.y), g.rotate(y.a), g.fillRect(-y.s / 2, -3, y.s, 6 * Math.sin(y.a * 2)), g.restore())
                  : rainNow === 2
                    ? g.fillText("\u2665", y.x, y.y)
                    : (g.beginPath(), g.arc(y.x, y.y, rainNow === 5 ? y.s * 1.5 : y.s / 3, 0, 6.3), rainNow === 5 ? g.stroke() : g.fill()));
            }),
            (trail = trail.filter((y) => (y.life -= dt * 0.9) > 0)),
            (g.lineCap = "round"),
            trail.forEach((y, M) => {
              M &&
                ((g.globalAlpha = y.life),
                (g.strokeStyle = rgbText(colNow[Math.floor(M / 12) % 3])),
                (g.lineWidth = y.life * 18),
                g.beginPath(),
                g.moveTo(trail[M - 1].x, trail[M - 1].y),
                g.lineTo(y.x, y.y),
                g.stroke());
            }),
            (g.globalAlpha = 1));
          Band.frame(
            E,
            {
              dt: dt,
              now: now,
              re: pos,
              beat: beat,
              phase: phase,
              bpm: tempo.bpm,
              live: hears ? au : null,
              playing: playing,
              cols: colNow,
            },
            box,
            under5 || box.classList.contains("taken"),
          );
          Gfx.tick(now, Math.max(0.1, performance.now() - t05));
        },
        mouseMove = (_) => {
          if (((mouseAt = performance.now()), dragged)) {
            let H = _.clientX - dragged.x,
              z = _.clientY - dragged.y;
            dragged.el.style.transform = `translate(${H}px, ${z}px) rotate(${H * 0.12}deg) scale(1.25)`;
          } else pressedAt && (trail = trail.concat({ x: _.clientX, y: _.clientY, life: 1 }).slice(-90));
          ((mouse.x = _.clientX / window.innerWidth - 0.5),
            (mouse.y = _.clientY / window.innerHeight - 0.5),
            sparksLive.push({ x: _.clientX, y: _.clientY, vx: Math.random() * 80 - 40, vy: -40, life: 0.6, c: sparksLive.length % 3 }));
        },
        mouseDown = (_) => {
          if (
            _.target.closest(
              ".typebar, .rm7 button, .rm-panel, .f5-p, .f5-c, .f5-o, .f5-map, .bar4, .mn4, .hm4-lists, .gap4, .name4, .syncbar, .ask5",
            )
          )
            return;
          _.preventDefault();
          if (stage.current.extra.fest.mouse(_) || stage.current.extra.room.mouse(_)) return;
          if (stage.current.tow.hit(_.clientX, _.clientY)) return stage.current.tow.honk();
          let H = _.target.closest(".w");
          H ? ((dragged = { el: H, x: _.clientX, y: _.clientY }), (H.style.transition = "none")) : (pressedAt = performance.now());
        },
        mouseUp = (_) => {
          if (dragged) {
            ((dragged.el.style.transition = "transform 1.1s cubic-bezier(.2,2.4,.3,1)"),
              (dragged.el.style.transform = ""),
              (dragged = null),
              burst(_.clientX, _.clientY, 0.4));
            return;
          }
          if (!pressedAt) return;
          let H = Math.min(1, (performance.now() - pressedAt) / 1200);
          ((pressedAt = 0), (flash = H * 0.6), burst(_.clientX, _.clientY, H));
        },
        keyDown = (_) => {
          if (window.__typing || stage.current.extra.key(_)) return;
          _.key === "Escape"
            ? close()
            : _.key === " "
              ? (_.preventDefault(), playerCommand("playpause"))
              : _.key === "t"
                ? live().tap()
                : _.key === "h"
                  ? live().hype()
                  : "012345678".includes(_.key)
                    ? live().set({ scene: +_.key })
                    : _.key === "r"
                      ? live().surprise()
                      : _.key === "s"
                        ? live().set({ flow: (live().prefs.flow + 1) % 3 })
                        : _.key === "l" && live().set({ translate: (live().prefs.translate + 1) % 4 });
        },
        live = () => stage.current,
        listeners = [
          ["resize", resize],
          ["mousemove", mouseMove],
          ["mousedown", mouseDown],
          ["mouseup", mouseUp],
          ["keydown", keyDown],
        ];
      return (
        listeners.forEach(([_, H]) => window.addEventListener(_, H)),
        (raf = requestAnimationFrame(frame)),
        () => {
          (cancelAnimationFrame(raf), stage.current.extra.dispose(), listeners.forEach(([_, H]) => window.removeEventListener(_, H)));
          gen.dispose();
          ((picCanvas.width = picCanvas.height = sparks.width = sparks.height = 0),
            (sparksLive = []),
            (bits = []),
            (rainLive = []),
            (trail = []),
            (motes = []));
        }
      );
    }, []));
  // how the line before turns into line C, when a mod has something for it
  let turnOf = (C) => {
    let a = rows[C - 1],
      b = rows[C];
    if (
      !a ||
      !b ||
      !a.words.length ||
      !b.words.length ||
      prefs.turns === 3 ||
      hold4 ||
      way6 ||
      riding ||
      own ||
      Calm.needs(prefs) ||
      !level.fx ||
      sameLine(rows, C - 1, C)
    )
      return null;
    let first = plan.section[C] !== plan.section[C - 1];
    return Turns.into(C, {
      key: sKey,
      how: [2, 1, 3][prefs.turns || 0] || 3,
      fix: prefs.turns > 3 ? Object.keys(Turns.list).find((k) => Turns.list[k].n === Options.turns[prefs.turns]) : "",
      g: genre,
      m: mood,
      b: moodFamily(mood),
      e: energy,
      chorus: inChorus,
      first,
    });
  };
  let turnNow = turnOf(cur);
  stage.current.turnNext = !!turnOf(cur + 1);
  React.useEffect(() => {
    if (!turnNow || !stage.current.react) return;
    stage.current.react("turn-" + turnNow.id, turnNow.ms);
    turnNow.hit &&
      turnNow.hit({
        old: rootRef.current.querySelector(`.cam .shot[data-i="${cur - 1}"]`),
        new: rootRef.current.querySelector(`.cam .shot[data-i="${cur}"]`),
        ms: turnNow.ms,
      });
  }, [cur, song.track, turnNow && turnNow.id]);
  let line = hold4 ? void 0 : rows[cur];

  stage.current.storyOn = !!way6;
  stage.current.nolyr = !rows.length && !!song.track && lyric !== null && !hold4;
  stage.current.home = !song.track;
  let nextSung = line && !line.words.length ? rows.slice(cur + 1).find((C) => C.words.length) : null,
    breakLength = line && !line.words.length ? (nextSung ? nextSung.t : Math.max(line.t + 6, song.dur || 0)) - line.t : 0,
    inBreak = !own && !riding && breakLength >= 4 && !opening && !!rows.length,
    rideLines = [];
  for (let C = cur - (ridePlan.axis === "x" ? 6 : 2); C <= cur + (ridePlan.axis === "x" ? 1 : 2); C++)
    rows[C] && (prefs.flow === 2 || (C >= part.start && C <= part.end)) && rideLines.push(C);
  let colorWords = !prefs.keywords,
    roman =
      line &&
      line.text &&
      prefs.party !== 2 &&
      prefs.party !== 4 &&
      (prefs.translate >= 2 || (prefs.roman || 0) !== 1) &&
      /[\uac00-\ud7a3]/.test(line.text)
        ? romanize(line.text)
        : "",
    translation =
      line && line.text && wantsWords && foreign
        ? translated.map[line.text] ||
          (translated.status === "pending" ? "Translating..." : translated.status === "done" ? "" : translated.status)
        : "";
  return React.createElement(
    "div",
    {
      ref: rootRef,
      "data-cs": prefs.chaos ? part.n : void 0,
      className: `ls ${way6 ? "way-on" : ""} ${fest77 && prefs.party === 2 ? "fw" + fest77 : ""} ${prefs.chaos ? "chaos" : ""} mood-${moodFamily(mood)} mood-${mood} ${prefs.tape ? "tape" : ""} ${readable ? "readable" : ""} ${stage.current.light4 ? "light" : ""} ${onLand ? "landed" : ""} ${song.track ? "" : "home"}`,
      style: {
        "--a": rgbText(colors[0]),
        "--b": rgbText(colors[1]),
        "--c": rgbText(colors[2]),
        // which way this line goes, for transitions: 1 or -1
        "--dir": cur % 2 ? 1 : -1,
      },
    },
    React.createElement("canvas", { ref: pictureRef, className: onLand ? "off" : "" }),
    React.createElement(
      Keep,
      {
        id: onLand ? (land ? "l-" + land : `l-${mood}-${prefs.chaos ? (part.n * 3 + seed) % 8 : ""}-${(part.n + seed) % 2}`) : "",
        ms: 1500,
      },
      onLand &&
        React.createElement(Landscape, {
          mood: prefs.chaos
            ? ["hyper", "melancholy", "dreamy", "romantic", "fierce", "chill", "nostalgic", "uplifting"][(part.n * 3 + seed) % 8]
            : moodFamily(mood),
          land,
          v: (part.n + seed) % 2,
        }),
    ),
    React.createElement("div", { className: "vg" }),
    React.createElement("div", { className: `grade g-${level.fx ? gradeName : "none"}` }),
    React.createElement(
      Keep,
      {
        id:
          level.fx &&
          !prefs.extras &&
          prefs.party !== 3 &&
          cast.marquee &&
          !riding &&
          !way6 &&
          energy > 0.6 &&
          line &&
          line.words.length > 0
            ? "mq" + part.n
            : "",
        ms: 800,
      },
      level.fx &&
        cast.marquee &&
        prefs.party !== 3 &&
        !prefs.extras &&
        !riding &&
        energy > 0.6 &&
        line &&
        line.words.length > 0 &&
        React.createElement(
          "div",
          { className: "marquee", key: "mq" + part.n },
          [0, 1, 2].map((C) =>
            React.createElement(
              "div",
              { key: C, className: `mq r${C}` },
              React.createElement(
                "span",
                null,
                Array(4)
                  .fill(line.words.map((I) => I.s).join(" "))
                  .join("   \u2726   "),
                "   \u2726   ",
              ),
            ),
          ),
        ),
    ),
    React.createElement("canvas", { className: "viz" }),
    React.createElement("canvas", { className: "bnd5" }),
    React.createElement("canvas", { className: "sgb" }),
    React.createElement("canvas", { ref: sparkRef }),
    React.createElement("canvas", { className: "fxb" }),
    React.createElement("div", { className: "w6s" }),
    React.createElement("canvas", { className: "fxf" }),
    !prefs.bars && React.createElement("div", { className: "lb", style: { top: 0 } }),
    !prefs.bars && React.createElement("div", { className: "lb", style: { bottom: 0 } }),
    React.createElement("canvas", { className: "crowd" }),
    React.createElement("canvas", { className: "sgf" }),
    React.createElement("canvas", { className: "xcv" }),
    React.createElement("div", { className: "veil4" + (hold4 ? " on" : "") }),
    React.createElement(
      "div",
      { className: "cam" },
      React.createElement(Keep, { id: "", fx: "lift", ms: 900 }, null),
      React.createElement(
        Keep,
        { id: inBreak ? "brk" + cur : !riding && !way6 && line && !line.words.length && song.art ? "disc" + cur : "", fx: "zoom", ms: 900 },
        inBreak
          ? React.createElement(BreakVisual, {
              key: "brk" + cur,
              kind: BREAK_KINDS[(cur * 5 + seed + (MOOD_NUMBER[mood] || 0)) % BREAK_KINDS.length],
              bt: (60 / Math.max(60, Math.min(200, shownBpm || 100))).toFixed(3),
              len: breakLength.toFixed(1),
              next: nextSung ? nextSung.text.replace(/<[^>]*>/g, "").slice(0, 60) : "",
              art: song.art,
              from: line.t,
              now: songNow,
            })
          : !riding &&
              line &&
              !line.words.length &&
              song.art &&
              (prefs.extras || !level.fx || cur % 2
                ? React.createElement("img", {
                    className: "disc" + (opening ? " open6" : ""),
                    style: { "--tl": openFor },
                    src: song.art,
                    alt: "",
                  })
                : React.createElement(
                    "div",
                    {
                      className: "tiles" + (opening ? " open6" : ""),
                      style: { "--tl": openFor, backgroundImage: `url("${song.art}")` },
                      key: "t" + cur,
                    },
                    Array.from({ length: 25 }, (C, I) =>
                      React.createElement("i", {
                        key: I,
                        style: {
                          backgroundImage: `url("${song.art}")`,
                          backgroundPosition: `${(I % 5) * 25}% ${Math.floor(I / 5) * 25}%`,
                          "--d": `${((I * 7) % 25) * 30}ms`,
                          "--x": `${(((I * 37) % 11) - 5) * 40}px`,
                          "--y": `${(((I * 53) % 11) - 5) * 40}px`,
                          "--r": `${(((I * 29) % 9) - 4) * 20}deg`,
                        },
                      }),
                    ),
                  )),
      ),
      React.createElement(
        Keep,
        { id: riding || hold4 || way6 ? "" : "shots", fx: ["push", "zoom", "lift", "soft"][(part.n + seed) % 4], ms: 900 },
        !riding &&
          !hold4 &&
          !way6 &&
          [cur - 2, cur - 1, cur]
            .filter((C) => rows[C] && (C === cur || !ways6[C]) && (C > cur - 2 || sameLine(rows, C, cur - 1)))
            .map((C) => {
              let I = rows[C].words,
                Q = C + seed,
                Y = I.length > 4 ? "center" : LINE_LAYOUTS[(Q * 7) % 4],
                q = Math.max(4, ...I.map((P) => P.s.length)),
                lk = optionName(
                  "look",
                  prefs.look ||
                    (prefs.chaos
                      ? Mods.near("look", 1 + (((plan.section[C] || 0) * 7 + seed) % (Options.look.length - 1)))
                      : pick(moodRow.looks, (plan.section[C] || 0) + seed)),
                );
              // a transition of a mod moves the old and the new line together
              let tIn = C === cur ? turnOf(C) : null,
                tOut = C === cur - 1 ? turnOf(cur) : null;
              return React.createElement(
                "div",
                {
                  key: `${song.track}-${prefs.size}-${C}`,
                  "data-i": C,
                  className: `shot ${tIn ? "t-" + tIn.id : "e-" + optionName("enter", prefs.enter || (prefs.chaos ? Mods.near("enter", 1 + ((Q * 5 + seed) % (Options.enter.length - 1))) : pick(energy > 0.8 ? moodRow.hot : moodRow.enters, Q)))} k-${lk} m-${optionName("motion", prefs.motion || moodRow.motion)} ${tOut ? "o-" + tOut.id : "x-" + optionName("leave", prefs.leave || pick(moodRow.leaves, Q))} ${Y} ${C === cur ? "" : C === cur - 1 && !sameLine(rows, C, cur) ? "out" : C === cur - 1 ? "stay6" : "stay6 gone6"} ${C === cur && inChorus && energy > 0.9 && genre === "" ? "mega" : ""}`,
                  style: {
                    fontFamily:
                      SHOW_FONTS.concat('"Marker Felt"')[prefs.font ? prefs.font - 1 : pick(moodRow.fonts, (plan.section[C] || 0) + seed)],
                    fontSize: own
                      ? `calc(min(${hudCfg.lyricSize * 2.6}px, ${110 / q}vw, 17vh) * ${prefs.scale / 100})`
                      : `min(min(${hudCfg.lyricSize * 2.6}px, ${110 / q}vw, 17vh) * ${((prefs.scale / 100) * (LookW[lk] || 1)).toFixed(3)}, ${fitLine(I, Y, LookW[lk] || 1).toFixed(0)}px)`,
                  },
                },
                I.map((P, K) =>
                  React.createElement(
                    "span",
                    {
                      key: K,
                      className: wordClass(P, colorWords, HOLD_STYLES[(Q * 3 + K + (mood === "hyper" || mood === "fierce" ? 2 : 0)) % 4]),
                      style: Object.assign(
                        // (a long word grows less while it is sung, so that it stays clear of its neighbors)
                        { "--long": P.s.length * (/[\u1100-\u9fff\uac00-\ud7af]/.test(P.s) ? 2 : 1) || 1 },
                        Y === "stack" ? { fontSize: `${Math.max(0.65, Math.min(1.35, 5 / P.s.length))}em` } : {},
                        wordColor(P, colorWords),
                      ),
                    },
                    wordLetters(P, K, Q),
                    P.hold && React.createElement("i", { className: "ext", "data-ch": endSound(P.s) }),
                  ),
                ),
              );
            }),
      ),
      React.createElement(
        Keep,
        { id: riding && rows.length ? `w-${ride}-${song.track}` : "", fx: ["push", "zoom", "lift", "soft"][(part.n + seed) % 4], ms: 1000 },
        riding &&
          rows.length > 0 &&
          React.createElement(
            "div",
            { className: `world piece-${ride}` },
            ridePlan.axis === "x" &&
              rideLines.length > 0 &&
              React.createElement(RidePath, {
                P: ridePlan,
                from: ridePlan.cum[rideLines[0]] || 0,
                to: ridePlan.cum[rideLines[rideLines.length - 1]] || 0,
              }),
            rideLines.map((C) => {
              let I = rows[C].words,
                Q = C + seed,
                Y = ridePlan.cum[C],
                q = ridePlan.steps[Y];
              return React.createElement(
                "div",
                {
                  key: `${song.track}-${prefs.size}-${ride}-${C}`,
                  "data-i": C,
                  className: `shot flight ${ride !== "stairs" ? "p2" : "k-" + optionName("look", prefs.look || (prefs.chaos ? 1 + (((plan.section[C] || 0) * 7 + seed) % 13) : pick(moodRow.looks, (plan.section[C] || 0) + seed)))} piece-${ride} e-${optionName("enter", prefs.enter || (prefs.chaos ? 1 + ((Q * 5 + seed) % 10) : pick(energy > 0.7 ? moodRow.hot : moodRow.enters, Q)))} m-${optionName("motion", prefs.motion || 1)} ${C < cur ? "past" : ""}`,
                  style: {
                    fontFamily:
                      SHOW_FONTS.concat('"Marker Felt"')[prefs.font ? prefs.font - 1 : pick(moodRow.fonts, (plan.section[C] || 0) + seed)],
                  },
                },
                I.length
                  ? I.map((P, K) => {
                      let x = ridePlan.steps[Y + K],
                        de = ride === "stairs",
                        bt = de
                          ? (Math.min(hudCfg.lyricSize * 1.4, (x.w * 0.88) / (Math.max(3, P.s.length) * 0.62), x.h * 0.55) * prefs.scale) /
                            100
                          : ride === "balloons"
                            ? Math.min(ridePlan.fpx, (x.w * 0.8) / (Math.max(3, P.s.length) * 0.62))
                            : ridePlan.fpx;
                      return React.createElement(
                        "span",
                        {
                          key: K,
                          className: wordClass(P, colorWords),
                          style: Object.assign(
                            { left: x.x + (de ? 3 : 0), top: x.y, width: x.w - (de ? 6 : 0), height: x.h, fontSize: bt },
                            wordColor(P, colorWords),
                          ),
                        },
                        wordLetters(P, K, Q),
                      );
                    })
                  : React.createElement(
                      "div",
                      { className: "land", style: { left: q.x, top: q.y, width: q.w, height: q.h, fontSize: 30 } },
                      React.createElement(
                        "span",
                        { className: "dots" },
                        React.createElement("b", null),
                        React.createElement("b", null),
                        React.createElement("b", null),
                      ),
                    ),
              );
            }),
            React.createElement(
              "div",
              { className: "buddy", "data-kind": ride, style: { width: ridePlan.cw, height: ridePlan.ch } },
              RideBuddies[ride],
            ),
          ),
      ),
      !rows.length &&
        song.track &&
        lyric !== null &&
        React.createElement(
          "div",
          { className: "nowords", key: "nw" + song.track },
          React.createElement("b", null, song.track),
          React.createElement("span", null, song.artist),
          React.createElement("em", null, "No lyrics for this one. The picture still follows the music."),
        ),
    ),
    (roman || translation) && React.createElement("div", { className: "sub" }, roman && React.createElement("i", null, roman), translation),
    opening
      ? React.createElement(
          "div",
          { key: "ts" + song.track, className: "titleseq t4" + (song.art ? " art6" : ""), style: { "--tl": openFor } },
          ((lk, w) =>
            React.createElement(
              "div",
              {
                className: `shot go e-${optionName("enter", prefs.enter || pick(moodRow.enters, seed))} k-${lk} m-still`,
                style: {
                  fontFamily: '"Avenir Next Condensed", sans-serif',
                  fontSize: `calc(min(17vh, ${(song.art ? Math.min(60 / Math.max(5, ...w.map((x) => x.length)), 190 / Math.max(10, song.track.length)) : Math.min(128 / Math.max(6, ...w.map((x) => x.length)), 230 / Math.max(10, song.track.length))).toFixed(1)}vw) * ${LookW[lk] || 1})`,
                },
              },
              w.map((x, I) =>
                React.createElement(
                  "span",
                  { key: I, className: "w", "data-s": "sung" },
                  [...x].map((Q, Y) => React.createElement("span", { key: Y, className: "l", style: { "--j": I * 2 + Y } }, Q)),
                ),
              ),
            ))(optionName("look", prefs.look || moodRow.looks[0] || 7), song.track.split(/\s+/)),
          React.createElement("span", null, song.artist),
        )
      : React.createElement(
          "div",
          { key: song.track, className: "intro" },
          React.createElement("b", null, song.track),
          song.artist,
          rows.length > 0 &&
            React.createElement(
              "em",
              null,
              ["christmas", "halloween"].includes(mood) ? `${moodRow.name} mode` : `${moodRow.name} mood${prefs.mood ? "" : " (guessed)"}`,
              wordTimed ? ", word-synced" : "",
            ),
        ),
    line &&
      line.adlib &&
      React.createElement(
        "div",
        {
          key: `ad-${cur}`,
          className: "adlib",
          style: { left: cur % 2 ? "auto" : "7vw", right: cur % 2 ? "7vw" : "auto", top: `${24 + (cur % 3) * 14}vh` },
        },
        line.adlib,
      ),
    React.createElement(
      Keep,
      { id: ending ? "end" : "", ms: 1200 },
      ending &&
        React.createElement(
          "div",
          { className: "endcard" },
          song.art && React.createElement("img", { src: song.art, alt: "" }),
          React.createElement("b", null, window.__songOwn ? stage.current.extra.song.label : song.track),
          song.artist,
          React.createElement(
            "div",
            { className: "stats" },
            recap(stage.current.stats).map(([n, l]) => React.createElement("div", { key: l }, React.createElement("b", null, n), l)),
          ),
        ),
    ),
    React.createElement("div", { className: "fl" }),
    !!prefs.tape && React.createElement("div", { className: "vhs" }),
  );
};
