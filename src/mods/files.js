// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Files of mods and song packs: reading easy JSON, packing and unpacking, and the place where they are kept
var ownKey = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// ----- JSON the way people write it: comments, a comma too many, names without quotes. Mistakes are told with their line
var Loose = {
  parse(text) {
    let i = 0,
      s = String(text).replace(/^\ufeff/, ""),
      line = () => s.slice(0, i).split("\n").length,
      stop = (msg) => {
        let e = Error(msg);
        e.line = line();
        throw e;
      },
      skip = () => {
        for (;;) {
          while (i < s.length && /\s/.test(s[i])) i++;
          if (s.startsWith("//", i)) while (i < s.length && s[i] !== "\n") i++;
          else if (s.startsWith("/*", i)) {
            let e = s.indexOf("*/", i + 2);
            e < 0 && stop("A comment that begins with /* never ends. It needs a */");
            i = e + 2;
          } else return;
        }
      },
      str = () => {
        let q = s[i++],
          o = "";
        for (;;) {
          if (i >= s.length || s[i] === "\n") stop("A text begins with " + q + " here, but the " + q + " at its end is missing");
          let c = s[i++];
          if (c === q) return o;
          if (c !== "\\") o += c;
          else {
            let e = s[i++];
            if (e === "u") ((o += String.fromCharCode(parseInt(s.slice(i, i + 4), 16) || 63)), (i += 4));
            else o += { n: "\n", t: "\t", r: "", b: "", f: "" }[e] ?? e;
          }
        }
      },
      value = () => {
        skip();
        let c = s[i];
        if (c === undefined) stop("Something is missing at the end");
        if (c === '"' || c === "'") return str();
        if (c === "{") {
          let o = {};
          i++;
          for (;;) {
            skip();
            if (s[i] === "}") return (i++, o);
            if (s[i] === undefined) stop("A { is open, but its } is missing");
            let k;
            if (s[i] === '"' || s[i] === "'") k = str();
            else {
              let m = /^[\p{L}_$][\p{L}\p{N}_$-]*/u.exec(s.slice(i, i + 80));
              m || stop(`Here should be a name, but there is "${s[i]}"`);
              ((k = m[0]), (i += k.length));
            }
            skip();
            s[i] === ":" || stop(`After "${k}" there has to be a colon`);
            i++;
            k === "__proto__" ? value() : (o[k] = value());
            skip();
            if (s[i] === ",") i++;
            else if (s[i] !== "}") stop(`There is a comma missing after "${k}"`);
          }
        }
        if (c === "[") {
          let a = [];
          i++;
          for (;;) {
            skip();
            if (s[i] === "]") return (i++, a);
            if (s[i] === undefined) stop("A [ is open, but its ] is missing");
            a.push(value());
            skip();
            if (s[i] === ",") i++;
            else if (s[i] !== "]") stop("There is a comma missing in this list");
          }
        }
        let m = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i, i + 40));
        if (m) return ((i += m[0].length), +m[0]);
        m = /^[A-Za-z]+/.exec(s.slice(i, i + 40));
        let w = m && { true: true, on: true, yes: true, false: false, off: false, no: false, null: null }[m[0]];
        if (m && w !== undefined) return ((i += m[0].length), w);
        stop(m ? `Put quotes around ${m[0]}` : `"${c}" does not belong here`);
      },
      v = value();
    skip();
    i < s.length && stop("There is something left after the end");
    return v;
  },
};

// ----- packs are ordinary zip files with another ending
var Zip = {
  crc(b) {
    if (!Zip.tab)
      Zip.tab = Uint32Array.from({ length: 256 }, (_, n) => {
        for (let k = 0; k < 8; k++) n = n & 1 ? 3988292384 ^ (n >>> 1) : n >>> 1;
        return n;
      });
    let c = 4294967295;
    for (let i = 0; i < b.length; i++) c = Zip.tab[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 4294967295) >>> 0;
  },
  async pipe(kind, name, b) {
    let r = new Response(new Blob([b]).stream().pipeThrough(new window[kind](name)));
    return new Uint8Array(await r.arrayBuffer());
  },
  // files: { name: Blob, text or Uint8Array } -> Blob
  async make(files) {
    let out = [],
      list = [],
      at = 0,
      enc = new TextEncoder(),
      now = new Date(),
      dos = [
        (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1),
        ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate(),
      ];
    for (let name of Object.keys(files)) {
      let v = files[name],
        raw = typeof v === "string" ? enc.encode(v) : v instanceof Blob ? new Uint8Array(await v.arrayBuffer()) : v,
        body = raw,
        how = 0;
      // sound, pictures and films are small already
      if (raw.length > 120 && window.CompressionStream && !/\.(png|jpe?g|webp|gif|mp3|m4a|ogg|mp4|webm|mov|woff2?|flac)$/i.test(name)) {
        let z = await Zip.pipe("CompressionStream", "deflate-raw", raw);
        z.length < raw.length && ((body = z), (how = 8));
      }
      let n = enc.encode(name),
        head = (central) => {
          let d = new DataView(new ArrayBuffer(central ? 46 : 30)),
            o = central ? 2 : 0;
          d.setUint32(0, central ? 0x02014b50 : 0x04034b50, !0);
          central && d.setUint16(4, 20, !0);
          (d.setUint16(4 + o, 20, !0),
            d.setUint16(6 + o, 2048, !0),
            d.setUint16(8 + o, how, !0),
            d.setUint16(10 + o, dos[0], !0),
            d.setUint16(12 + o, dos[1], !0));
          (d.setUint32(14 + o, Zip.crc(raw), !0),
            d.setUint32(18 + o, body.length, !0),
            d.setUint32(22 + o, raw.length, !0),
            d.setUint16(26 + o, n.length, !0));
          central && d.setUint32(42, at, !0);
          return new Uint8Array(d.buffer);
        };
      list.push(head(!0), n);
      let h = head(!1);
      out.push(h, n, body);
      at += h.length + n.length + body.length;
    }
    let size = list.reduce((a, b) => a + b.length, 0),
      e = new DataView(new ArrayBuffer(22)),
      count = list.length / 2;
    (e.setUint32(0, 0x06054b50, !0),
      e.setUint16(8, count, !0),
      e.setUint16(10, count, !0),
      e.setUint32(12, size, !0),
      e.setUint32(16, at, !0));
    return new Blob([...out, ...list, e.buffer], { type: "application/zip" });
  },
  // Blob -> { name: Uint8Array }. Nothing in it may point out of its own folder, and it may not be endless
  async open(blob, max = 400e6) {
    let b = new Uint8Array(await blob.arrayBuffer()),
      d = new DataView(b.buffer),
      e = b.length - 22,
      dec = new TextDecoder(),
      out = {},
      sum = 0;
    while (e >= 0 && e > b.length - 66000 && d.getUint32(e, !0) !== 0x06054b50) e--;
    if (e < 0 || d.getUint32(e, !0) !== 0x06054b50) throw Error("This is not a pack");
    let n = d.getUint16(e + 10, !0),
      p = d.getUint32(e + 16, !0);
    if (n > 3000) throw Error("There are too many files in it");
    for (let i = 0; i < n; i++) {
      if (d.getUint32(p, !0) !== 0x02014b50) throw Error("The pack is damaged");
      let how = d.getUint16(p + 10, !0),
        crc = d.getUint32(p + 16, !0),
        size = d.getUint32(p + 20, !0),
        full = d.getUint32(p + 24, !0),
        ln = d.getUint16(p + 28, !0),
        at = d.getUint32(p + 42, !0),
        name = dec.decode(b.subarray(p + 46, p + 46 + ln));
      p += 46 + ln + d.getUint16(p + 30, !0) + d.getUint16(p + 32, !0);
      if (name.endsWith("/")) continue;
      // (macOS adds files of its own when it zips a folder)
      if (/(^|\/)(__MACOSX|\.)/.test(name)) continue;
      let safe = Depot.safe(name);
      if (!safe) continue;
      if ((sum += full) > max) throw Error("The pack is too big");
      let start = at + 30 + d.getUint16(at + 26, !0) + d.getUint16(at + 28, !0),
        raw = b.subarray(start, start + size),
        v = how === 8 ? await Zip.pipe("DecompressionStream", "deflate-raw", raw) : raw.slice();
      if ((how !== 0 && how !== 8) || v.length !== full || Zip.crc(v) !== crc) throw Error(`The file ${safe} in the pack is damaged`);
      out[safe] = v;
    }
    return out;
  },
};

// ----- where mods and songs are kept: a folder on this computer, or the storage of the browser
var Depot = (() => {
  let KINDS = {
      js: "text/javascript",
      css: "text/css",
      json: "application/json",
      txt: "text/plain",
      md: "text/plain",
      lrc: "text/plain",
      glsl: "text/plain",
      svg: "image/svg+xml",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      webp: "image/webp",
      gif: "image/gif",
      mp3: "audio/mpeg",
      m4a: "audio/mp4",
      ogg: "audio/ogg",
      wav: "audio/wav",
      flac: "audio/flac",
      mp4: "video/mp4",
      webm: "video/webm",
      mov: "video/quicktime",
      woff2: "font/woff2",
      woff: "font/woff",
      ttf: "font/ttf",
      otf: "font/otf",
    },
    ext = (p) => ((/\.([a-z0-9]+)$/i.exec(p) || [])[1] || "").toLowerCase(),
    // "songs/my song/map.txt" is fine, "../../elsewhere" is not
    safe = (p) => {
      let l = String(p).replace(/\\/g, "/").split("/").filter(Boolean);
      if (!l.length || l.length > 8 || String(p).length > 220) return "";
      if (l.some((x) => x === ".." || x[0] === "." || x[0] === "~" || /[\x00-\x1f\x7f:*?"<>|]/.test(x) || x.length > 90)) return "";
      return KINDS[ext(p)] ? l.join("/") : "";
    },
    b64 = async (blob) => {
      let b = new Uint8Array(await blob.arrayBuffer()),
        s = "";
      for (let i = 0; i < b.length; i += 32766) s += btoa(String.fromCharCode.apply(null, b.subarray(i, i + 32766)));
      return s;
    },
    bytes = (s) => {
      s = s.replace(/\s+/g, "");
      let out = new Uint8Array(Math.floor((s.length * 3) / 4) - (s.endsWith("==") ? 2 : s.endsWith("=") ? 1 : 0)),
        n = 0;
      for (let i = 0; i < s.length; i += 32768) {
        let c = atob(s.slice(i, i + 32768));
        for (let j = 0; j < c.length; j++) out[n++] = c.charCodeAt(j);
      }
      return out;
    },
    kind = (p) => KINDS[ext(p)] || "application/octet-stream",
    isText = (p) => /^(js|css|json|txt|md|lrc|glsl)$/.test(ext(p)),
    // the storage of the browser
    db = null,
    base = () =>
      (db =
        db ||
        new Promise((ok, no) => {
          let r = indexedDB.open("lyrics-mods", 2);
          // (what there is, and what is in it: a list does not have to load every song)
          r.onupgradeneeded = () =>
            ["files", "data"].forEach((n) => r.result.objectStoreNames.contains(n) || r.result.createObjectStore(n));
          r.onsuccess = () => ok(r.result);
          r.onerror = () => no(r.error);
        })),
    tx = (mode, f) =>
      base().then(
        (d) =>
          new Promise((ok, no) => {
            let t = d.transaction(["files", "data"], mode),
              r = f(t.objectStore("files"), t.objectStore("data"));
            t.oncomplete = () => ok(r && r.result);
            t.onerror = t.onabort = () => no(t.error || Error("The storage of the browser is full"));
          }),
      ),
    Page = {
      kind: "browser",
      list: () => tx("readonly", (s) => s.getAll()).then((v) => (v || []).filter((x) => x.size >= 0)),
      read: (p) => tx("readonly", (s, x) => x.get(p)).then((v) => v && new Blob([v], { type: kind(p) })),
      // (as plain bytes: private windows of some browsers refuse to keep a Blob)
      write: async (p, d) => {
        let b = await (d instanceof Blob ? d : new Blob([d])).arrayBuffer();
        return tx("readwrite", (s, x) => (s.put({ path: p, size: b.byteLength, at: Date.now() }, p), x.put(b, p)));
      },
      // one file, or a folder with everything in it
      remove: (p) => tx("readwrite", (...both) => both.map((s) => (s.delete(p), s.delete(IDBKeyRange.bound(p + "/", p + "/\uffff"))))[0]),
      reveal: null,
    };
  return {
    safe,
    kind,
    isText,
    ext,
    b64,
    bytes,
    // (which one it is is only known once the page has found out what it runs in)
    get on() {
      return Sys.files || Page;
    },
    Page,
  };
})();
