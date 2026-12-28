// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Keeps a line on screen when the next one is the same
// ---------- parts of one line ----------
var sameLine = (T, i, j) =>
  i >= 0 &&
  !!T[i] &&
  !!T[j] &&
  T[i].ln != null &&
  T[i].ln === T[j].ln &&
  T[i].words.length > 0 &&
  T[j].words.length > 0 &&
  T[j].t - T[i].t < 9;
// finds the room above the new part and puts the old one there, smaller. Without room it leaves
var stayLine = (root, E, u) => {
  if (stayLine.u === u && stayLine.k === E.sKey && stayLine.w === innerWidth + "x" + innerHeight) return;
  let old = root.querySelector(`.cam .shot.stay6[data-i="${u - 1}"]`),
    cur = root.querySelector(`.cam .shot[data-i="${u}"]:not(.stay6)`);
  if (!old || !cur) return;
  stayLine.u = u;
  stayLine.k = E.sKey;
  stayLine.w = innerWidth + "x" + innerHeight;
  let box = (s) => {
      let L = 1e9,
        R = -1e9,
        T = 1e9,
        B = -1e9;
      for (let w of s.children) {
        if (w.nodeName !== "SPAN") continue;
        ((L = Math.min(L, w.offsetLeft)),
          (R = Math.max(R, w.offsetLeft + w.offsetWidth)),
          (T = Math.min(T, w.offsetTop)),
          (B = Math.max(B, w.offsetTop + w.offsetHeight)));
      }
      return { L, R, T, B, x: (L + R) / 2, y: (T + B) / 2, w: R - L, h: B - T };
    },
    a = box(old),
    b = box(cur),
    W = old.offsetWidth,
    H = old.offsetHeight,
    vh = innerHeight / 100,
    gap = 2.4 * vh,
    room = b.T - gap - 1.5 * vh,
    k = Math.min(0.58, room / a.h, (W * 0.94) / a.w);
  if (!(k > 0.29)) return old.classList.add("gone6");
  let y = b.T - gap - (a.h * k) / 2,
    // left stays left, everything else stands above the middle of the new words
    x = cur.classList.contains("left") ? b.L + (a.w * k) / 2 : cur.classList.contains("right") ? b.R - (a.w * k) / 2 : b.x;
  x = Math.max((a.w * k) / 2, Math.min(W - (a.w * k) / 2, x));
  old.style.scale = k.toFixed(3);
  old.style.translate = `${(x - W / 2 - (a.x - W / 2) * k).toFixed(1)}px ${(y - H / 2 - (a.y - H / 2) * k).toFixed(1)}px`;
  old.classList.add("up6");
};
