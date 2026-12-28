// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Lyrics come from many hands. This brings every file into the same simple form, before anything else looks at it
var Lrc = (() => {
  let STAMP = /^\s*\[(\d{1,3})[:.](\d{1,2})(?:[.:](\d{1,3}))?\]/,
    ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " },
    // "Lyrics by: ...", "作词 : ...": who made the song stands in front of many files, and nobody sings it
    WHO =
      /^(?:作[词詞曲]|[编編]曲|[词詞曲]|制作人?|製作人?|监制|監製|混音|录音|錄音|母带|母帶|和[声聲]|吉他|贝斯|鼓|键盘|弦乐|出品|发行|發行|OP|SP|작사|작곡|편곡|(?:lyrics?|words|music|written|composed|produced|arranged|arrangement|composer|lyricist|producer|mix(?:ed|ing)?|master(?:ed|ing)?|vocals?|guitars?|drums|bass)(?:\s*(?:&|and)\s*\w+)?(?:\s+by)?)\s*[:：]/i,
    BY = /^(?:lyrics|written|composed|produced|arranged|synced|subtitles?|transcribed)\s+by\b/i,
    // "[Chorus]", "[Verse 1: Name]", "(Chorus)", "Chorus:" say where we are in the song
    PART =
      /^[\[({]?\s*(?:intro|outro|verse|pre-?\s?chorus|post-?\s?chorus|chorus|refrain|hook|bridge|break(?:down)?|interlude|instrumental|solo|guitar solo|drop|build(?:[- ]?up)?|spoken|skit|part|coda|ending|repeat|x\s?\d|\d\s?x)(?:\s*(?:\d{1,2}|[ivx]{1,4}|x\s?\d|\d\s?x))?(?:\s*[:：][^\])}]*)?\s*[\])}:]?\s*$/i,
    NOTES = /^[\s\u2669-\u266f\u{1F3B5}\u{1F3B6}\u{1F3BC}*~._\-\u2013\u2014\u2026]*$/u,
    secs = (m) => +m[1] * 60 + +m[2] + (m[3] ? +m[3] / 10 ** m[3].length : 0),
    stamp = (t) => {
      let c = Math.max(0, Math.round(t * 100));
      return `${String(Math.floor(c / 6000)).padStart(2, "0")}:${String(Math.floor(c / 100) % 60).padStart(2, "0")}.${String(c % 100).padStart(2, "0")}`;
    },
    plainText = (s) =>
      s
        .replace(/&(?:#(\d{1,6})|#x([\da-f]{1,5})|(amp|lt|gt|quot|apos|nbsp));/gi, (a, d, h, n) =>
          n ? ENT[n.toLowerCase()] : String.fromCodePoint(Math.min(0x10ffff, d ? +d : parseInt(h, 16)) || 32),
        )
        .replace(/<\/?(?:i|b|u|em|strong|br|font|span)\b[^>]*>/gi, "")
        .replace(/[\u200b-\u200d\u2060\ufeff]/g, "")
        .replace(/[\u00a0\u3000]/g, " "),
    // a line that nobody sings is an empty one: the show then knows that there is a pause
    sung = (text, timed) => {
      let bare = text.replace(/<\d+:\d+(?:[.:]\d+)?>/g, "").trim(),
        m = PART.test(bare);
      if (NOTES.test(bare)) return "";
      // ("Hook" and "Drop" can be sung, so a word alone only counts with brackets or a colon)
      if (m && (/^[\[({]/.test(bare) || /[:：]\s*$/.test(bare))) return "";
      return /^\[[^\]]{2,60}\]$/.test(bare) && !timed ? "" : text.trim();
    },
    memo = new Map(),
    clean = (raw) => {
      raw = String(raw || "");
      if (memo.has(raw)) return memo.get(raw);
      let out;
      if (raw.startsWith("PLAIN::")) {
        let l = plainText(raw.slice(7))
            .split(/\r\n?|\n/)
            .map((x) => x.trim()),
          at = 0;
        while (at < l.length && at < 12 && (!l[at] || WHO.test(l[at]) || BY.test(l[at]))) at++;
        at < l.length && (l = l.slice(at));
        l = l.map((x) => (/^\d*\s*embed$/i.test(x) ? "" : sung(x, !1)));
        out = l.some(Boolean) ? "PLAIN::" + l.join("\n") : "";
      } else {
        let rows = [],
          shift = 0,
          n = 0;
        plainText(raw)
          .split(/\r\n?|\n/)
          .forEach((line) => {
            let o = /^\s*\[offset\s*:\s*([+-]?\d+)\s*\]/i.exec(line);
            // (a file with +500 wants its lines half a second earlier)
            if (o) return void (shift = Math.max(-10, Math.min(10, +o[1] / 1000)));
            let at = [],
              m;
            while ((m = STAMP.exec(line))) (at.push(secs(m)), (line = line.slice(m[0].length)));
            if (!at.length) return;
            // the same words at several times: one line for each. (Times inside of the line only belong to the first)
            at.forEach((t, i) => rows.push({ t, n: n++, text: i ? line.replace(/<\d+:\d+(?:[.:]\d+)?>/g, "") : line }));
          });
        rows.sort((a, b) => a.t - b.t || a.n - b.n);
        rows.forEach(
          (r) => (
            (r.t = Math.max(0, r.t - shift)),
            shift && (r.text = r.text.replace(/<(\d+):(\d+)(?:[.:](\d+))?>/g, (...m) => `<${stamp(secs(m) - shift)}>`))
          ),
        );
        let head = 0;
        while (
          head < rows.length - 1 &&
          head < 12 &&
          rows[head].t < 40 &&
          (NOTES.test(rows[head].text) || WHO.test(rows[head].text.trim()) || BY.test(rows[head].text.trim()))
        )
          head++;
        // (only when something was in there that is not sung. A pause in front belongs to the song)
        rows.slice(0, head).some((r) => !NOTES.test(r.text)) && rows.splice(0, head);
        out = rows.map((r) => `[${stamp(r.t)}]${sung(r.text, !0)}`).join("\n");
        /\]\s*\S/.test(out) || (out = "");
      }
      memo.size > 40 && memo.clear();
      memo.set(raw, out);
      return out;
    },
    // times that cannot belong to a song of this length: all of them the same, or far behind its end
    timed = (raw, dur) => {
      let t = clean(raw)
        .split("\n")
        .map((l) => STAMP.exec(l))
        .filter(Boolean)
        .map(secs);
      if (t.length < 2) return !1;
      let a = t[0],
        b = t[t.length - 1];
      return b - a > (dur > 30 ? Math.min(20, dur * 0.12) : 5) && !(dur > 30 && b > dur + 12);
    };

  // ----- names of songs and singers, to tell whether two of them mean the same
  let EXTRA =
      "feat|ft|featuring|with|remaster(?:ed)?|version|edit|live|mono|stereo|deluxe|bonus|mix|remix|explicit|clean|anniversary|acoustic|single|original|from|soundtrack|ost|prod|official|lyrics?|video|audio|visuali[sz]er",
    inBox = new RegExp(`\\s*[\\[(][^\\])]*\\b(?:${EXTRA})\\b[^\\])]*[\\])]`, "gi"),
    behind = new RegExp(`\\s+[-\\u2013\\u2014]\\s+(?:.*\\b)?(?:${EXTRA})\\b.*$`, "i"),
    title = (s) =>
      String(s || "")
        .replace(inBox, "")
        .replace(behind, "")
        .replace(/\s+(?:feat|ft)\.?\s.*$/i, "")
        .trim() || String(s || "").trim(),
    singer = (s) =>
      String(s || "")
        .split(/,|;|\/| & | feat\.? | ft\.? | featuring | x | \u00d7 | vs\.? | with /i)[0]
        .trim() || String(s || "").trim(),
    flat = (s) =>
      String(s || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .normalize("NFC")
        .replace(/&/g, " and ")
        .replace(/['\u2019`\u00b4]/g, "")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim(),
    SMALL = new Set("the and a an of feat ft featuring with dj mc los las la el le les der die das band orchestra".split(" ")),
    words = (s) => {
      let l = flat(s).split(" ").filter(Boolean),
        big = l.filter((w) => !SMALL.has(w));
      return big.length ? big : l;
    },
    sameTitle = (a, b) => {
      let x = flat(title(a)),
        y = flat(title(b));
      if (!x || !y) return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
      if (x === y || x.replace(/ /g, "") === y.replace(/ /g, "")) return !0;
      let p = words(title(a)),
        q = words(title(b)),
        n = p.filter((w) => q.includes(w)).length;
      // ("Hello" is not "Hello Goodbye")
      return n >= 2 && n / Math.max(p.length, q.length) > 0.7;
    },
    sameSinger = (a, b) => {
      let x = flat(a).replace(/ /g, ""),
        y = flat(b).replace(/ /g, "");
      if (!x || !y) return !1;
      if (x === y || (Math.min(x.length, y.length) > 4 && (x.includes(y) || y.includes(x)))) return !0;
      let p = words(a),
        q = words(b);
      return p.some((w) => q.includes(w) && (w.length > 1 || p.length === 1 || q.length === 1));
    },
    script = (s) =>
      /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]/.test(s)
        ? "east"
        : /[\u0400-\u04ff]/.test(s)
          ? "north"
          : /[\u0600-\u06ff\u0590-\u05ff\u0e00-\u0e7f\u0900-\u097f]/.test(s)
            ? "far"
            : "latin",
    KIND = /\b(remix|live|karaoke|instrumental|sped up|slowed|nightcore|acoustic|demo|cover|reverb)\b/gi,
    kinds = (s) =>
      [
        ...new Set(
          String(s || "")
            .toLowerCase()
            .match(KIND) || [],
        ),
      ]
        .sort()
        .join(),
    // the entry of a library that fits this song best, or nothing
    best = (list, song) => {
      let dur = song.dur > 20 ? song.dur : 0,
        want = kinds(song.track);
      return (Array.isArray(list) ? list : [])
        .filter((x) => x && !x.instrumental && (x.syncedLyrics || x.plainLyrics))
        .map((x) => {
          let far = dur && x.duration ? Math.abs(x.duration - dur) : 4,
            singerOk = sameSinger(x.artistName, song.artist),
            // names that are written in other letters cannot be compared. Then the title and the length have to be right
            other = !singerOk && script(x.artistName) !== script(song.artist) && dur && far <= 2,
            times = !!x.syncedLyrics && timed(x.syncedLyrics, song.dur);
          if (!sameTitle(x.trackName, song.track) && !(singerOk && script(x.trackName) !== script(song.track) && dur && far <= 1.5))
            return null;
          if (!singerOk && !other) return null;
          return {
            x,
            times,
            far,
            cost: far + (times ? 0 : 8) + (kinds(x.trackName + " " + (x.albumName || "")) === want ? 0 : 5) + (other ? 3 : 0),
          };
        })
        .filter((y) => y && y.far < 14)
        .sort((p, q) => p.cost - q.cost)[0];
    },
    raw = (x, dur) => {
      if (!x || x.instrumental) return "";
      if (x.syncedLyrics && timed(x.syncedLyrics, dur)) return clean(x.syncedLyrics);
      let t = x.plainLyrics || (x.syncedLyrics || "").replace(/^\s*(\[[^\]]*\]\s*)+/gm, "");
      return t ? clean("PLAIN::" + t) : "";
    };
  // ----- lines without spaces: Japanese, Chinese and Thai
  let LONG = /[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]/,
    cutter = null,
    spaced = (text) => {
      if (!LONG.test(text) || typeof Intl === "undefined" || !Intl.Segmenter) return text;
      cutter = cutter || { ja: new Intl.Segmenter("ja", { granularity: "word" }), th: new Intl.Segmenter("th", { granularity: "word" }) };
      return text
        .split(" ")
        .map((w) => {
          if (!LONG.test(w) || [...w].length < 5) return w;
          let thai = /[\u0e00-\u0e7f]/.test(w),
            out = [];
          for (let { segment: q } of cutter[thai ? "th" : "ja"].segment(w)) {
            let last = out[out.length - 1],
              small = /^[\u3040-\u309f\u30fc]{1,2}$/.test(q) && [...(last || "")].length + [...q].length < 6;
            // endings and particles stay with the word before, and so do signs
            if (last && (small || !/[\p{L}\p{N}]/u.test(q) || (thai && [...last].length < 3))) out[out.length - 1] += q;
            else out.push(q);
          }
          return out.join(" ");
        })
        .join(" ");
    },
    // and without the gaps again, where the whole line is there to be read
    close = (text) =>
      text.replace(/([\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f\u3001\u3002]) (?=[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f])/g, "$1");
  return { clean, timed, title, singer, sameTitle, sameSinger, best, raw, spaced, close };
})();
