// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// How early or late the words come, per song
var OFFSET_KEY = "lyrics_sync";
var readOffsets = () => {
  try {
    return JSON.parse(localStorage.getItem(OFFSET_KEY) || "{}");
  } catch {
    return {};
  }
};
var averageOffset = () => {
  let e = Object.values(readOffsets());
  return e.length ? e.reduce((t, n) => t + n, 0) / e.length : 0;
};
var offsetFor = (e) => {
  let t = readOffsets();
  return e in t ? t[e] : SYNC.has(e) ? 0 : (SYNC.first(e) ?? averageOffset());
};
var setOffset = (e, t) => {
  let n = readOffsets();
  ((n[e] = Math.round(t * 100) / 100), localStorage.setItem(OFFSET_KEY, JSON.stringify(n)));
};
var clearOffset = (e) => {
  let t = readOffsets();
  (delete t[e], localStorage.setItem(OFFSET_KEY, JSON.stringify(t)));
};
