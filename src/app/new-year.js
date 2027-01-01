// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// The last minute of the year: a countdown over the show, and fireworks at midnight
var NewYear = {
  el: null,
  now: () => Date.now(),
  // seconds until the year turns. Below zero: that long ago
  left() {
    let d = new Date(NewYear.now()),
      y = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
    return (new Date(y, 0, 1).getTime() - d.getTime()) / 1000;
  },
  tick() {
    let Y = NewYear,
      s = Y.left(),
      due = s <= 60 && s > -24 && Math.abs(s) < 61 && showOpen && !Menu.isOpen && ((window.__prefs || {}).party || 0) < 2;
    if (!due) return Y.el && Y.shut();
    if (!Y.el) {
      Y.num = H("b");
      Y.text = H("span");
      Y.cv = H("canvas");
      Y.el = document.body.appendChild(H("div.ny82", { "aria-live": "polite" }, Y.cv, H("div", {}, Y.num, Y.text)));
    }
    let n = Math.ceil(s);
    if (n === Y.n) return;
    Y.n = n;
    Y.el.dataset.m = n > 10 ? "far" : n > 0 ? "near" : "done";
    if (n > 0) {
      Y.num.textContent = n > 10 ? "0:" + String(n === 60 ? 59 : n).padStart(2, "0") : n;
      Y.text.textContent = n > 10 ? "until the new year" : "";
      if (n <= 10) {
        Touch.buzz(0.5, 50);
        Y.num.animate &&
          Y.num.animate(
            [
              { scale: 1.5, opacity: 0 },
              { scale: 1, opacity: 1 },
            ],
            { duration: Calm.on ? 1 : 260, easing: "ease-out" },
          );
      }
    } else {
      Y.num.textContent = new Date(Y.now() + 3e4).getFullYear();
      Y.text.textContent = "Happy new year";
      Y.fire || Y.fireworks();
    }
  },
  shut() {
    NewYear.el.remove();
    ((NewYear.el = null), (NewYear.fire = 0), (NewYear.n = null));
  },
  fireworks() {
    let Y = NewYear,
      cv = Y.cv,
      g = cv.getContext("2d"),
      bits = [],
      was = performance.now(),
      next = 0,
      cols = ["#ff4f7d", "#ffc931", "#4fe0c6", "#8f7bff", "#fff3e2", "#ff8a3d"];
    Y.fire = 1;
    let step = (t) => {
      if (!Y.el) return;
      let q = Math.min(1.5, devicePixelRatio || 1),
        [W, Hh] = [innerWidth, innerHeight],
        dt = Math.min(0.05, (t - was) / 1000);
      was = t;
      if (cv.width !== Math.round(W * q) || cv.height !== Math.round(Hh * q))
        ((cv.width = Math.round(W * q)), (cv.height = Math.round(Hh * q)));
      g.setTransform(q, 0, 0, q, 0, 0);
      g.clearRect(0, 0, W, Hh);
      if (t > next && Y.left() > -20) {
        next = t + (Calm.on ? 1400 : 420) + Math.random() * 500;
        let [x, y, c, r] = [
          W * (0.12 + Math.random() * 0.76),
          Hh * (0.12 + Math.random() * 0.42),
          cols[Math.floor(Math.random() * 6)],
          0.6 + Math.random() * 0.7,
        ];
        for (let i = 0; i < 64; i++) {
          let a = (i / 64) * Math.PI * 2,
            v = Math.min(W, Hh) * 0.36 * r * (i % 2 ? 1 : 0.62) * (0.92 + Math.random() * 0.16);
          bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 2 ? c : "#fff3e2", l: 1 });
        }
      }
      bits = bits.filter((b) => (b.l -= dt * 0.62) > 0);
      g.lineCap = "round";
      for (let b of bits) {
        let k = Math.exp(-dt * 1.9);
        ((b.vx *= k), (b.vy = b.vy * k + 46 * dt));
        g.globalAlpha = Math.min(1, b.l * 1.6);
        g.strokeStyle = b.c;
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(b.x, b.y);
        ((b.x += b.vx * dt), (b.y += b.vy * dt));
        g.lineTo(b.x - b.vx * 0.045, b.y - b.vy * 0.045);
        g.stroke();
      }
      g.globalAlpha = 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },
};
setInterval(NewYear.tick, 200);
