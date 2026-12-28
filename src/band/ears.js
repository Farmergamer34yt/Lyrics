// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Hears which instruments are playing
// ---------- what the listener hears, second by second: instruments, kind of music, feeling ----------
var Ears = (() => {
  let K = 0, // names per second; the instruments are the last ones
    FAM = EAR_DATA.fam,
    IX = Object.fromEntries(EAR_DATA.names.map((n, i) => [n, i])),
    key = "",
    rows = [],
    count = 0,
    sum = null,
    rev = 0,
    on = {},
    heldKey = "",
    // instruments that are common in a kind of music need a little less proof there, unusual ones a little more
    LIKE = {
      jazz: { trumpet: 0.5, trombone: 0.5, sax: 0.6, piano: 0.3, bass: 0.4, mallets: 0.3, electric: -0.6, synth: -0.8 },
      classic: { violin: 0.6, cello: 0.6, piano: 0.4, winds: 0.5, harp: 0.3, trumpet: 0.2, electric: -1, synth: -0.8, bass: -0.4 },
      rock: { electric: 0.7, bass: 0.3, synth: -0.3 },
      metal: { electric: 1, bass: 0.3, synth: -0.6, acoustic: -0.4 },
      punk: { electric: 1, bass: 0.3 },
      indie: { electric: 0.4, acoustic: 0.3 },
      country: { acoustic: 0.4, banjo: 0.5, violin: 0.3, harmonica: 0.2 },
      folk: { acoustic: 0.5, banjo: 0.3, violin: 0.3, accordion: 0.2 },
      soul: { organ: 0.4, trumpet: 0.3, sax: 0.3, bass: 0.4, keys: 0.3 },
      latin: { percussion: 0.7, trumpet: 0.4, acoustic: 0.3, accordion: 0.3 },
      reggae: { bass: 0.5, organ: 0.3, percussion: 0.2 },
      gospel: { choir: 0.7, organ: 0.6, piano: 0.3 },
      holiday: { choir: 0.4, mallets: 0.4, violin: 0.3 },
      kids: { mallets: 0.3, acoustic: 0.2 },
      lofi: { keys: 0.5, piano: 0.3 },
      edm: { synth: 0.7, trumpet: -0.4, organ: -0.5, violin: -0.3 },
      bass: { synth: 0.7 },
      synth: { synth: 0.8 },
      kpop: { synth: 0.4, bass: 0.2 },
      pop: { synth: 0.2 },
      hiphop: { synth: 0.2, bass: 0.3, organ: -0.2 },
      rnb: { keys: 0.4, bass: 0.3 },
    },
    // who is nicest to look at when there is not room for all
    SHOW = { drums: 0.75, bass: 0.7, synth: 0.8, percussion: 0.85, choir: 0.9 },
    LEAD = {
      trumpet: 1,
      trombone: 1,
      sax: 1,
      winds: 1,
      violin: 1,
      cello: 1,
      electric: 1,
      harmonica: 1,
      accordion: 1,
      piano: 1,
      organ: 1,
      mallets: 1,
      harp: 1,
      banjo: 1,
      acoustic: 1,
    },
    GEN = {
      hiphop: "Hip hop music|Rapping*.7",
      rnb: "Rhythm and blues|Soul music*.6",
      edm: "House music|Techno|Electronic dance music|Trance music|Dance music*.6|Electronic music*.8",
      bass: "Dubstep|Drum and bass",
      rock: "Rock music|Rock and roll*.8|Progressive rock*.8|Psychedelic rock*.7|Grunge",
      metal: "Heavy metal*.9",
      punk: "Punk rock*.9",
      country: "Country|Bluegrass",
      folk: "Folk music|Traditional music*.8",
      jazz: "Jazz|Swing music",
      soul: "Soul music*.8|Funk",
      latin: "Music of Latin America|Salsa music",
      reggae: "Reggae",
      classic: "Classical music*.9|Opera*.8",
      gospel: "Gospel music",
      holiday: "Christmas music|Jingle bell*.8",
      kids: "Music for children*.8",
    },
    z = (r, n) => (r[IX[n]] - EAR_DATA.med[IX[n]]) / EAR_DATA.sd[IX[n]],
    best = (r, l) =>
      l.split("|").reduce((m, e) => {
        let [n, w] = e.split("*");
        return Math.max(m, z(r, n) * (w ? +w : 1));
      }, -9),
    mean = (a, b) => {
      let s = null,
        c = 0;
      for (let i = Math.max(0, Math.round(a)); i <= b; i++) {
        let r = rows[i];
        if (!r) continue;
        s || (s = new Float32Array(K));
        for (let q = 0; q < K; q++) s[q] += r[q];
        c++;
      }
      if (!c) return null;
      for (let q = 0; q < K; q++) s[q] /= c;
      s.c = c;
      return s;
    };
  return {
    FAM,
    start(k) {
      if (k === key) return;
      ((key = k), (rows = []), (count = 0), (sum = null), (on = {}), rev++);
    },
    key: () => key,
    count: () => count,
    rev: () => rev,
    // lines from the listener: "b 12 xyz…"
    feed(k, text) {
      if (k !== key) return 0;
      let n = 0;
      String(text || "")
        .split("\n")
        .forEach((l) => {
          if (l[0] !== "b" || l[1] !== " ") return;
          let i = l.indexOf(" ", 2),
            sec = +l.slice(2, i),
            s = l.slice(i + 1);
          if (!(sec >= 0) || s.length !== EAR_DATA.names.length + FAM.length) return;
          let r = new Float32Array(s.length);
          for (let q = 0; q < s.length; q++) r[q] = (s.charCodeAt(q) - 33) * 0.15 - 9;
          K = s.length;
          // who plays: the listener's own layer for instruments, and the names it knows for the sound, have to agree
          FAM.forEach((f, q) => {
            let [names, th, sp, limit] = EAR_DATA.mix[q],
              v = -9,
              j = K - FAM.length + q;
            for (let [i, w] of names) v = Math.max(v, ((r[i] - EAR_DATA.med[i]) / EAR_DATA.sd[i]) * w);
            r[j] += EAR_DATA.near * Math.max(-2, Math.min(2.5, (v - th) / sp)) - limit;
          });
          if (!sum || sum.length !== K) ((sum = new Float32Array(K)), (count = 0));
          let o = rows[sec];
          if (o) for (let q = 0; q < K; q++) sum[q] -= o[q];
          else count++;
          for (let q = 0; q < K; q++) sum[q] += r[q];
          rows[sec] = r;
          n++;
        });
      n && rev++;
      return n;
    },
    // how much of a part of the song has been heard, 0..1
    part(a, b) {
      let n = 0,
        i = Math.max(0, Math.ceil(a)),
        j = Math.floor(b);
      for (let q = i; q < j; q++) rows[q] && n++;
      return j > i ? n / (j - i) : 0;
    },
    // the band at a moment of the song, or nothing when too little has been heard
    at(S, t) {
      if (!key || count < 4 || key !== S.sKey) return null;
      let near = mean(t - 5, t + 4) || mean(t - 12, t + 12),
        now = mean(t - 2, t + 1.5);
      if (!near) return null;
      let base = K - FAM.length,
        like = LIKE[S.gk] || {},
        w = count > 25 ? 0.36 : count > 12 ? 0.2 : 0,
        s = {},
        list = [];
      if (heldKey !== key) ((heldKey = key), (on = {}));
      FAM.forEach((f, i) => {
        let v = near[base + i] * (1 - w) + (sum[base + i] / count) * w + (like[f] || 0) * 0.8;
        s[f] = v;
        on[f] = on[f] ? v > -0.55 : v > 0.1;
      });
      // two names for one sound: the surer one stays
      for (let [a, b, d] of [
        ["piano", "keys", 0.3],
        ["organ", "accordion", 0.5],
        ["organ", "harmonica", 0.6],
        ["violin", "winds", 1.2],
        ["sax", "winds", 0.5],
        ["acoustic", "banjo", 0.4],
        ["acoustic", "harp", 0.6],
        ["keys", "mallets", 0.6],
        ["synth", "organ", 0.7],
        ["trumpet", "winds", 0.6],
      ])
        if (on[a] && on[b])
          s[a] >= s[b] - (a === "synth" ? 0 : d) ? s[a] - s[b] > d * 0.5 && (on[b] = false) : s[b] - s[a] > d && (on[a] = false);
      // next to something loud and clear, faint traces are only its overtones
      let top = Math.min(3.2, Math.max(...FAM.map((f) => (on[f] ? s[f] : 0))));
      FAM.forEach((f) => on[f] && f !== "drums" && s[f] < top * 0.28 && (on[f] = false));
      let hs = ["trumpet", "trombone", "sax"].filter((f) => on[f]).sort((a, b) => s[b] - s[a]),
        crew = ["bass", "drums", "piano", "electric", "keys", "organ"].filter((f) => on[f]).length;
      // an orchestra: its brass has to be plain to hear. One horn alone: the others are its shadow
      if (hs.length && Math.max(on.violin ? s.violin : -9, on.cello ? s.cello : -9) > s[hs[0]] - 0.3)
        hs.forEach((f) => s[f] < 0.75 && (on[f] = false));
      else if (hs.length > 1 && !crew) hs.slice(1).forEach((f) => s[hs[0]] - s[f] > 0.3 && (on[f] = false));
      if (on.trombone && !on.trumpet && !on.sax && s.trombone < 1.1) on.trombone = false;
      FAM.forEach((f) => on[f] && list.push({ k: f, s: Math.min(1, 0.45 + s[f] * 0.25), v: (s[f] + 1.2) * (SHOW[f] || 1) }));
      // beats from a machine are played by a DJ, not by a drummer
      let elec = Math.max(
        best(near, "Drum machine|Techno|House music|Electronic dance music|Dubstep|Scratching (performance technique)|Hip hop music*.6"),
        -9,
      );
      list.forEach(
        (m) =>
          m.k === "drums" && (elec > 1.15 || (["hiphop", "edm", "bass"].includes(S.gk) && elec > 0.1)) && !on.electric && (m.k = "decks"),
      );
      list.sort((a, b) => b.v - a.v);
      let horns = ["trumpet", "trombone", "sax"].filter((k) => on[k]).length,
        big =
          horns >= 2 &&
          crew > 0 &&
          (["jazz", "soul", "latin", "holiday"].includes(S.gk) || best(near, "Swing music|Jazz*.9|Brass instrument*.7") > 1.1),
        solo = "";
      if (now) {
        let l = FAM.map((f, i) => ({ f, v: now[base + i] + (like[f] || 0) * 0.5 }))
          .filter((m) => LEAD[m.f] && on[m.f])
          .sort((a, b) => b.v - a.v);
        if (l[0] && l[0].v > 1.5 && (!l[1] || l[0].v - l[1].v > 1.3)) solo = l[0].f;
      }
      return { list, big, solo };
    },
    // what kind of music this sounds like, when nobody else knows
    genre(had) {
      if (count < 14 || !sum) return "";
      let r = sum.map((v) => v / count),
        // (what it has been called so far stays, unless something else is much clearer)
        l = Object.keys(GEN)
          .map((g) => [g, best(r, GEN[g]) + (g === had ? 0.45 : 0)])
          .sort((a, b) => b[1] - a[1]);
      return l[0][1] > 1.0 && (l[0][1] - l[1][1] > 0.12 || l[0][1] > 1.6) ? l[0][0] : "";
    },
    // how a moment feels: up is happy, down is sad or dark; hard is exciting or angry, soft is tender
    feel(t) {
      let r = t == null ? (count > 20 ? sum.map((v) => v / count) : null) : mean(t - 4, t + 3);
      if (!r) return null;
      let q = (n) => Math.max(-2, Math.min(3, z(r, n)));
      return {
        up: q("Happy music") * 0.7 + q("Dance music") * 0.3 - q("Sad music") * 0.6 - q("Scary music") * 0.4,
        hard:
          q("Angry music") * 0.5 + q("Exciting music") * 0.6 + q("Heavy metal") * 0.2 - q("Tender music") * 0.7 - q("Ambient music") * 0.3,
        dark: Math.max(q("Scary music"), q("Angry music") * 0.7),
        n: r.c || count,
      };
    },
  };
})();
