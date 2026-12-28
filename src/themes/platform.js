// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Jump and run. A little hero hops from word to word and collects coins
Ways.put("platform", {
  come: "iris",
  n: "Jump and run",
  d: "A little hero hops from word to word and collects coins",
  full: 1,
  make(o) {
    let H0 = 168,
      W = Math.round(Math.max(224, (H0 * o.W) / o.H)),
      cv = H("canvas.scene", { width: W, height: H0 }),
      g = cv.getContext("2d"),
      mood = Math.floor(o.r() * 3),
      P = [
        {
          sky: ["#5aa9ff", "#9fd4ff"],
          hill: "#5fbf6a",
          hill2: "#8bd880",
          dirt: "#b5652b",
          dirt2: "#8c4619",
          top: "#4fc247",
          top2: "#8df07c",
          cloud: "#ffffff",
        },
        {
          sky: ["#1a1450", "#6b2f8f"],
          hill: "#3b2377",
          hill2: "#56309a",
          dirt: "#4b2b7e",
          dirt2: "#331b5e",
          top: "#ff5fa8",
          top2: "#ffb0d6",
          cloud: "#8f6bd0",
        },
        {
          sky: ["#ff8f5a", "#ffd08a"],
          hill: "#b04a5a",
          hill2: "#d46a63",
          dirt: "#7c3b4c",
          dirt2: "#582436",
          top: "#ffd34d",
          top2: "#fff1a6",
          cloud: "#fff0dc",
        },
      ][mood],
      pal = { h: "#ff8a3c", s: "#ffd9b8", k: "#1a1326", r: "#7a4dff", t: "#19b5a5", b: "#f4f0ff", l: "#3b2a66", w: "", g: "" },
      run = Pixels.hero.map((r) => r.replace(/[wg]/g, ".")),
      blocks = [],
      x1 = 40,
      cam = 0,
      hills = [],
      me = { x: 20, y: 100, a: [20, 100], b: [20, 100], t: 1 },
      coins = 0,
      score = H("b", {}, "0"),
      pops = [],
      face = '"Pixelify Sans", "LK Tech", monospace',
      F = 15,
      base = 118,
      last = null,
      tw = (t) => ((g.font = `${F}px ${face}`), g.measureText(t).width);
    o.box.append(
      cv,
      H(
        "div.hd7",
        {},
        H("span", {}, o.who),
        H("span", {}, H("i"), " \u00d7 ", score),
        H("span", {}, "Level " + (1 + Math.floor(o.r() * 30))),
      ),
    );
    document.fonts && document.fonts.load(`${F}px ${face}`, "A").catch(() => {});
    let grad = g.createLinearGradient(0, 0, 0, H0),
      rr = (n) => {
        let x = Math.sin(n * 91.7) * 43758.5;
        return x - Math.floor(x);
      };
    return {
      lead: 0.3,
      line(i, quick) {
        // the way through this line: one block for each word
        let W2 = o.words(i),
          y = base - 6;
        last = { i, b: [] };
        W2.forEach((w, j) => {
          let ww = Math.max(18, Math.ceil(tw(w)) + 12);
          y = j === 0 ? base - 8 : Math.max(58, Math.min(base - 4, y + [-15, 12, -11, 16, -17, 9][(j + i) % 6]));
          let b = { x: x1, y, w: ww, t: w, on: 0, hit: 0, c: !(j % 2) };
          blocks.push(b);
          last.b.push(b);
          x1 += ww + 10;
        });
        x1 += 26;
        while (blocks.length > 60) blocks.shift();
        quick && last.b.forEach((b) => ((b.on = 1), (b.c = 0)));
      },
      word(i, j) {
        let b = last && last.b[j];
        if (!b) return;
        b.on = 1;
        b.hit = 1;
        me.a = [me.x, me.y];
        me.b = [b.x + b.w / 2, b.y];
        me.t = o.quick() ? 1 : 0;
        if (o.quick()) ((me.x = me.b[0]), (me.y = me.b[1]));
        if (b.c) {
          b.c = 0;
          coins++;
          score.textContent = coins;
          o.quick() || pops.push([b.x + b.w / 2, b.y - 26, 1]);
        }
      },
      tick(x) {
        let t = x.now / 1000,
          d = Math.min(0.05, x.dt || 0);
        if (me.t < 1) {
          let dist = Math.abs(me.b[0] - me.a[0]);
          me.t = Math.min(1, me.t + d / Math.min(0.34, 0.16 + dist * 0.0016));
          me.x = me.a[0] + (me.b[0] - me.a[0]) * me.t;
          me.y = me.a[1] + (me.b[1] - me.a[1]) * me.t - Math.sin(me.t * Math.PI) * Math.min(26, 10 + dist * 0.2);
        }
        cam += (me.x - W * 0.42 - cam) * (x.dt ? 1 - Math.exp(-x.dt * 5) : 1);
        let C = Math.round(cam);
        if (!this.g) {
          (grad.addColorStop(0, P.sky[0]), grad.addColorStop(1, P.sky[1]));
          this.g = 1;
        }
        g.fillStyle = grad;
        g.fillRect(0, 0, W, H0);
        // clouds, hills and bushes move at their own speed
        g.fillStyle = P.cloud;
        for (let i = 0; i < 6; i++) {
          let q = ((((i * 83 - Math.round(cam * 0.2 + t * 2)) % (W + 80)) + W + 80) % (W + 80)) - 50,
            y = 14 + ((i * 29) % 44);
          (g.fillRect(q + 4, y, 26, 8), g.fillRect(q, y + 3, 36, 6), g.fillRect(q + 10, y - 4, 12, 5));
        }
        for (let k = 0; k < 2; k++) {
          g.fillStyle = k ? P.hill : P.hill2;
          for (let q = -((Math.round(cam * (0.3 + k * 0.25)) % 96) + 96) % 96; q < W + 60; q += 96) {
            let r0 = 40 - k * 12,
              cx = q + 30 + k * 40,
              cy = H0 - 14;
            // (drawn line by line, but only once. Hundreds of thin lines in every picture were most of the work here)
            let hill = (hills[k] =
              hills[k] ||
              ((c) => {
                ((c.width = 80), (c.height = 40));
                let h = c.getContext("2d");
                h.fillStyle = k ? P.hill : P.hill2;
                for (let y = 0; y < r0; y++) {
                  let w = Math.round(Math.sqrt(r0 * r0 - y * y) * 0.9);
                  h.fillRect(40 - w, 39 - y, w * 2, 1);
                }
                return c;
              })(document.createElement("canvas")));
            g.drawImage(hill, cx - 40, cy - 39);
          }
        }
        // the ground
        g.fillStyle = P.dirt;
        g.fillRect(0, H0 - 18, W, 18);
        g.fillStyle = P.top;
        g.fillRect(0, H0 - 18, W, 4);
        g.fillStyle = P.dirt2;
        for (let q = -(C % 16) - 16; q < W; q += 16) (g.fillRect(q, H0 - 9, 7, 2), g.fillRect(q + 9, H0 - 4, 5, 2));
        // the words
        g.font = `${F}px ${face}`;
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        for (let b of blocks) {
          let q = b.x - C;
          if (q > W + 10 || q + b.w < -10) continue;
          b.hit *= 0.84;
          let y = Math.round(b.y + b.hit * 3);
          g.fillStyle = b.on ? P.dirt2 : "rgba(20,16,40,.42)";
          g.fillRect(q, y, b.w, 20);
          g.fillStyle = b.on ? P.dirt : "rgba(20,16,40,.3)";
          g.fillRect(q + 1, y + 1, b.w - 2, 17);
          g.fillStyle = b.on ? P.top : "rgba(255,255,255,.35)";
          g.fillRect(q, y, b.w, 3);
          if (b.on) ((g.fillStyle = P.top2), g.fillRect(q + 1, y, b.w - 2, 1));
          g.fillStyle = "rgba(0,0,0,.45)";
          b.on && g.fillText(b.t, q + b.w / 2 + 1, y + 16);
          g.fillStyle = b.on ? "#ffffff" : "rgba(255,255,255,.5)";
          g.fillText(b.t, q + b.w / 2, y + 15);
          if (b.c) {
            let s = Math.abs(Math.cos(t * 4 + b.x));
            g.fillStyle = "#ffd34d";
            let cw = Math.max(1, Math.round(5 * s));
            (g.fillRect(q + b.w / 2 - cw / 2, b.y - 15, cw, 8),
              (g.fillStyle = "#fff6c4"),
              g.fillRect(q + b.w / 2 - cw / 2, b.y - 15, 1, 8));
          }
        }
        // the hero
        let up = me.t < 1,
          idle = up ? 0 : x.beat > 0.5 ? 1 : 0,
          hx = Math.round(me.x - C) - 6,
          hy = Math.round(me.y) - 16 + idle;
        Pixels.draw(g, run, hx, hy, pal);
        if (up) ((g.fillStyle = "rgba(255,255,255,.6)"), g.fillRect(hx - 3, hy + 14, 3, 1), g.fillRect(hx - 5, hy + 10, 4, 1));
        for (let i = pops.length - 1; i >= 0; i--) {
          let p = pops[i];
          p[2] -= d * 2.2;
          if (p[2] <= 0) {
            pops.splice(i, 1);
            continue;
          }
          Pixels.draw(g, Pixels.coin, p[0] - C - 2, p[1] - (1 - p[2]) * 16, { y: "#ffd34d", w: "#fff6c4", o: "#c98a1a" });
        }
        rr;
      },
    };
  },
});
