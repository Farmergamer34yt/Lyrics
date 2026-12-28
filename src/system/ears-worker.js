// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Runs in a worker: turns sound into the numbers that the instrument and beat listeners need
// runs a listener inside a worker: a tiny file system in memory and just enough of an operating system for a C program
var earsWorker = `function () {
  let files = new Map(), order = 0, code = null, model = null, first = null;
  let raw = (s) => { let b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  let run = async (args) => {
    let mem = null, out = [], te = new TextEncoder(), td = new TextDecoder(), fds = [{}, { out }, { out: [] }, { dir: 1 }];
    let dv = () => new DataView(mem.buffer), u8 = () => new Uint8Array(mem.buffer);
    let argv = args.map((a) => te.encode(a + "\\0"));
    let path = (p, n) => td.decode(u8().slice(p, p + n)).replace(/^[.\\/]+/, "");
    let stat = (p, type, size) => { let d = dv(); for (let i = 0; i < 64; i += 8) d.setBigUint64(p + i, 0n, true); d.setUint8(p + 16, type); d.setBigUint64(p + 24, 1n, true); d.setBigUint64(p + 32, BigInt(size), true); return 0; };
    let W = {
      args_sizes_get: (c, s) => (dv().setUint32(c, argv.length, true), dv().setUint32(s, argv.reduce((a, b) => a + b.length, 0), true), 0),
      args_get: (p, b) => { argv.forEach((a, i) => { dv().setUint32(p + i * 4, b, true); u8().set(a, b); b += a.length; }); return 0; },
      environ_sizes_get: (c, s) => (dv().setUint32(c, 0, true), dv().setUint32(s, 0, true), 0),
      environ_get: () => 0,
      clock_res_get: (i, p) => (dv().setBigUint64(p, 1000n, true), 0),
      clock_time_get: (i, x, p) => (dv().setBigUint64(p, BigInt(Math.round((i ? performance.now() : Date.now()) * 1e6)), true), 0),
      random_get: (p, n) => (crypto.getRandomValues(u8().subarray(p, p + n)), 0),
      sched_yield: () => 0,
      proc_exit: (c) => { throw { exit: c }; },
      fd_prestat_get: (fd, p) => { if (fd !== 3) return 8; dv().setUint32(p, 0, true); dv().setUint32(p + 4, 1, true); return 0; },
      fd_prestat_dir_name: (fd, p) => (u8().set(te.encode("/"), p), 0),
      fd_fdstat_get: (fd, p) => { if (!fds[fd]) return 8; let d = dv(); d.setUint8(p, fd < 3 ? 2 : fds[fd].dir ? 3 : 4); d.setUint16(p + 2, 0, true); d.setBigUint64(p + 8, 0x1fffffffn, true); d.setBigUint64(p + 16, 0x1fffffffn, true); return 0; },
      fd_fdstat_set_flags: () => 0,
      fd_close: (fd) => { let f = fds[fd]; if (!f) return 8; if (f.w) files.set(f.n, { d: f.d.slice(0, f.len), o: ++order }); fds[fd] = null; return 0; },
      fd_filestat_get: (fd, p) => { let f = fds[fd]; return f ? stat(p, f.dir ? 3 : fd < 3 ? 2 : 4, f.len || 0) : 8; },
      path_filestat_get: (fd, fl, p, n, b) => { let f = files.get(path(p, n)); return f ? stat(b, 4, f.d.length) : 44; },
      path_open: (dir, df, p, n, of, r1, r2, ff, res) => {
        let name = path(p, n), f = files.get(name), o;
        if (!f && !(of & 1)) return 44;
        let write = !!(of & 1) || !!(of & 8) || !!(r1 & 64n);
        let d = f && !(of & 8) ? f.d : new Uint8Array(0);
        o = { n: name, d: write ? d.slice() : d, len: d.length, p: 0, w: write, add: ff & 1 };
        let k = fds.length; fds.push(o); dv().setUint32(res, k, true); return 0;
      },
      fd_seek: (fd, off, wh, res) => { let f = fds[fd]; if (!f || fd < 4) return 70; f.p = Number(off) + (wh === 1 ? f.p : wh === 2 ? f.len : 0); dv().setBigUint64(res, BigInt(f.p), true); return 0; },
      fd_tell: (fd, res) => (dv().setBigUint64(res, BigInt(fds[fd].p), true), 0),
      fd_read: (fd, io, n, res) => { let f = fds[fd], got = 0, d = dv(); if (!f) return 8; if (f.d) for (let i = 0; i < n; i++) { let b = d.getUint32(io + i * 8, true), l = Math.min(d.getUint32(io + i * 8 + 4, true), f.len - f.p); if (l <= 0) break; u8().set(f.d.subarray(f.p, f.p + l), b); f.p += l; got += l; } d.setUint32(res, got, true); return 0; },
      fd_write: (fd, io, n, res) => {
        let f = fds[fd], all = 0, d = dv(); if (!f) return 8;
        for (let i = 0; i < n; i++) {
          let b = d.getUint32(io + i * 8, true), l = d.getUint32(io + i * 8 + 4, true), x = u8().subarray(b, b + l); all += l;
          if (f.out) f.out.push(x.slice());
          else { f.add && (f.p = f.len); if (f.p + l > f.d.length) { let q = new Uint8Array(Math.max(f.p + l, f.d.length * 2, 4096)); q.set(f.d.subarray(0, f.len)); f.d = q; } f.d.set(x, f.p); f.p += l; f.len = Math.max(f.len, f.p); }
        }
        d.setUint32(res, all, true); return 0;
      },
      path_unlink_file: (fd, p, n) => (files.delete(path(p, n)) ? 0 : 44),
      path_rename: (a, p, n, b, q, m) => { let x = path(p, n), f = files.get(x); if (!f) return 44; files.delete(x); files.set(path(q, m), f); return 0; },
    };
    let none = () => 52, imp = {};
    for (let i of WebAssembly.Module.imports(code)) (imp[i.module] = imp[i.module] || {})[i.name] = W[i.name] || none;
    let inst = await WebAssembly.instantiate(code, imp);
    mem = inst.exports.memory;
    try { inst.exports._start(); } catch (e) { if (!e || e.exit === undefined) throw e; }
    let n = out.reduce((a, b) => a + b.length, 0), t = new Uint8Array(n), k = 0;
    for (let x of out) { t.set(x, k); k += x.length; }
    return td.decode(t);
  };
  let queue = Promise.resolve();
  onmessage = (e) => {
    let m = e.data;
    if (m.op === "put") files.set(m.name, { d: m.d, o: ++order });
    if (m.op === "drop") m.files.forEach((f) => files.delete(f));
    if (m.op === "load") first = WebAssembly.compile(raw(m.code)).then((c) => { code = c; files.set("model.bin", { d: raw(m.model), o: 0 }); });
    if (m.op === "run") queue = queue.then(async () => {
      try {
        await first;
        if (m.fresh) files.delete(m.fresh);
        files.set(m.id + ".job", { d: new TextEncoder().encode(m.job), o: ++order });
        let out = await run(["listener", "model.bin", m.id + ".job"]);
        files.delete(m.id + ".job"); files.delete(m.id + ".pcm");
        if (m.trim) { let end = m.trim[0].replace("*", ""), l = [...files].filter(([k]) => k.endsWith(end)).sort((a, b) => b[1].o - a[1].o); l.slice(m.trim[1] - 1).forEach(([k]) => files.delete(k)); }
        postMessage({ n: m.n, out });
      } catch (x) { postMessage({ n: m.n, bad: String((x && x.message) || x) }); }
    });
  };
}`;
