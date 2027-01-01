// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The words as a file: save them with the times that Auto sync has found, or use a file of your own for a song
var WordsFile = {
  key: (artist, track) => "lyr_own:" + songId(artist, track),
  pad: (n, l = 2) => String(n).padStart(l, "0"),
  // 75.5 is 01:15.50 in an .lrc and 00:01:15,500 in an .srt
  lrcTime(t) {
    let c = Math.max(0, Math.round(t * 100));
    return `${WordsFile.pad(Math.floor(c / 6000))}:${WordsFile.pad(Math.floor(c / 100) % 60)}.${WordsFile.pad(c % 100)}`;
  },
  srtTime(t) {
    let m = Math.max(0, Math.round(t * 1000)),
      p = WordsFile.pad;
    return `${p(Math.floor(m / 36e5))}:${p(Math.floor(m / 6e4) % 60)}:${p(Math.floor(m / 1000) % 60)},${p(m % 1000, 3)}`;
  },
  // whole lines, each with its words. The show may have moved them against the song, and a file wants the times of the song
  lines(L) {
    let shift = window.__syncKey ? offsetFor(window.__syncKey) - SYNC.lag(window.__syncKey) : 0,
      out = [];
    for (let l of L.lines || []) {
      if (!l.words || !l.words.length) continue;
      let last = out[out.length - 1],
        w = l.words.map((x) => ({ s: x.s, a: x.a - shift, b: x.b - shift }));
      last && l.ln != null && last.ln === l.ln ? last.words.push(...w) : out.push({ ln: l.ln, words: w });
    }
    return out.map((l) => ({
      t: l.words[0].a,
      end: l.words[l.words.length - 1].b,
      words: l.words,
      text: Lrc.close(l.words.map((w) => w.s).join(" ")),
    }));
  },
  KINDS: [
    ["Lines with times (.lrc)", "lrc", "For players and other lyrics apps"],
    ["Words with times (.lrc)", "words", "Every word has its own time, for karaoke"],
    ["Subtitles (.srt)", "srt", "For a video"],
    ["Only the text (.txt)", "txt", "To read or to print"],
  ],
  write(kind, lines, meta = {}) {
    let W = WordsFile;
    if (kind === "txt") return lines.map((l) => l.text).join("\n") + "\n";
    if (kind === "srt")
      return lines
        .map((l, i) => {
          // (a line stays for a moment, but never into the next one)
          let next = lines[i + 1] ? lines[i + 1].t - 0.04 : 1e9,
            end = Math.max(l.t + 0.3, Math.min(next, Math.max(l.end + 0.5, l.t + 1.2)));
          return `${i + 1}\n${W.srtTime(l.t)} --> ${W.srtTime(end)}\n${l.text}\n`;
        })
        .join("\n");
    let head = [meta.track && `[ti:${meta.track}]`, meta.artist && `[ar:${meta.artist}]`, "[re:Lyrics]"].filter(Boolean);
    return (
      head
        .concat(
          lines.map(
            (l) =>
              `[${W.lrcTime(l.t)}]` + (kind === "words" ? l.words.map((w) => `<${W.lrcTime(w.a)}>${w.s}`).join(" ") : l.text),
          ),
        )
        .join("\n") + "\n"
    );
  },
  async save(kind) {
    let L = nowInfo(),
      lines = L ? WordsFile.lines(L) : [];
    if (!lines.length) return toast("There are no words to save");
    let m = L.meta,
      end = kind === "words" ? ".lrc" : "." + kind;
    try {
      let said = await Packs.give(
        new Blob([WordsFile.write(kind, lines, m)], { type: "text/plain" }),
        [m.artist, m.track].filter(Boolean).join(" - ") + (kind === "words" ? " (words)" : ""),
        end,
        "text/plain",
      );
      said && toast(said);
    } catch (e) {
      toast(e.message);
    }
  },
  // ----- a file of your own: .lrc, .srt, .vtt, or only the text
  read(text) {
    text = String(text || "").replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
    if (/^\s*(?:\d+:)?\d+:\d+[.,]\d+\s*-->/m.test(text)) {
      let secs = (s) =>
          s
            .replace(",", ".")
            .split(":")
            .reduce((n, x) => n * 60 + +x, 0),
        out = [],
        end = 0;
      text.split(/\n\s*\n/).forEach((b) => {
        let l = b.split("\n"),
          i = l.findIndex((x) => x.includes("-->"));
        if (i < 0) return;
        let [a, z] = l[i].split("-->").map((x) => secs(x.trim().split(/\s/)[0])),
          words = l
            .slice(i + 1)
            .join(" ")
            .replace(/<[^>]*>|\{[^}]*\}/g, "")
            .replace(/\s+/g, " ")
            .trim();
        if (!words || !(a >= 0)) return;
        // (a pause in the file is a pause in the show)
        out.length && a - end > 3 && out.push(`[${WordsFile.lrcTime(end)}]`);
        out.push(`[${WordsFile.lrcTime(a)}]${words}`);
        end = z > a ? z : a;
      });
      return Lrc.clean(out.join("\n"));
    }
    return Lrc.clean(/^\s*\[\d{1,3}[:.]\d/m.test(text) ? text : "PLAIN::" + text);
  },
  own(artist, track) {
    let had = Store(WordsFile.key(artist, track));
    return had && had.x ? ((LyricFinder.from = "own"), had.x) : "";
  },
  has: () => {
    let m = (nowInfo() || {}).meta;
    return !!(m && m.track && Store(WordsFile.key(m.artist, m.track)));
  },
  use(text, m) {
    let raw = text.length > 4e5 ? "" : WordsFile.read(text);
    if (!raw || raw === "PLAIN::") return (toast("There are no words in this file"), !1);
    Store(WordsFile.key(m.artist, m.track), { x: raw });
    LyricFinder.from = "own";
    WordsFile.now(m) && window.__newLyrics && window.__newLyrics(raw);
    toast("Your words are used for this song from now on");
    return !0;
  },
  now: (m) => ((x) => !!x && x.track === m.track && x.artist === m.artist)((nowInfo() || {}).meta),
  pick() {
    let m = (nowInfo() || {}).meta;
    if (!m || !m.track) return toast("Play a song first");
    m = { artist: m.artist, track: m.track }; // (another song may be on when the file is chosen)
    let i = H("input", { type: "file", accept: ".lrc,.srt,.vtt,.txt,text/plain" });
    i.onchange = async () => {
      if (!i.files[0]) return;
      try {
        WordsFile.use(await i.files[0].text(), m);
      } catch {
        toast("This file cannot be read");
      }
      Menu.isOpen && Menu.again();
    };
    i.click();
  },
  drop() {
    let m = (nowInfo() || {}).meta;
    if (!m) return;
    Store(WordsFile.key(m.artist, m.track), null);
    LyricFinder.from = "";
    window.__newLyrics && window.__newLyrics();
    toast("Back to the words of the library");
    Menu.isOpen && Menu.again();
  },
  row() {
    let L = nowInfo(),
      any = L && WordsFile.lines(L).length > 0;
    return [
      any &&
        settingRow(
          "Save the words",
          "With the times that Lyrics has found for them. They belong to whoever wrote the song, so keep the file to yourself.",
          H(
            "select",
            {
              "aria-label": "Save the words",
              onChange: (e) => {
                let k = e.target.value;
                e.target.value = "";
                k && WordsFile.save(k);
              },
            },
            H("option", { value: "" }, "Save as"),
            WordsFile.KINDS.map(([n, k, d]) => H("option", { value: k, title: d }, n)),
          ),
        ),
      settingRow(
        "Words of your own",
        "A file with the text of this song: .lrc, .srt, .vtt or .txt. Without times, Auto sync finds them.",
        H("div.row4", {}, button("Choose a file", WordsFile.pick), WordsFile.has() && button("Remove mine", WordsFile.drop)),
      ),
    ];
  },
};
