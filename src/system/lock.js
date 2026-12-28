// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Keeps the way to the computer to the app itself. This has to stay the first part of the app
// The window around the page can run commands on this computer. It only listens to messages that carry a key, and it hands that key
// to the page once, before anything else runs. It is taken here and wiped from the page, so code from a mod never sees it.
var KEY = window.__lyricsKey || "";
try {
  delete window.__lyricsKey;
} catch {}
// what the app uses all the time stays what it is now, whatever a mod does to the page later
var {
  Array,
  Object,
  String,
  Number,
  Boolean,
  JSON,
  Math,
  Date,
  RegExp,
  Map,
  Set,
  WeakMap,
  Promise,
  Error,
  TypeError,
  Uint8Array,
  Uint32Array,
  Float32Array,
  DataView,
  TextEncoder,
  TextDecoder,
  Blob,
  parseInt,
  parseFloat,
  isFinite,
  isNaN,
  encodeURIComponent,
  decodeURIComponent,
  atob,
  btoa,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
} = window;
var Lock = {
  on: !1,
  // before the first code of somebody else runs: the tools that commands are put together with can no longer be exchanged
  close() {
    if (Lock.on) return;
    Lock.on = !0;
    for (let o of [String, Array, RegExp, Number, Promise, Function, Map, Set]) (Object.freeze(o.prototype), Object.freeze(o));
    Object.freeze(JSON);
    Object.freeze(Object);
    Object.freeze(Object.getPrototypeOf([][Symbol.iterator]()));
    Object.freeze(Object.getPrototypeOf(new Map().entries()));
    // (nothing new may be added to every object, but what is there can still be named again)
    Object.preventExtensions(Object.prototype);
  },
};
