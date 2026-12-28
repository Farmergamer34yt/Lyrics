// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// 14. SAWADIKA: one night in Bangkok. A greeting in the dark, a neon alley, a tuk-tuk ride, a boxing ring, kites over the river.
// Everything here is drawn for this app. The parts follow the song: every refrain gets a place of its own, the verses the ones in between.
Songs.sawadika = () => {
  const BLK = "#07050b",
    RED = "#e3162f",
    GLD = "#ffc24a",
    IND = "#4436ff",
    IVO = "#fff3df",
    PNK = "#ff3d8b",
    CYN = "#2be4ff",
    GRN = "#3dffa0",
    SKIN = "#c98b62",
    TH = 'Kanit, Thonburi, "Leelawadee UI", "Noto Sans Thai", sans-serif',
    LUX = 'Chonburi, "Noto Serif Thai", Didot, serif',
    // what the signs say: hello, night, open, star, soi 9, delicious, tuk-tuk, Muay Thai, Bangkok, good job
    SIGNS = ["สวัสดี", "ราตรี", "เปิด", "ดาว", "ซอย ๙", "อร่อย", "ตุ๊กตุ๊ก", "มวยไทย", "กรุงเทพ", "เก่งมาก"],
    TUBE = [PNK, CYN, GLD, GRN, "#ff5a3c", "#b48bff"],
    // a flame out of the old temple patterns, and the flower with four petals
    FLAME = "M0 48C-34 40 -42 2 -16 -10C-3 -16 11 -7 5 4C1 11 -8 9 -8 2C-22 13 -9 34 7 25C25 14 20 -18 0 -50C35 -24 44 27 0 48Z",
    PETAL = "M0 -30C7 -15 15 -7 30 0C15 7 7 15 0 30C-7 15 -15 7 -30 0C-15 -7 -7 -15 0 -30Z",
    BELL = "M-34 0H34V-7H27V-13H21C21 -31 12 -35 9 -50L4 -56L2 -84L0 -112L-2 -84L-4 -56L-9 -50C-12 -35 -21 -31 -21 -13H-27V-7H-34Z",
    TOWER = "M-30 0H30V-8H24L21 -46C20 -70 9 -84 5 -96L0 -124L-5 -96C-9 -84 -20 -70 -21 -46L-24 -8H-30Z",
    bar = () => Math.floor(bt / 4),
    // a cloth with gold on it
    silk = (key, base, thread, second) =>
      cached(
        "silk" + key,
        (c) => {
          let s = c.canvas.width / 6;
          fillAll(c, base);
          for (let j = -1; j < 26; j++)
            for (let i = -1; i < 8; i++) {
              let x = (i + (j % 2 ? 0.5 : 0)) * s,
                y = (j * s) / 2;
              at(c, x, y, 0, s / 74, () => {
                shape(c, PETAL, thread);
                at(c, 0, 0, 0, 0.62, () => shape(c, PETAL, base));
                at(c, 0, 0, 0.785, 0.34, () => shape(c, PETAL, second));
                dot(c, 0, 0, 3.4, thread);
              });
            }
          let l = c.createLinearGradient(0, 0, c.canvas.width, 0);
          [0, 0.25, 0.5, 0.75, 1].forEach((k, i) => l.addColorStop(k, i % 2 ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.34)"));
          fillAll(c, l);
        },
        u * 46,
        u * 92,
      ),
    // a hanging piece of it that moves in the wind
    drape = (g, c, x, y, w, h, seed, amp = 1) => {
      let n_ = 22;
      for (let i = 0; i < n_; i++) {
        let k = i / n_,
          a = Math.sin(sm * 1.3 + k * 5 + seed) * u * 2.2 * amp * k,
          b = Math.sin(sm * 1.7 + k * 3.2 + seed * 2) * 0.03 * k * amp;
        g.drawImage(c, 0, c.height * k, c.width, c.height / n_, x + a - (w * b) / 2, y + h * k, w * (1 + b), h / n_ + 1);
      }
    },
    // a neon sign is painted once with its light around it, and then only switched
    sign = (text, col, tall) => {
      let px = u * 9,
        chars = tall ? Math.min(6, glyphs(text).length) : 1,
        w = tall ? px * 1.9 : px * (1.3 + glyphs(text).length * 0.62),
        h = tall ? px * (0.9 + chars * 1.18) : px * 2;
      return cached(
        "sign" + text + col + tall,
        (c) => {
          let m = u * 5;
          box(c, m, m, w, h, u * 1.4, "rgba(8,5,14,.9)");
          c.shadowColor = col;
          c.strokeStyle = col;
          c.lineWidth = u * 0.5;
          for (let i = 0; i < 2; i++) {
            c.shadowBlur = u * (i ? 1.4 : 4.5);
            (c.beginPath(), c.roundRect(m + u, m + u, w - u * 2, h - u * 2, u), c.stroke());
          }
          let put = (s, x, y) => {
            for (let i = 0; i < 2; i++)
              ((c.shadowBlur = u * (i ? 1.2 : 4)), txt(c, s, x, y, px, { fill: i ? "#fff" : col, line: null, font: TH, weight: 800 }));
          };
          if (tall)
            glyphs(text)
              .slice(0, 6)
              .forEach((s, i) => put(s, m + w / 2, m + px * (1 + i * 1.18)));
          else put(text, m + w / 2, m + h / 2 + u * 0.3);
        },
        w + u * 10,
        h + u * 10,
      );
    },
    lit = (i) => (r(i + Math.floor(sm * 9)) > 0.93 ? 0.25 : 1) * (0.72 + 0.28 * (Math.floor(bt) % 3 === i % 3 ? beat : 0.4)),
    // a path that is different in every picture, so it is not kept like the ones of shape()
    live = (g, d, fill, line, w) => {
      let p = new Path2D(d);
      fill && ((g.fillStyle = fill), g.fill(p));
      line && ((g.strokeStyle = line), (g.lineWidth = w), (g.lineJoin = g.lineCap = "round"), g.stroke(p));
    },
    // ----- the people. Outlines with light around them, nobody in particular
    pose = (ph, k = 5) => ["jerk", "wave", "jump", "mic", "slow"][((Math.floor(ph / 8) % k) + k) % k],
    crew = (g, x, y, s, ph, o = {}) => {
      let b = Math.floor(ph),
        side = b % 2 ? 1 : -1,
        k = ease4(ph - b),
        mv = o.move || pose(ph),
        dip = mv === "slow" ? Math.sin(ph * Math.PI) * 4 : 6 + k * 7,
        sway = mv === "slow" ? Math.sin(ph * Math.PI * 0.5) * 10 : side * (6 + k * 6),
        line = o.rim || PNK;
      let hx = sway * 1.25,
        hy = -153 + dip,
        lag = Math.sin((ph - 0.24) * Math.PI) * 15 + sway * 0.5;
      // a high ponytail, always a little late
      at(g, x, y, 0, s, () =>
        live(
          g,
          `M${hx - 5} ${hy - 19}C${hx - 13 - lag * 0.4} ${hy - 34} ${hx - 32 - lag * 0.5} ${hy - 20} ${hx - 31 - lag} ${hy + 8}C${hx - 30 - lag * 1.2} ${hy + 26} ${hx - 38 - lag * 1.5} ${hy + 40} ${hx - 28 - lag * 1.7} ${hy + 54}C${hx - 14 - lag * 1.2} ${hy + 40} ${hx - 14 - lag} ${hy + 14} ${hx + 5} ${hy - 17}Z`,
          "#0b0710",
          line,
          2.4,
        ),
      );
      dancer(
        g,
        x,
        y,
        s,
        ph,
        Object.assign({ top: "#17111d", legs: "#0f0b15", shoe: "#1f1826", skin: SKIN, line, lw: 1.7, move: mv, face: !1 }, o),
      );
      at(g, x + hx * s, y + hy * s, sway * 0.012, s, () => {
        shape(g, "M-16.500 -1C-19 -25 19 -25 16.500 -1C13 -11 3 -12 -4 -11C-10 -10 -14 -7 -16.500 -1Z", "#0b0710");
        o.shades &&
          (box(g, -13, -4, 11.5, 7.4, 2.6, "#07050b"),
          box(g, 1.5, -4, 11.5, 7.4, 2.6, "#07050b"),
          trace(
            g,
            [
              [-3, -2],
              [3, -2],
            ],
            "#07050b",
            1.6,
          ),
          trace(
            g,
            [
              [-10, -2],
              [-7, -2],
            ],
            "rgba(255,255,255,.55)",
            1.2,
          ));
      });
    },
    // somebody who stands there and greets: the palms meet in front of the chest, and the head goes down a little
    greeter = (g, x, y, s, bow, rim) =>
      at(g, x, y, 0, s, () => {
        let d = bow * 9,
          L = (p, w, c) => (trace(g, p, rim, w + 3.4), trace(g, p, c, w)),
          skin = SKIN;
        live(
          g,
          `M-21 ${-158 + d}C-26 -190 26 -190 21 ${-158 + d}C28 -128 30 -104 22 -84H-22C-30 -104 -28 -128 -21 ${-158 + d}Z`,
          "#0b0710",
          rim,
          2.4,
        );
        (L(
          [
            [-9, -80],
            [-13, -42],
            [-14, -6],
          ],
          15,
          "#0f0b15",
        ),
          L(
            [
              [9, -80],
              [13, -42],
              [14, -6],
            ],
            15,
            "#0f0b15",
          ));
        (box(g, -28, -9, 22, 10, 4, "#241c2c"), box(g, 6, -9, 22, 10, 4, "#241c2c"));
        shape(g, "M-22 -132H22L17 -78H-17Z", RED, rim, 2.4);
        (trace(
          g,
          [
            [0, -130],
            [0, -80],
          ],
          GLD,
          1.6,
        ),
          trace(
            g,
            [
              [-19, -100],
              [19, -100],
            ],
            GLD,
            1.6,
          ));
        (L(
          [
            [-20, -128],
            [-33, -104],
            [-3, -112 + d * 0.4],
          ],
          11,
          "#17111d",
        ),
          L(
            [
              [20, -128],
              [33, -104],
              [3, -112 + d * 0.4],
            ],
            11,
            "#17111d",
          ));
        live(g, `M0 ${-138 + d * 0.5}C7 -128 7 -114 4 -106H-4C-7 -114 -7 -128 0 ${-138 + d * 0.5}Z`, skin, rim, 1.6);
        (dot(g, 0, -154 + d, 17.6, rim), dot(g, 0, -154 + d, 16, skin));
        live(g, `M-17 ${-156 + d}C-18 -182 18 -182 17 ${-156 + d}C8 ${-168 + d} -8 ${-168 + d} -17 ${-156 + d}Z`, "#0b0710");
      }),
    // ----- the tuk-tuk: three wheels, too many lights
    tuk = (g, x, y, s, { col = IND, trim = GLD, who = !0, seed = 0, wave = 0 } = {}) =>
      at(g, x, y + Math.sin(sm * 13 + seed) * s * 1.1, Math.sin(sm * 5 + seed) * 0.012, s, () => {
        let spin = sm * 14;
        // light on the road
        let l = g.createLinearGradient(70, 0, 230, 0);
        (l.addColorStop(0, "rgba(255,240,190,.55)"), l.addColorStop(1, "rgba(255,240,190,0)"));
        poly(
          g,
          [
            [78, 4],
            [240, -22],
            [240, 46],
            [78, 20],
          ],
          l,
        );
        glow(g, 0, 46, 100, col, 0.5);
        shape(g, "M-84 -58H-70L-66 -14H-88Z", "#120d1c");
        if (who) {
          // the one in the back enjoys the night
          at(g, -46, -14, Math.sin(bt * Math.PI) * 0.05, 1, () => {
            (shape(g, "M-15 -4C-18 -26 14 -26 14 -4Z", RED), dot(g, 1, -33, 10.5, SKIN));
            live(
              g,
              `M-12 -34C-13 -50 14 -49 12 -33L10 -36C2 -40 -4 -38 -6 -30C-6 -16 -12 -8 ${-20 - Math.sin(sm * 7) * 4} -4C-20 -16 -13 -20 -12 -34Z`,
              "#0b0710",
            );
            box(g, 1, -37, 12, 4.4, 2, "#0b0710");
            let a = wave ? -1.9 - Math.sin(bt * Math.PI) * 0.35 : -0.5;
            (trace(
              g,
              [
                [8, -18],
                [8 + Math.cos(a) * 16, -18 + Math.sin(a) * 16],
                [10 + Math.cos(a - 0.3) * 30, -18 + Math.sin(a - 0.3) * 30],
              ],
              RED,
              7,
            ),
              dot(g, 10 + Math.cos(a - 0.3) * 32, -18 + Math.sin(a - 0.3) * 32, 4, SKIN));
          });
          at(
            g,
            22,
            -12,
            0,
            1,
            () => (
              shape(g, "M-13 4C-16 -20 10 -22 10 2Z", "#241c33"),
              dot(g, 0, -28, 9, SKIN),
              shape(g, "M-10 -29C-10 -42 11 -42 11 -30H18V-27H-10Z", "#14101c"),
              trace(
                g,
                [
                  [4, -14],
                  [18, -6],
                  [30, -10],
                ],
                "#241c33",
                6,
              )
            ),
          );
        }
        shape(g, "M-92 32V-6Q-92 -18 -78 -18H-12L4 10H40Q68 10 78 32Z", col, BLK, 4);
        shape(g, "M-88 10H0L6 18H-88Z", trim);
        g.save();
        for (let i = 0; i < 6; i++) at(g, -80 + i * 13, -3, 0, 0.17, () => shape(g, PETAL, trim));
        g.restore();
        shape(g, "M-92 -58Q-90 -76 -74 -78H34Q48 -78 54 -66L58 -56H-92Z", blend(col, "#000000", 0.35), BLK, 4);
        (trace(
          g,
          [
            [-84, -56],
            [-84, -16],
          ],
          BLK,
          5,
        ),
          trace(
            g,
            [
              [-12, -56],
              [-9, -16],
            ],
            BLK,
            4,
          ),
          trace(
            g,
            [
              [52, -56],
              [64, 10],
            ],
            BLK,
            5,
          ));
        poly(
          g,
          [
            [36, -56],
            [50, -56],
            [62, 6],
            [46, 6],
          ],
          "rgba(190,230,255,.25)",
        );
        trace(
          g,
          [
            [40, 4],
            [50, -14],
            [38, -16],
          ],
          "#3a3348",
          3.4,
        );
        // strings of small lamps
        for (let i = 0; i < 15; i++) {
          let on = (i + Math.floor(bt * 2)) % 3 === 0;
          dot(g, -86 + i * 10.2, -52 + Math.sin(i * 1.6) * 2, on ? 3 : 1.9, on ? "#fff" : TUBE[i % 6]);
        }
        for (let i = 0; i < 13; i++) dot(g, -84 + i * 12.6, 27, 1.8, (i + Math.floor(bt * 2)) % 4 ? CYN : "#fff");
        (dot(g, 76, 14, 8, BLK), dot(g, 77, 14, 6, "#fff6d8"));
        [
          [-58, 34, 17],
          [62, 36, 15],
        ].forEach(([wx, wy, R]) => {
          (dot(g, wx, wy, R, BLK), dot(g, wx, wy, R * 0.6, "#c9ccd8"), dot(g, wx, wy, R * 0.26, BLK));
          for (let i = 0; i < 4; i++)
            trace(
              g,
              [
                [wx, wy],
                [wx + Math.cos(spin + i * 1.571) * R * 0.55, wy + Math.sin(spin + i * 1.571) * R * 0.55],
              ],
              "#6b6f80",
              2,
            );
        });
        shape(g, "M46 24Q62 12 80 28", null, BLK, 4);
      }),
    // ----- kites: the star that fights and the little one with the long tail
    star = (g, x, y, s, rot, a, b) =>
      at(g, x, y, rot, s, () => {
        shape(g, "M0 -62C8 -34 18 -24 62 -26C34 -6 28 8 40 48C16 28 -16 28 -40 48C-28 8 -34 -6 -62 -26C-18 -24 -8 -34 0 -62Z", a, IVO, 3);
        (at(g, 0, -4, 0, 0.62, () => shape(g, PETAL, b)), at(g, 0, -4, 0.785, 0.34, () => shape(g, PETAL, a)));
        [
          [0, -58],
          [58, -25],
          [38, 44],
          [-38, 44],
          [-58, -25],
        ].forEach(([px, py]) =>
          trace(
            g,
            [
              [0, -4],
              [px, py],
            ],
            "rgba(255,243,223,.5)",
            1.4,
          ),
        );
      }),
    tailed = (g, x, y, s, rot, a, seed) =>
      at(g, x, y, rot, s, () => {
        let p = [];
        for (let i = 0; i < 16; i++) p.push([Math.sin(sm * 4 + seed - i * 0.5) * (2 + i * 0.8), 26 + i * 9]);
        (trace(g, p, a, 3.4),
          shape(g, "M0 -30L28 0L0 28L-28 0Z", a, IVO, 2.4),
          trace(
            g,
            [
              [0, -30],
              [0, 28],
            ],
            "rgba(255,243,223,.6)",
            1.3,
          ),
          trace(
            g,
            [
              [-28, 0],
              [28, 0],
            ],
            "rgba(255,243,223,.6)",
            1.3,
          ),
          at(g, 0, 0, 0, 0.3, () => shape(g, PETAL, IVO)));
      }),
    // ----- the city from far away: towers, temples, a bridge
    city = (g, y, sp, col, win, seed, k = 1) => {
      let L = W * 1.5,
        x = 0;
      for (let i = 0; x < L; i++) {
        let w = u * (8 + r(seed + i) * 9) * k,
          h = u * (12 + r(seed + i + 40) * 26) * k,
          X_ = ((((x - sm * sp * u) % L) + L) % L) - W * 0.22,
          kind = i % 5;
        if (kind === 2) at(g, X_ + w / 2, y, 0, u * 0.26 * k, () => shape(g, BELL, col));
        else if (kind === 4) at(g, X_ + w / 2, y, 0, u * 0.3 * k, () => shape(g, TOWER, col));
        else {
          (box(g, X_, y - h, w - u * 0.6, h + H * 0.3, u * 0.4, col),
            kind === 0 && box(g, X_ + w * 0.42, y - h - u * 7 * k, u * 0.4, u * 7 * k, 0, col));
          if (win)
            for (let a = 0; a < Math.floor((w - u * 2) / (u * 2.3)); a++)
              for (let b = 0; b < Math.min(12, Math.floor(h / (u * 3.2)) - 1); b++)
                r(seed + i * 17 + a * 5 + b * 11) > 0.5 &&
                  box(g, X_ + u * (1.1 + a * 2.3), y - h + u * (2.2 + b * 3.2), u * 1.2, u * 1.6, 0, win[(i + a + b) % win.length]);
        }
        x += w * 1.12;
      }
    },
    wires = (g, y, seed, al = 0.9, sp = 60, far = 90) => {
      // the famous knots of cable over the street
      let d = u * far,
        o = (sm * sp * u) % d;
      for (let p = -1; p < W / d + 2; p++) {
        let x = p * d - o;
        for (let i = 0; i < 9; i++) {
          let sag = u * (5 + r(seed + i) * 9);
          (g.beginPath(), g.moveTo(x, y + i * u * 0.7), g.quadraticCurveTo(x + d / 2, y + i * u * 0.7 + sag * 2, x + d, y + i * u * 0.7));
          ((g.strokeStyle = `rgba(4,2,8,${al})`), (g.lineWidth = u * (0.25 + r(i + seed) * 0.3)), g.stroke());
        }
        // a pole of concrete with the light of the street on its edges, two arms, a transformer and coils of cable
        box(g, x - u * 1.1, y - u * 6, u * 2.2, H * 1.2, 0, "#0d0817");
        box(g, x + u * 0.72, y - u * 6, u * 0.38, H * 1.2, 0, "rgba(255,150,110,.34)");
        box(g, x - u * 1.1, y - u * 6, u * 0.24, H * 1.2, 0, "rgba(130,150,255,.2)");
        for (let [dy, w] of [
          [-0.6, 7.4],
          [4.6, 5.2],
        ]) {
          for (let k of [-0.86, -0.46, 0.46, 0.86])
            box(g, x + u * (w * k - 0.45), y + u * (dy - 1.2), u * 0.9, u * 1.4, u * 0.3, "#3a2c56");
          (box(g, x - u * w, y + u * dy, u * w * 2, u * 1.1, u * 0.3, "#120b20"),
            box(g, x - u * w, y + u * dy, u * w * 2, u * 0.22, 0, "rgba(255,170,130,.28)"));
        }
        (box(g, x + u * 1.3, y + u * 9.4, u * 4.4, u * 7, u * 1.5, "#171026"),
          [0.9, 1.9, 2.9].forEach((k) => box(g, x + u * (1.3 + k), y + u * 10.6, u * 0.34, u * 4.6, u * 0.1, "#2b2044")),
          dot(g, x + u * 3.5, y + u * 17.4, u * 0.42, Math.sin(sm * 7) > 0 ? "#ff5a4a" : "#4a1420"),
          hoop(g, x - u * 2.9, y + u * 10.6, u * 2.5, "#08050d", u * 0.6),
          hoop(g, x - u * 3.3, y + u * 11.2, u * 2.7, "#08050d", u * 0.4));
      }
    },
    bahts = (g, m, seed, al = 1) => {
      for (let i = 0; i < m; i++) {
        let k = (sm * (0.16 + r(seed + i) * 0.16) + r(seed + i + 50)) % 1.2,
          x = W * r(seed + i * 3),
          y = H * (k * 1.15 - 0.15),
          f = Math.cos(sm * 5 + i * 2);
        at(
          g,
          x,
          y,
          0.2,
          [u * 0.055 * Math.max(0.12, Math.abs(f)), u * 0.055],
          () => (
            (g.globalAlpha = al),
            dot(g, 0, 0, 44, "#a8690c"),
            dot(g, -3, -3, 41, GLD),
            hoop(g, -3, -3, 32, "#b97a14", 3),
            txt(g, "฿", -3, 0, 52, { fill: "#8a5408", line: null, font: TH, weight: 800 })
          ),
        );
      }
    },
    // ----- two fighters. Every beat brings the next move
    MOVES = {
      guard: {
        n: [0, -132],
        h: [
          [18, -128],
          [26, -120],
        ],
        e: [
          [8, -100],
          [26, -98],
        ],
        k: [
          [-15, -42],
          [20, -42],
        ],
        f: [
          [-22, 0],
          [24, 0],
        ],
      },
      jab: {
        n: [8, -130],
        h: [
          [70, -132],
          [22, -124],
        ],
        e: [
          [42, -122],
          [22, -100],
        ],
        k: [
          [-18, -42],
          [28, -42],
        ],
        f: [
          [-28, 0],
          [34, 0],
        ],
      },
      elbow: {
        n: [10, -130],
        h: [
          [20, -146],
          [18, -122],
        ],
        e: [
          [50, -140],
          [18, -98],
        ],
        k: [
          [-14, -44],
          [28, -42],
        ],
        f: [
          [-24, 0],
          [32, 0],
        ],
      },
      knee: {
        n: [-8, -130],
        h: [
          [34, -150],
          [28, -142],
        ],
        e: [
          [16, -120],
          [20, -112],
        ],
        k: [
          [-10, -42],
          [36, -98],
        ],
        f: [
          [-12, 0],
          [20, -60],
        ],
      },
      kick: {
        n: [-22, -124],
        h: [
          [-44, -112],
          [4, -132],
        ],
        e: [
          [-40, -92],
          [-6, -104],
        ],
        k: [
          [-10, -42],
          [36, -104],
        ],
        f: [
          [-8, 0],
          [84, -128],
        ],
      },
      block: {
        n: [-4, -132],
        h: [
          [14, -140],
          [22, -132],
        ],
        e: [
          [12, -108],
          [24, -104],
        ],
        k: [
          [-10, -42],
          [26, -88],
        ],
        f: [
          [-14, 0],
          [22, -48],
        ],
      },
    },
    fighter = (g, x, y, s, a, b, k, { flip = !1, shorts = RED, glove = RED, rim = GLD } = {}) =>
      at(g, x, y, 0, [flip ? -s : s, s], () => {
        let A = MOVES[a],
          B = MOVES[b],
          m = (p, q) => [mix(p[0], q[0], k), mix(p[1], q[1], k)],
          n_ = m(A.n, B.n),
          hip = [n_[0] * 0.25, -80],
          h = A.h.map((q, i) => m(q, B.h[i])),
          e = A.e.map((q, i) => m(q, B.e[i])),
          kn = A.k.map((q, i) => m(q, B.k[i])),
          f = A.f.map((q, i) => m(q, B.f[i])),
          L = (p, w, c) => (trace(g, p, rim, w + 3), trace(g, p, c, w)),
          far = "#8f5f42";
        (L([n_, e[1], h[1]], 11, far), dot(g, h[1][0], h[1][1], 11.5, rim), dot(g, h[1][0], h[1][1], 10, glove));
        (L([hip, kn[0], f[0]], 14, far), L([hip, kn[1], f[1]], 14.5, SKIN));
        // the shorts go with the legs, with a golden waistband
        kn.forEach((q) =>
          L(
            [
              [hip[0], -84],
              [mix(hip[0], q[0], 0.56), mix(-84, q[1], 0.56)],
            ],
            21,
            shorts,
          ),
        );
        kn.forEach((q) => {
          let a = Math.atan2(q[1] + 84, q[0] - hip[0]),
            ex = mix(hip[0], q[0], 0.66),
            ey = mix(-84, q[1], 0.66);
          trace(
            g,
            [
              [ex + Math.sin(a) * 11, ey - Math.cos(a) * 11],
              [ex - Math.sin(a) * 11, ey + Math.cos(a) * 11],
            ],
            GLD,
            3.4,
          );
        });
        trace(
          g,
          [
            [hip[0] - 13, -93],
            [hip[0] + 13, -93],
          ],
          GLD,
          6,
        );
        L([[hip[0], -92], n_], 26, "#191320");
        (dot(g, n_[0] + 5, n_[1] - 22, 15.5, rim),
          dot(g, n_[0] + 5, n_[1] - 22, 14, SKIN),
          live(
            g,
            `M${n_[0] - 11} ${n_[1] - 24}C${n_[0] - 10} ${n_[1] - 44} ${n_[0] + 20} ${n_[1] - 42} ${n_[0] + 18} ${n_[1] - 27}C${n_[0] + 6} ${n_[1] - 32} ${n_[0]} ${n_[1] - 30} ${n_[0] - 11} ${n_[1] - 24}Z`,
            "#0b0710",
          ));
        // the headband with its tail
        (trace(
          g,
          [
            [n_[0] - 10, n_[1] - 27],
            [n_[0] + 18, n_[1] - 28],
          ],
          GLD,
          4,
        ),
          trace(
            g,
            [
              [n_[0] - 10, n_[1] - 27],
              [n_[0] - 25 - Math.sin(sm * 9) * 4, n_[1] - 20],
            ],
            GLD,
            3,
          ));
        (L([n_, e[0], h[0]], 12, SKIN),
          trace(
            g,
            [
              [mix(n_[0], e[0][0], 0.6) - 5, mix(n_[1], e[0][1], 0.6)],
              [mix(n_[0], e[0][0], 0.6) + 5, mix(n_[1], e[0][1], 0.6) + 2],
            ],
            GLD,
            4,
          ));
        (dot(g, h[0][0], h[0][1], 12.5, rim), dot(g, h[0][0], h[0][1], 11, glove));
      }),
    crowdLine = (g, y, m, col, seed = 0) => {
      (g.beginPath(), (g.fillStyle = col));
      for (let i = 0; i < m; i++) {
        let x = (W * (i + 0.5)) / m + (r(seed + i) - 0.5) * u * 4,
          h = y - r(seed + i + 9) * u * 4 - (Math.floor(bt + r(i)) % 2 ? beat * u * 1.4 : 0),
          R = u * (2.7 + r(seed + i + 4));
        (g.moveTo(x + R, h), g.arc(x, h, R, 0, TAU), g.rect(x - R * 1.7, h + R * 0.9, R * 3.4, H));
      }
      g.fill();
    },
    flashes = (g, y0, y1, m = 5) => {
      let j = Math.floor(sm * 7);
      for (let i = 0; i < m; i++)
        if (r(j * 3 + i) > 0.55)
          glow(g, W * r(j + i * 7), H * mix(y0, y1, r(j + i * 11)), u * (5 + r(i + j) * 7), "#ffffff", 0.8 * (1 - ((sm * 7) % 1)));
    },
    reflect = (g, y, al, fn) => {
      // what stands on a wet street stands there twice
      (g.save(), (g.globalAlpha = al), g.translate(0, y * 2), g.scale(1, -1), fn(), g.restore());
    },
    formation = [
      [0, 0, 1],
      [-15, -4, 0.86],
      [15, -4, 0.86],
      [-29, -7.5, 0.74],
      [29, -7.5, 0.74],
      [-42, -10, 0.64],
      [42, -10, 0.64],
    ],
    troupe = (g, y, s, rims, m = 5) => {
      for (let i = Math.min(m, formation.length) - 1; i >= 0; i--) {
        let [dx, dy, k] = formation[i],
          o = { rim: rims[i % rims.length] };
        i || Object.assign(o, { top: RED, legs: "#17111d", shades: !0 });
        crew(g, W / 2 + dx * u * (W / H > 1.2 ? 1.15 : 0.7), y + dy * u, u * s * k, bt - Math.abs(dx) * 0.004, o);
      }
    };

  const scenes = {
    // ----- before the beat: one lamp, one figure, one sign that wakes up letter by letter
    greet(g) {
      fillAll(g, "#050308");
      let k = 0.75 + 0.25 * Math.sin(sm * 1.7),
        bow = Math.max(0, 1 - (sm - (mem.bow || -9)) * 0.9);
      glow(g, W / 2, H * 0.9, u * 70, "#3a1420", 0.7 * k);
      let l = g.createLinearGradient(0, 0, 0, H);
      (l.addColorStop(0, "rgba(255,226,170,.34)"), l.addColorStop(1, "rgba(255,226,170,.02)"));
      poly(
        g,
        [
          [W / 2 - u * 3, -u * 4],
          [W / 2 + u * 3, -u * 4],
          [W / 2 + u * 34, H * 0.88],
          [W / 2 - u * 34, H * 0.88],
        ],
        l,
      );
      for (let i = 0; i < 46; i++) {
        let y = (r(i) + sm * 0.012 * (1 + r(i + 5))) % 1,
          x = 0.5 + (r(i + 9) - 0.5) * (0.12 + y * 0.72) + Math.sin(sm * 0.4 + i) * 0.01;
        ((g.globalAlpha = 0.16 + 0.4 * r(i + 3)), dot(g, W * x, H * (1 - y), u * (0.12 + r(i + 7) * 0.26), "#ffe9bf"));
      }
      g.globalAlpha = 1;
      // the pattern on the floor
      at(g, W / 2, H * 0.8, 0, [1, 0.24], () => {
        for (let i = 0; i < 16; i++)
          at(g, 0, 0, (i / 16) * TAU + sm * 0.05, 1, () => at(g, 0, -u * 33, 0, u * 0.13, () => shape(g, FLAME, rgba(GLD, 0.5 * k))));
        (hoop(g, 0, 0, u * 25, rgba(GLD, 0.5), u * 0.4), hoop(g, 0, 0, u * 41, rgba(GLD, 0.35), u * 0.3));
      });
      greeter(g, W / 2, H * 0.8, u * 0.27, eOut(bow), rgba(GLD, 0.9));
      // the sign over the head: as many letters as words were sung
      let word = glyphs("สวัสดีค่ะ"),
        px = u * 15,
        on = Math.min(word.length, Math.max(0, Math.ceil(n * 0.9)));
      word.forEach((s, i) => {
        let x = W / 2 + (i - (word.length - 1) / 2) * px * 0.74,
          a = i < on ? lit(i + 3) : 0.13;
        (i < on && glow(g, x, H * 0.24, px * 0.9, PNK, 0.4 * a),
          txt(g, s, x, H * 0.24, px, {
            fill: i < on ? "#ffd9e8" : "#6b3a50",
            line: i < on ? PNK : null,
            lw: 0.03,
            font: TH,
            weight: 800,
            al: a,
          }));
      });
    },

    // ----- the alley: signs come closer, the street is wet, the troupe is there
    soi(g, s) {
      let hot = s.v || 0,
        vy = H * 0.44;
      sky(g, ["#090312", hot ? "#3a0618" : "#1b0730", "#05030a"]);
      glow(g, W / 2, vy, u * 46, hot ? "#ff3a2c" : "#7a2cff", 0.55 + beat * 0.2);
      let L = 9,
        go = sm * 0.55,
        put = [];
      for (let i = 0; i < 22; i++) {
        let z = ((((i * L) / 22 - go) % L) + L) % L;
        put.push([z + 0.42, i]);
      }
      put.sort((a, b) => b[0] - a[0]);
      for (let [z, i] of put) {
        let side = i % 2 ? 1 : -1,
          k = 1 / z,
          x = W / 2 + side * W * 0.33 * k,
          fog = Math.max(0, 1 - z / 9.6),
          w = W * 0.5 * k;
        // a house front with its shutter and its balcony
        let top = vy - H * 0.62 * k,
          bot = vy + H * 0.4 * k,
          X0 = side > 0 ? x : x - w;
        (box(g, X0, top, w, bot - top, 0, blend("#0a0612", hot ? "#5a0f22" : "#2c1450", fog * 0.42)),
          box(g, X0, vy - H * 0.08 * k, w, H * 0.025 * k, 0, blend("#0a0612", "#4b2a6e", fog * 0.6)));
        for (let q = 0; q < 5; q++)
          box(g, X0 + w * 0.08, vy + H * (0.06 + q * 0.06) * k, w * 0.84, H * 0.008 * k, 0, `rgba(255,255,255,${0.05 * fog})`);
        i % 3 === 0 &&
          box(
            g,
            side > 0 ? x + w * 0.06 : x - w * 0.3,
            vy - H * 0.3 * k,
            w * 0.24,
            H * 0.16 * k,
            0,
            rgba(i % 2 ? GLD : "#ff8a4a", 0.55 * fog),
          );
        // and its sign
        let c = sign(SIGNS[i % SIGNS.length], TUBE[(i * 5) % 6], i % 3 !== 1),
          sh = H * (i % 3 !== 1 ? 0.36 : 0.13) * k,
          sw = (sh * c.width) / c.height,
          sx = x - side * sw * 0.42,
          sy = vy - H * (0.2 + (i % 4) * 0.055) * k,
          al = Math.min(1, fog * 1.7) * Math.min(1, (z - 0.42) * 3.4) * lit(i);
        g.globalAlpha = al;
        g.drawImage(c, sx - sw / 2, sy - sh / 2, sw, sh);
        // the light of it on the street
        g.globalAlpha = al * 0.32;
        g.save();
        (g.translate(0, bot * 2), g.scale(1, -1), g.drawImage(c, sx - sw / 2, sy - sh / 2, sw, sh * 1.25), g.restore());
        g.globalAlpha = 1;
      }
      let l = g.createLinearGradient(0, H * 0.72, 0, H);
      (l.addColorStop(0, "rgba(5,3,10,0)"), l.addColorStop(1, "rgba(5,3,10,.75)"));
      ((g.fillStyle = l), g.fillRect(-W * 0.2, H * 0.72, W * 1.4, H * 0.5));
      wires(g, H * 0.02, 5, 0.95, 5);
      let rims = hot ? [GLD, RED, "#ff8a4a"] : [PNK, CYN, "#b48bff"];
      reflect(g, H * 0.92, 0.2, () => troupe(g, H * 0.92, 0.27, rims));
      troupe(g, H * 0.92, 0.27, rims);
    },

    // ----- the ride: three layers of city, a train on stilts, and the two of them in the tuk-tuk
    tuk(g) {
      sky(g, ["#0a0524", "#2a0f5a", "#8a1f6a", "#ff7a4a"], 0, H * 0.9);
      (glow(g, W * 0.74, H * 0.3, u * 34, "#ffd9a0", 0.55), dot(g, W * 0.74, H * 0.3, u * 9, "#ffe9c4"));
      city(g, H * 0.74, 2.2, "#2a1150", null, 3, 1);
      city(g, H * 0.82, 5, "#160930", ["rgba(255,214,130,.7)", "rgba(120,220,255,.55)"], 60, 0.9);
      // the line over the street
      let d = u * 62,
        o = (sm * 20 * u) % d,
        yy = H * 0.56;
      for (let i = -1; i < W / d + 2; i++)
        (box(g, i * d - o - u * 2.4, yy, u * 4.8, H, 0, "#1a1030"),
          poly(
            g,
            [
              [i * d - o - u * 10, yy],
              [i * d - o + u * 10, yy],
              [i * d - o + u * 3, yy + u * 8],
              [i * d - o - u * 3, yy + u * 8],
            ],
            "#1a1030",
          ));
      (box(g, -W * 0.2, yy - u * 3, W * 1.4, u * 5, 0, "#241643"), box(g, -W * 0.2, yy - u * 3.6, W * 1.4, u * 0.7, 0, "#3b2766"));
      let tx = ((sm * 0.13) % 1.5) * W * 1.7 - W * 0.8;
      for (let c = 0; c < 4; c++) {
        let x = tx + c * u * 38;
        (box(g, x, yy - u * 13.6, u * 37, u * 10.4, u * 1.4, "#d9deee"), box(g, x, yy - u * 6.4, u * 37, u * 1.3, 0, RED));
        for (let q = 0; q < 6; q++)
          box(g, x + u * (2 + q * 5.9), yy - u * 12, u * 4.4, u * 4.6, u * 0.6, q % 5 === 2 ? "#ffe6a8" : "#fff3cf");
      }
      // the street
      box(g, -W * 0.2, H * 0.84, W * 1.4, H * 0.4, 0, "#120a22");
      for (let i = -1; i < 9; i++)
        box(
          g,
          ((((i * u * 34 - sm * 95 * u) % (u * 306)) + u * 306) % (u * 306)) - u * 40,
          H * 0.935,
          u * 18,
          u * 1.1,
          0,
          "rgba(255,226,150,.75)",
        );
      for (let i = 0; i < 9; i++) {
        let x = ((((i * u * 47 - sm * 62 * u) % (u * 423)) + u * 423) % (u * 423)) - u * 60,
          c = sign(SIGNS[(i * 3) % SIGNS.length], TUBE[i % 6], i % 2),
          h = u * (i % 2 ? 30 : 13);
        (box(g, x - u * 0.5, H * 0.84 - h - u * 2, u, h + u * 2, 0, "#0b0616"),
          (g.globalAlpha = lit(i)),
          g.drawImage(c, x, H * 0.82 - h - u * (i % 2 ? 0 : 12), (h * c.width) / c.height, h),
          (g.globalAlpha = 1));
      }
      let bump = Math.abs(Math.sin(bt * Math.PI)) * u * 0.6,
        x = W * (0.47 + 0.035 * Math.sin(sm * 0.6)),
        y = H * 0.8 - bump;
      reflect(g, H * 0.8 + u * 14.5, 0.16, () => tuk(g, x, y, u * 0.29, { wave: 1 }));
      tuk(g, x, y, u * 0.29, { wave: 1 });
      for (let i = 0; i < 10; i++) {
        let k = (sm * (1.3 + r(i)) + r(i + 5)) % 1.4,
          yl = H * (0.62 + r(i + 7) * 0.36);
        trace(
          g,
          [
            [W * (1.2 - k), yl],
            [W * (1.2 - k) + u * (10 + r(i) * 22), yl],
          ],
          "rgba(255,240,220,.35)",
          u * 0.3,
        );
      }
      wires(g, H * 0.03, 11, 0.95, 92, 150);
    },

    // ----- everything that shines: a wall of old screens, stones, a car the color of the night
    luxe(g) {
      big(
        g,
        "luxeBg",
        (o) => (sky(o, ["#0a0618", "#160b38", "#07040f"]), rays(o, W / 2, H * 0.24, 26, u * 4, "rgba(110,90,255,.16)", 1, 0.2)),
      );
      let cw = Math.max(u * 20, W / 9),
        rows = 3,
        cols_ = Math.ceil((W * 1.2) / cw),
        ch = cw * 0.8,
        set = cached(
          "luxeTv",
          (c) => (
            box(c, u * 0.5, u * 0.5, cw - u, ch - u, u * 1.6, "#1a1428"),
            box(c, u * 1.6, u * 1.5, cw * 0.76, ch - u * 3, u * 2.4, "#05030a"),
            [0.3, 0.46].forEach((k) => dot(c, cw * 0.905, ch * k, u * 0.9, GLD)),
            [0.62, 0.68, 0.74, 0.8].forEach((k) => box(c, cw * 0.865, ch * k, cw * 0.085, u * 0.35, 0, "#4b4163"))
          ),
          cw,
          ch,
        ),
        show = ["฿", "★", "ค่ะ", "♥", "LIVE", "๙"];
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols_; i++) {
          let x = -W * 0.1 + i * cw + (j % 2 ? cw * 0.18 : 0),
            y = H * 0.03 + j * ch,
            q = Math.floor(bt / 2 + r(i * 7 + j * 3) * 5),
            c = [IND, RED, GLD, "#1a1230", PNK, "#1a1230"][(q + i * 5 + j) % 6],
            v = r(q * 3 + i + j * 9);
          g.drawImage(set, x, y);
          (g.save(), g.beginPath(), g.roundRect(x + u * 1.6, y + u * 1.5, cw * 0.76, ch - u * 3, u * 2.4), g.clip());
          g.globalAlpha = 0.82;
          fillAll(g, c);
          if (v > 0.5)
            txt(g, show[(q + i) % show.length], x + cw * 0.41, y + ch * 0.52, ch * 0.5, {
              fill: c === GLD ? BLK : IVO,
              line: null,
              font: TH,
              weight: 800,
              max: cw * 0.66,
            });
          else for (let b = 0; b < 6; b++) box(g, x, y + ch * ((b / 6 + sm * 0.4) % 1), cw, ch * 0.05, 0, "rgba(255,255,255,.18)");
          (g.restore(), (g.globalAlpha = 1));
        }
      let l = g.createLinearGradient(0, H * 0.4, 0, H * 0.86);
      (l.addColorStop(0, "rgba(7,4,15,0)"), l.addColorStop(1, "#07040f"));
      ((g.fillStyle = l), g.fillRect(-W * 0.2, H * 0.4, W * 1.4, H * 0.9));
      // the floor, and the car that comes by with every fourth bar
      (box(g, -W * 0.2, H * 0.86, W * 1.4, H * 0.4, 0, "#0b0718"), box(g, -W * 0.2, H * 0.86, W * 1.4, u * 0.3, 0, rgba(GLD, 0.7)));
      let k = (bt % 16) / 16,
        cx = mix(-0.35, 1.45, k < 0.5 ? eOut(k * 2) * 0.5 : 0.5 + eIn(k * 2 - 1) * 0.5) * W,
        car = () =>
          at(g, cx, H * 0.905, 0, u * 0.42, () => {
            let li = g.createLinearGradient(90, 0, 330, 0);
            (li.addColorStop(0, "rgba(220,228,255,.7)"),
              li.addColorStop(1, "rgba(220,228,255,0)"),
              poly(
                g,
                [
                  [96, -22],
                  [330, -54],
                  [330, 30],
                  [96, -8],
                ],
                li,
              ));
            shape(
              g,
              "M-108 0L-112 -22C-112 -30 -96 -34 -72 -36C-46 -58 -10 -64 22 -56C40 -50 54 -40 64 -33C88 -30 106 -22 110 -10L108 0Z",
              IND,
              "#0a0720",
              4,
            );
            shape(g, "M-58 -36C-40 -52 -10 -57 16 -51C30 -47 42 -40 50 -34C20 -32 -24 -32 -58 -36Z", "#0a0720");
            (shape(g, "M-108 -18C-60 -26 60 -26 108 -14", null, "#a79dff", 3),
              shape(g, "M-96 -29C-70 -34 -60 -36 -40 -37", null, "#cfc9ff", 2.4));
            [-70, 70].forEach((q) => {
              (dot(g, q, 0, 21, "#0a0720"), dot(g, q, 0, 14, "#cfd3e6"));
              for (let i = 0; i < 5; i++)
                trace(
                  g,
                  [
                    [q, 0],
                    [q + Math.cos(sm * 16 + i * 1.257) * 13, Math.sin(sm * 16 + i * 1.257) * 13],
                  ],
                  "#4b4f6b",
                  3,
                );
            });
            dot(g, 100, -16, 5, "#fff");
          });
      (reflect(g, H * 0.958, 0.2, car), car());
      bahts(g, 14, 30, 0.95);
      for (let i = 0; i < 26; i++) {
        let p = Math.max(0, Math.sin(sm * 2.6 + i * 1.7)) ** 8;
        p > 0.02 &&
          at(g, W * r(i + 21), H * r(i + 61) * 0.9, 0, u * 0.07 * p, () =>
            shape(g, "M0 -40Q4 -4 40 0Q4 4 0 40Q-4 4 -40 0Q-4 -4 0 -40Z", "#fff"),
          );
      }
    },

    // ----- the ring: hot light, ropes, two who mean it
    ring(g) {
      big(g, "ringBg", (o) => {
        sky(o, ["#12040a", "#3a0a14", "#1a050c"]);
        for (let i = 0; i < 170; i++)
          dot(o, W * (r(i) * 1.24), H * (0.34 + r(i + 200) * 0.3), u * (1.4 + r(i + 5)), blend("#1a0710", "#5a1a26", r(i + 9) * 0.6));
      });
      flashes(g, 0.3, 0.6, 6);
      // lamps
      for (let i = -1; i < 2; i++) {
        let x = W / 2 + i * W * 0.24,
          l = g.createLinearGradient(0, H * 0.08, 0, H * 0.9);
        (l.addColorStop(0, `rgba(255,228,180,${0.4 + beat * 0.12})`), l.addColorStop(1, "rgba(255,228,180,0)"));
        poly(
          g,
          [
            [x - u * 5, H * 0.08],
            [x + u * 5, H * 0.08],
            [x + u * 30, H * 0.9],
            [x - u * 30, H * 0.9],
          ],
          l,
        );
        (box(g, x - u * 8, H * 0.03, u * 16, u * 4, u, "#0b0408"),
          box(g, x - u * 6.6, H * 0.03 + u * 3.2, u * 13.2, u * 1.4, u * 0.6, "#fff1d0"));
      }
      let far = H * 0.68,
        near = H * 0.985,
        post = (x, y0, y1, w, c) => (
          box(g, x - w / 2, y0, w, y1 - y0, w * 0.3, c),
          box(g, x - w * 0.8, y0 - w * 0.4, w * 1.6, w * 1.2, w * 0.3, GLD)
        ),
        rope = (x0, x1, y, w, c, q) => {
          let sag = Math.sin(sm * 8 + q) * u * 0.5 * beat;
          (g.beginPath(), g.moveTo(x0, y), g.quadraticCurveTo((x0 + x1) / 2, y + u * 1.2 + sag, x1, y));
          ((g.strokeStyle = BLK), (g.lineWidth = w * 1.5), g.stroke(), (g.strokeStyle = c), (g.lineWidth = w), g.stroke());
        };
      [0.13, 0.2, 0.27].forEach((k, i) => rope(W * 0.17, W * 0.83, far - H * k, u * 0.7, [IVO, GLD, RED][i], i));
      (post(W * 0.17, far - H * 0.31, far, u * 2, RED), post(W * 0.83, far - H * 0.31, far, u * 2, IND));
      let mat = [
        [W * 0.17, far],
        [W * 0.83, far],
        [W * 1.06, near + u * 6],
        [-W * 0.06, near + u * 6],
      ];
      (poly(g, mat, "#24408a"), g.save(), poly(g, mat, "rgba(0,0,0,0)"), g.clip());
      at(g, W / 2, H * 0.84, 0, [1, 0.33], () => {
        (dot(g, 0, 0, u * 34, "rgba(255,243,223,.14)"), hoop(g, 0, 0, u * 34, rgba(GLD, 0.8), u * 0.7));
        for (let i = 0; i < 12; i++)
          at(g, 0, 0, (i / 12) * TAU, 1, () => at(g, 0, -u * 27, 0, u * 0.12, () => shape(g, FLAME, rgba(GLD, 0.75))));
      });
      g.restore();
      let b = Math.floor(bt),
        A = ["guard", "jab", "guard", "kick", "guard", "elbow", "block", "knee"],
        B = ["guard", "block", "kick", "block", "jab", "guard", "elbow", "guard"],
        k = eOut(seg(bt - b, 0, 0.42)),
        i = (b + 799) % 8,
        j = b % 8,
        gap = u * (17 - (/kick|jab|elbow|knee/.test(A[j] + B[j]) ? 2.5 * k : 0)),
        fy = H * 0.905,
        S_ = u * 0.3;
      ((g.globalAlpha = 0.4),
        at(g, W / 2 - gap, fy, 0, [1, 0.2], () => dot(g, 0, 0, u * 13, "#050208")),
        at(g, W / 2 + gap, fy, 0, [1, 0.2], () => dot(g, 0, 0, u * 13, "#050208")),
        (g.globalAlpha = 1));
      fighter(g, W / 2 + gap, fy, S_, B[i], B[j], k, { flip: !0, shorts: IND, glove: IND, rim: "#b9b0ff" });
      fighter(g, W / 2 - gap, fy, S_, A[i], A[j], k, {});
      if (/kick|jab|elbow|knee/.test(A[j]) && bt - b < 0.55) {
        let q = (bt - b) / 0.55;
        burst(
          g,
          W / 2 + u * 4,
          fy - u * (A[j] === "kick" ? 38 : 41),
          u * 12 * (0.5 + eOut(q) * 0.6),
          9,
          0.4,
          rgba("#ffffff", 1 - q),
          null,
          0,
          b,
          b,
        );
      }
      crowdLine(g, H * 1.04, 17, "#060206", 3);
    },

    // ----- the hall of concrete: light from the side, silk from the roof
    hall(g) {
      big(g, "hallBg", (o) => {
        sky(o, ["#8f97a8", "#5a6274", "#2a2f3c"]);
        let vy = H * 0.42;
        poly(
          o,
          [
            [-W * 0.2, H * 0.74],
            [W * 1.2, H * 0.74],
            [W * 1.3, H * 1.3],
            [-W * 0.3, H * 1.3],
          ],
          "#20242f",
        );
        for (let i = 7; i >= 0; i--) {
          let z = 0.7 + i * 0.55,
            k = 1 / z,
            c = blend("#2b303d", "#a2aaba", i / 8);
          [-1, 1].forEach((s) => {
            let x = W / 2 + s * W * 0.46 * k,
              w = W * 0.075 * k;
            (box(o, x - w / 2, vy - H * 0.9 * k, w, H * 1.52 * k, 0, c),
              box(o, s < 0 ? x + w * 0.3 : x - w / 2, vy - H * 0.9 * k, w * 0.2, H * 1.52 * k, 0, "rgba(255,255,255,.16)"));
          });
          box(o, W / 2 - W * 0.46 * k, vy - H * 0.5 * k, W * 0.92 * k, H * 0.06 * k, 0, c);
        }
        speckle(["#ffffff", "#0a0c12"], 700, 3, Math.max(W, H))(o);
        o.globalAlpha = 1;
      });
      let cloth = [silk("a", "#a30f22", GLD, "#5a0610"), silk("b", "#241a8a", "#d9e0ff", "#6b5cff"), silk("c", "#0d5a49", GLD, "#083a30")];
      [
        [0.13, 1, 1],
        [0.87, 1, 0],
        [0.3, 0.72, 2],
        [0.7, 0.72, 1],
      ]
        .reverse()
        .forEach(([x, k, c], i) => drape(g, cloth[c], W * x - u * 14 * k, -H * 0.08, u * 28 * k, H * 0.96 * k, i * 2, 1.4));
      // shafts of light that walk through the hall
      for (let i = 0; i < 4; i++) {
        let x = W * (((i * 0.31 + sm * 0.03) % 1.25) - 0.12);
        poly(
          g,
          [
            [x, -H * 0.1],
            [x + u * 13, -H * 0.1],
            [x - u * 34, H * 1.1],
            [x - u * 62, H * 1.1],
          ],
          `rgba(255,248,230,${0.1 + 0.05 * beat})`,
        );
      }
      reflect(g, H * 0.925, 0.24, () => troupe(g, H * 0.925, 0.28, [IVO, "#cfd6e6"], 7));
      troupe(g, H * 0.925, 0.28, [IVO, "#cfd6e6"], 7);
    },

    // ----- the river at sunset: temples, a long boat, and the kites that fight each other
    kites(g) {
      sky(g, ["#231a6b", "#8a2a7a", "#ff5a4a", "#ffc46a"], 0, H * 0.74);
      let sx = W * 0.5;
      (glow(g, sx, H * 0.6, u * 60, "#ffe2a0", 0.75), dot(g, sx, H * 0.58, u * (15 + beat * 0.6), "#fff1c8"));
      city(g, H * 0.72, 0.8, "#6b1f5a", null, 9, 0.8);
      at(
        g,
        W * 0.5,
        H * 0.74,
        0,
        u * 0.42,
        () => (
          shape(g, TOWER, "#2a0d3a"),
          [-58, 58].forEach((x) => at(g, x, 0, 0, 0.56, () => shape(g, TOWER, "#2a0d3a"))),
          [-100, 100].forEach((x) => at(g, x, 0, 0, 0.6, () => shape(g, BELL, "#2a0d3a")))
        ),
      );
      let l = g.createLinearGradient(0, H * 0.74, 0, H);
      (l.addColorStop(0, "#c2446a"), l.addColorStop(0.5, "#5a1f6a"), l.addColorStop(1, "#1a0d3a"));
      ((g.fillStyle = l), g.fillRect(-W * 0.2, H * 0.74, W * 1.4, H * 0.5));
      for (let i = 0; i < 44; i++) {
        let y = H * (0.75 + 0.25 * r(i)),
          w = u * (3 + 16 * r(i + 4)) * (0.4 + (y / H - 0.74) * 3);
        box(
          g,
          sx + (r(i + 8) - 0.5) * u * 70 * (0.3 + (y / H - 0.74) * 4) + Math.sin(sm * 1.4 + i) * u * 2 - w / 2,
          y,
          w,
          u * 0.45,
          u * 0.2,
          `rgba(255,226,160,${0.2 + 0.5 * Math.abs(Math.sin(sm * 2 + i))})`,
        );
      }
      let bx = (((sm * 0.05) % 1.5) - 0.25) * W;
      at(g, bx, H * 0.87 + Math.sin(sm * 2) * u * 0.5, 0, u * 0.24, () => {
        shape(g, "M-130 -16C-90 6 60 10 122 -34C112 0 90 14 40 16H-100C-118 12 -128 0 -130 -16Z", "#14081f");
        (shape(g, "M-60 -32H44L38 -26H-54Z", RED),
          [-50, -10, 34].forEach((x) =>
            trace(
              g,
              [
                [x, -30],
                [x, 4],
              ],
              "#14081f",
              3,
            ),
          ),
          dot(g, 62, -20, 6, "#14081f"),
          box(g, 56, -14, 12, 16, 4, "#14081f"),
          dot(g, 118, -32, 5, GLD));
      });
      // the big one and four small ones around it
      let kx = W * (0.5 + 0.2 * Math.sin(sm * 0.7)),
        ky = H * (0.27 + 0.08 * Math.sin(sm * 1.1)),
        line = (x, y, x1) => (
          g.beginPath(),
          g.moveTo(x, y),
          g.quadraticCurveTo(mix(x, x1, 0.4), H * 0.62, x1, H * 1.02),
          (g.strokeStyle = "rgba(255,243,223,.5)"),
          (g.lineWidth = u * 0.18),
          g.stroke()
        );
      line(kx, ky, W * 0.36);
      for (let i = 0; i < 4; i++) {
        let a = sm * (0.55 + i * 0.07) + i * 1.571,
          x = kx + Math.cos(a) * W * (0.2 + 0.05 * i),
          y = ky + Math.sin(a * 1.3) * H * 0.17 + u * 3;
        (line(x, y, W * (0.6 + i * 0.12)), tailed(g, x, y, u * 0.15, Math.cos(a) * 0.5, [PNK, IND, GRN, GLD][i], i));
      }
      star(
        g,
        kx,
        ky,
        u * (0.25 + beat * 0.012),
        Math.sin(sm * 1.6) * 0.22 + (Math.floor(bt / 8) % 2 ? eOut(seg(bt % 8, 0, 1.2)) * TAU : 0),
        RED,
        GLD,
      );
    },

    // ----- the old station: the big window, the clock that shows the song, and a board that has only one destination
    station(g) {
      big(g, "stationBg", (o) => (sky(o, ["#1a1226", "#3a2438", "#1a0f1c"]), box(o, -W * 0.2, H * 0.8, W * 1.6, H * 0.5, 0, "#1b1018")));
      let cx = W / 2,
        cy = H * 0.72,
        R = Math.min(W * 0.46, H * 0.68);
      let l = g.createRadialGradient(cx, cy, 0, cx, cy, R);
      (l.addColorStop(0, "#fff1cf"), l.addColorStop(0.55, "#ffbf6a"), l.addColorStop(1, "#d8553a"));
      (g.beginPath(), g.arc(cx, cy, R, Math.PI, 0), g.closePath(), (g.fillStyle = l), g.fill());
      for (let i = 1; i < 14; i++)
        trace(
          g,
          [
            [cx + Math.cos(Math.PI * (1 + i / 14)) * R * 0.3, cy + Math.sin(Math.PI * (1 + i / 14)) * R * 0.3],
            [cx + Math.cos(Math.PI * (1 + i / 14)) * R, cy + Math.sin(Math.PI * (1 + i / 14)) * R],
          ],
          "#24141f",
          u * 0.8,
        );
      [0.3, 0.55, 0.8, 1].forEach(
        (k, i) => (
          g.beginPath(),
          g.arc(cx, cy, R * k, Math.PI, 0),
          (g.strokeStyle = "#24141f"),
          (g.lineWidth = u * (i === 3 ? 3.4 : 0.9)),
          g.stroke()
        ),
      );
      box(g, cx - R * 1.05, cy - u, R * 2.1, u * 2.4, 0, "#24141f");
      // light falls on the floor
      for (let i = 0; i < 7; i++)
        poly(
          g,
          [
            [cx + (i - 3.5) * u * 9, cy + u],
            [cx + (i - 3) * u * 9, cy + u],
            [cx + (i - 3) * u * 26, H * 1.1],
            [cx + (i - 3.7) * u * 26, H * 1.1],
          ],
          `rgba(255,190,110,${0.1 + 0.05 * beat})`,
        );
      // the clock
      let q = u * 9.5,
        yc = cy - R * 0.3 * 0;
      (dot(g, cx, yc - u * 4, q * 1.14, "#24141f"), dot(g, cx, yc - u * 4, q, IVO));
      for (let i = 0; i < 12; i++)
        trace(
          g,
          [
            [cx + Math.sin((i / 12) * TAU) * q * 0.82, yc - u * 4 - Math.cos((i / 12) * TAU) * q * 0.82],
            [cx + Math.sin((i / 12) * TAU) * q * 0.93, yc - u * 4 - Math.cos((i / 12) * TAU) * q * 0.93],
          ],
          "#24141f",
          u * 0.5,
        );
      [
        [(re / 60) * TAU, 0.78, 0.5, RED],
        [(re / Math.max(60, S.dur || M.len)) * TAU, 0.55, 1, "#24141f"],
      ].forEach(([a, len, w, c]) =>
        trace(
          g,
          [
            [cx, yc - u * 4],
            [cx + Math.sin(a) * q * len, yc - u * 4 - Math.cos(a) * q * len],
          ],
          c,
          u * w,
        ),
      );
      dot(g, cx, yc - u * 4, u * 0.9, "#24141f");
      // the board
      let cells = ["SA", "WA", "DI", "KA"],
        cw = Math.min(u * 21, W * 0.2),
        ch = cw * 0.62,
        x0 = cx - cw * 2,
        y0 = H * 0.13;
      box(g, x0 - u * 2, y0 - u * 1.6, cw * 4 + u * 4, ch + u * 3.2, u * 1.4, "#0d090f");
      cells.forEach((s, i) => {
        let turn = (Math.floor(bt) + 4 - i) % 8,
          k = turn === 0 ? eOut(seg(bt % 1, 0, 0.6)) : 1,
          th = ["ส", "วั", "ดี", "ค่ะ"][i],
          show = Math.floor((Math.floor(bt) + 4 - i) / 8) % 2 ? th : s,
          old = show === s ? th : s,
          x = x0 + i * cw + u * 0.5,
          w = cw - u,
          face = (t_, a, b_) => {
            (g.save(), g.beginPath(), g.rect(x, y0 + ch * a, w, ch * (b_ - a)), g.clip());
            (box(g, x, y0, w, ch, u, "#241d29"),
              txt(g, t_, x + w / 2, y0 + ch * 0.54, ch * 0.78, {
                fill: i === 3 ? GLD : IVO,
                line: null,
                font: TH,
                weight: 800,
                max: w * 0.9,
              }),
              g.restore());
          };
        (face(show, 0, 0.5), face(k < 1 ? old : show, 0.5, 1));
        if (k < 1) {
          g.save();
          (g.translate(0, y0 + ch / 2), g.scale(1, Math.max(0.02, Math.abs(1 - k * 2))), g.translate(0, -(y0 + ch / 2)));
          (k < 0.5 ? face(old, 0, 0.5) : face(show, 0.5, 1), g.restore());
        }
        box(g, x, y0 + ch / 2 - u * 0.15, w, u * 0.3, 0, "#0d090f");
      });
      reflect(g, H * 0.94, 0.2, () => troupe(g, H * 0.94, 0.27, [GLD, "#ff9a5a"], 5));
      troupe(g, H * 0.94, 0.27, [GLD, "#ff9a5a"], 5);
    },

    // ----- the end: everything from tonight at once
    fin(g) {
      sky(g, ["#0a0420", "#3a0a4a", "#c2185a", "#ff8a4a"], 0, H * 0.86);
      for (let i = 0; i < 6; i++) {
        let k = (sm * 0.55 + i / 6) % 1,
          q = i + Math.floor(sm * 0.55 + i / 6) * 6,
          x = W * (0.08 + r(q) * 0.84),
          y = H * (0.08 + r(q + 3) * 0.3),
          c = [GLD, "#fff", PNK, CYN, GRN][q % 5];
        g.globalAlpha = 1 - k;
        for (let j = 0; j < 20; j++) {
          let a = (j / 20) * TAU,
            Rr = u * 25 * eOut(k);
          trace(
            g,
            [
              [x + Math.cos(a) * Rr * 0.72, y + Math.sin(a) * Rr * 0.72 + k * k * u * 7],
              [x + Math.cos(a) * Rr, y + Math.sin(a) * Rr + k * k * u * 9],
            ],
            c,
            u * 0.55,
          );
        }
        g.globalAlpha = 1;
      }
      // the greeting, as large as a house
      let word = glyphs("สวัสดีค่ะ"),
        px = Math.min(u * 30, W / 7.6);
      word.forEach((s, i) => {
        let x = W / 2 + (i - (word.length - 1) / 2) * px * 0.75,
          hot = Math.floor(bt * 2) % word.length === i;
        (glow(g, x, H * 0.34, px * 0.8, hot ? "#ffffff" : PNK, hot ? 0.5 : 0.22 + beat * 0.12),
          txt(g, s, x, H * 0.34, px, { fill: hot ? "#fff" : "rgba(255,120,170,.55)", line: PNK, lw: 0.028, font: TH, weight: 800 }));
      });
      city(g, H * 0.82, 1.6, "#1d0a33", ["rgba(255,214,130,.8)", "rgba(255,120,180,.6)"], 21, 0.9);
      at(g, W * 0.5, H * 0.84, 0, u * 0.4, () => {
        [
          [0, 1, TOWER],
          [-70, 0.6, TOWER],
          [70, 0.6, TOWER],
          [-118, 0.62, BELL],
          [118, 0.62, BELL],
        ].forEach(([x, k, d]) =>
          at(
            g,
            x,
            0,
            0,
            k,
            () => (
              shape(g, d, "#14062a"),
              (g.setLineDash([1, 5]), shape(g, d, null, Math.floor(bt) % 2 ? GLD : "#fff", 2.4), g.setLineDash([]))
            ),
          ),
        );
      });
      box(g, -W * 0.2, H * 0.84, W * 1.4, H * 0.4, 0, "#0d0618");
      star(g, W * (0.16 + 0.03 * Math.sin(sm)), H * (0.2 + 0.04 * Math.sin(sm * 1.3)), u * 0.14, Math.sin(sm * 1.4) * 0.3, RED, GLD);
      star(g, W * (0.84 + 0.03 * Math.cos(sm)), H * (0.24 + 0.04 * Math.sin(sm * 1.1)), u * 0.12, Math.cos(sm * 1.2) * 0.3, IND, GLD);
      [IND, PNK, "#0f9a72"].forEach((c, i) => {
        let x = ((((i / 3 + sm * 0.06) % 1.3) + 1.3) % 1.3) * W * 1.1 - W * 0.2;
        tuk(g, x, H * 0.885, u * 0.16, { col: c, seed: i * 2, wave: 1 });
      });
      troupe(g, H * 0.975, 0.26, [GLD, PNK, CYN], 7);
      bahts(g, 8, 90, 0.9);
    },
  };

  // what the refrain says, in the spellings that lyric sites use. Around these lines the evening is planned
  const HELLO = /sa\W?wa\W?d(?:i|ee)\W?(?:ka|kha)|sawas?d(?:i|ee)|\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35/i,
    PART = {
      greet: { id: "greet", a: GLD, b: RED, veil: 0, wipe: "fade", per: 32 },
      soi: { id: "soi", a: PNK, b: CYN, veil: 0.2, drop: 1, bounce: 0.03, logo: !0, per: 8 },
      tuk: { id: "tuk", a: IND, b: GLD, veil: 0.12, wipe: "slash", who: "HOP IN", tag: "THE NIGHT IS YOUNG", icon: "wheel" },
      luxe: { id: "luxe", a: "#6f63ff", b: GLD, veil: 0.24, wipe: "blinds", who: "BIG SPENDER", tag: "PAID IN BAHT", icon: "gem" },
      ring: {
        id: "ring",
        a: RED,
        b: GLD,
        veil: 0.14,
        wipe: "doors",
        drop: 1,
        bounce: 0.034,
        who: "ROUND ONE",
        tag: "GLOVES ON",
        icon: "glove",
        per: 8,
      },
      hall: { id: "hall", a: "#d9e0ee", b: RED, veil: 0.2, wipe: "blinds", who: "SILK AND CONCRETE", tag: "PLEASE DO TOUCH", icon: "mask" },
      kites: {
        id: "kites",
        a: "#ff7a4a",
        b: "#ffd98a",
        veil: 0.1,
        wipe: "rise",
        who: "UP THERE",
        tag: "THE BIG ONE IS MINE",
        icon: "star",
      },
      soi2: { id: "soi2", scene: "soi", v: 1, a: "#ff5a3c", b: GLD, veil: 0.2, wipe: "ink", drop: 1, bounce: 0.034, per: 8 },
      station: { id: "station", a: GLD, b: "#ff9a5a", veil: 0.14, wipe: "iris", who: "ALL ABOARD", tag: "PLATFORM ONE", icon: "clock" },
      fin: { id: "fin", a: PNK, b: GLD, veil: 0.12, wipe: "iris", drop: 1, bounce: 0.04, logo: !0, per: 8 },
    },
    plan = (rows, len) => {
      // refrains: lines with the greeting, close to each other
      let H_ = [];
      rows.forEach((l) => {
        if (!HELLO.test(l.text || l.words.map((w) => w.s).join(" "))) return;
        let e = H_[H_.length - 1];
        e && l.t - e.b < 13 ? (e.b = l.t) : H_.push({ a: l.t, b: l.t });
      });
      if (H_.length < 2) return null;
      let out = [["greet", 0]],
        hooks = ["soi", "ring", "soi2"],
        verses = ["tuk", "luxe", "hall", "kites", "station"],
        near = (t0) => rows.reduce((p, l) => (Math.abs(l.t - t0) < Math.abs(p - t0) ? l.t : p), 1e9),
        last = H_[H_.length - 1],
        put = (k, t0) => t0 > out[out.length - 1][1] + 3.5 && !!out.push([k, t0]),
        // a stretch without the greeting: one place for every seventeen seconds
        fill = (a, b) => {
          let m = Math.min(verses.length, Math.max(1, Math.round((b - a) / 17)));
          for (let i = 0; i < m; i++)
            put(verses[0], near(i ? a + ((b - a) * i) / m : Math.max(a, out[out.length - 1][1] + 7))) && verses.shift();
        };
      H_.forEach((h, i) => {
        let next = H_[i + 1],
          after = rows.find((l) => l.t > h.b + 0.5 && !HELLO.test(l.text || "")),
          end = Math.min(h.b + 7, next ? next.a : len);
        // the first one may be the greeting before the beat
        if (h.a < 12 && !i) h.b - h.a > 9 ? put("soi", near((h.a + h.b) / 2)) : after && after.t > h.a + 3 && put("soi", after.t);
        else h === last ? put("fin", h.a) : put(hooks.find((k) => !out.some((o) => o[0] === k)) || "soi2", h.a);
        if (next && next.a - end > 9 && verses.length) fill(Math.max(end, after ? after.t : end), next.a);
      });
      return out.map(([k, at_]) => Object.assign({}, PART[k], { at: at_ }));
    };
  return {
    font: 'Kanit, "Avenir Next Condensed", "Noto Sans Thai", sans-serif',
    dark: BLK,
    fps: 30,
    st: { line: BLK, w: 3, shadow: [RED, 4, 5] },
    card: "band",
    wipe: "slash",
    fade: "#fff1d0",
    per: 16,
    plan,
    // when the words have no times, or the refrain cannot be found
    secs: [
      ["greet", 0],
      ["soi", 7],
      ["tuk", 27],
      ["luxe", 44],
      ["ring", 62],
      ["hall", 82],
      ["kites", 100],
      ["soi2", 117],
      ["station", 137],
      ["fin", 158],
    ].map(([k, at_]) => Object.assign({}, PART[k], { at: at_ })),
    words: [
      ["sawadika sawadeeka sawadee sawadi sawasdee sawatdee sawadeekha sawadikha สวัสดี สวัสดีค่ะ", "hello"],
      ["ka kha krub krap ค่ะ", "echo"],
      ["tuk tuktuk roll rolls rolling rollin road roads block blocks ตุ๊กตุ๊ก", "tuk"],
      ["baht bahts bath cash money bands bread bag bags rich count counting table บาท", "baht"],
      ["keng geng mak kengmak gengmak เก่ง มาก เก่งมาก", "praise"],
      ["bangkok thai thailand siam bkk กรุงเทพ ไทย", "flag"],
      ["diva queen boss icon", "crown", "sit"],
      ["watch watches time clock wrist", "clock", "pop", { size: 28 }],
      ["tv screen channel show", "tv", "pop", { size: 32 }],
      ["indigo blue", "indigo"],
      ["car cars whip drive driving ride riding", "coupe", "cross", { size: 30 }],
      ["hit hits punch kick kicked fight fighter knockout round ring", "punch"],
      ["fly flying sky wind high", "kite"],
      ["diamond diamonds ice icy shine shining bling", "shine"],
      ["spicy hot heat fire", "chili"],
      ["leather red", "red"],
      ["hello hi hey bye", "hello"],
      ["home town city street streets", "house", "row", { size: 18 }],
      ["world global planet", "planet", "big", { size: 70, al: 0.7 }],
      ["dance dancing move moving", "ball", "hang", { size: 28 }],
      ["play press", "press"],
      ["tiger", "cat", "big", { size: 74, al: 0.7 }],
      ["phone call calling", "ring"],
      ["star stars", "star", "burst"],
    ],
    fx: {
      // the greeting: rings of gold flames, and the word in its own letters
      hello(el, b) {
        ((mem.bow = sm), hit(0.09));
        if (!ready("hello", 1.1)) return;
        let f = free(u * 30);
        add(
          1.7,
          (g, k, q, it) => {
            let a = 1 - seg(k, 0.6, 1);
            g.globalAlpha = a;
            for (let j = 0; j < 2; j++)
              for (let i = 0; i < 14 + j * 6; i++) {
                let R = u * (18 + j * 15) * eOut(seg(q, j * 0.08, 0.5 + j * 0.1));
                at(g, b.x, b.y, (i / (14 + j * 6)) * TAU + (j ? -1 : 1) * q * 0.7, 1, () =>
                  at(g, 0, -R, 0, [u * 0.075, u * 0.1], () => shape(g, FLAME, [GLD, RED][j])),
                );
              }
          },
          0,
        );
        add(1.6, (g, k, q, it) => {
          let p = eBack(seg(q, 0, 0.26));
          txt(g, "สวัสดีค่ะ", W / 2, f.y, u * 17 * p, {
            fill: IVO,
            line: RED,
            lw: 0.07,
            font: TH,
            weight: 800,
            rot: (r(it.s) - 0.5) * 0.12,
            al: 1 - seg(k, 0.75, 1),
          });
        });
      },
      echo(el, b) {
        hit(0.05);
        if (!ready("echo", 0.35)) return;
        add(0.9, (g, k, q, it) =>
          txt(g, "ค่ะ", b.x + (r(it.s) - 0.5) * b.w * 1.3, b.y - b.h * 0.7 - eOut(k) * u * 12, u * 9, {
            fill: [PNK, GLD, CYN][it.s % 3],
            line: BLK,
            lw: 0.1,
            font: TH,
            weight: 800,
            al: 1 - seg(k, 0.5, 1),
            rot: (r(it.s + 4) - 0.5) * 0.5,
          }),
        );
      },
      tuk(el, b) {
        hit(0.06);
        if (!ready("tuk", 2)) return;
        let y = Math.min(H * 0.92, free(u * 26).y + u * 8),
          c = [IND, PNK, "#0f9a72"][n % 3];
        add(2.3, (g, k) => tuk(g, mix(-0.25, 1.25, k) * W, y, u * 0.2, { col: c, wave: 1 }));
      },
      baht(el, b) {
        hit(0.07);
        if (!ready("baht", 0.5)) return;
        add(1.5, (g, k, q, it) => {
          for (let i = 0; i < 12; i++) {
            let a = -Math.PI / 2 + (r(it.s + i) - 0.5) * 2.4,
              v = u * (52 + 46 * r(it.s + i + 20)),
              x = b.x + Math.cos(a) * v * q,
              y = b.y + Math.sin(a) * v * q + u * 95 * q * q;
            at(
              g,
              x,
              y,
              0,
              [u * 0.075 * Math.max(0.1, Math.abs(Math.cos(q * 9 + i))), u * 0.075],
              () => (
                dot(g, 0, 0, 44, "#a8690c"),
                dot(g, -3, -3, 41, GLD),
                txt(g, "฿", -3, 0, 54, { fill: "#8a5408", line: null, font: TH, weight: 800 })
              ),
            );
          }
        });
      },
      praise(el, b) {
        hit(0.1);
        if (!ready("praise", 1.4)) return;
        add(1.6, (g, k, q) =>
          at(g, W * 0.77, free(u * 26).y, -0.16, u * 0.3 * (2 - eIn(seg(q, 0, 0.12))), () => {
            g.globalAlpha = 1 - seg(k, 0.8, 1);
            (box(g, -84, -30, 168, 60, 10, RED),
              box(g, -78, -24, 156, 48, 6, IVO),
              txt(g, "เก่งมาก", 0, 2, 38, { fill: RED, line: null, font: TH, weight: 800 }));
          }),
        );
      },
      flag(el, b) {
        hit(0.06);
        if (!ready("flag", 2)) return;
        // five bands run across behind the words
        add(
          1.5,
          (g, k, q) => {
            let y = H * 0.18;
            [
              [RED, 1],
              [IVO, 1],
              ["#23307a", 2],
              [IVO, 1],
              [RED, 1],
            ].forEach(([c, m], i) => {
              let h = H * 0.106 * m,
                a = eOut(seg(q, i * 0.05, 0.34 + i * 0.05)),
                z = eIn(seg(q, 1.05 + i * 0.05, 1.35 + i * 0.03));
              ((g.globalAlpha = 0.82), box(g, -W * 0.1 + z * W * 1.3, y, W * 1.2 * a, h + 1, 0, c), (y += h));
            });
            g.globalAlpha = 1;
          },
          0,
        );
      },
      indigo(el, b) {
        hit(0.08);
        if (!ready("indigo", 1.5)) return;
        add(1.2, (g, k) => ((g.globalAlpha = 0.75 * (1 - k)), dot(g, b.x, b.y, Math.hypot(W, H) * eOut(seg(k, 0, 0.6)), IND)), 0);
      },
      punch(el, b) {
        hit(0.14);
        if (!ready("punch", 0.7)) return;
        let s = n % 2 ? 1 : -1;
        add(0.8, (g, k, q, it) => {
          let p = q < 0.12 ? eIn(q / 0.12) : 1 - eOut(seg(q, 0.24, 0.75));
          prop(g, "glove", b.x + s * (b.w * 0.5 + u * 8 + (1 - p) * W * 0.6), b.y, u * 30, s * 0.2, { flip: s < 0 });
          q > 0.1 &&
            burst(g, b.x + s * b.w * 0.42, b.y, u * 15 * (1 - k * 0.5), 10, 0.42, rgba("#ffffff", 1 - k), rgba(RED, 1 - k), u, it.s, 0);
        });
      },
      kite(el, b) {
        hit(0.05);
        if (!ready("kite", 1.6)) return;
        let s = n % 2 ? 1 : -1,
          c = [RED, IND, PNK][n % 3];
        add(2.4, (g, k, q) =>
          star(g, W * (0.5 + s * mix(-0.65, 0.65, k)), H * (0.72 - Math.sin(k * 3.14) * 0.5), u * 0.22, Math.sin(q * 4) * 0.4, c, GLD),
        );
      },
      chili(el, b) {
        hit(0.06);
        if (!ready("chili", 0.8)) return;
        add(1.7, (g, k, q, it) => {
          for (let i = 0; i < 9; i++)
            at(
              g,
              b.x + (r(it.s + i) - 0.5) * b.w * 1.6,
              b.y - eOut(seg(q, i * 0.02, 0.6)) * u * (14 + r(it.s + i + 9) * 24) + u * 60 * Math.max(0, q - 0.5) ** 2,
              r(it.s + i + 3) * TAU + q * 4,
              u * 0.13,
              () => {
                (shape(g, "M-6 -34C10 -36 22 -14 12 10C6 26 -8 38 -20 40C-10 24 -12 -8 -6 -34Z", "#f0202c", BLK, 3),
                  shape(g, "M-8 -34C-4 -44 6 -46 12 -50", null, "#2f9a4a", 7));
              },
            );
        });
      },
      press(el, b) {
        hit(0.08);
        if (!ready("press", 1.5)) return;
        add(1.4, (g, k, q) => {
          let R = u * 16 * eBack(seg(q, 0, 0.25)),
            y = free(u * 32).y;
          ((g.globalAlpha = 1 - seg(k, 0.7, 1)),
            dot(g, W / 2, y, R * 1.08, BLK),
            dot(g, W / 2, y, R, RED),
            poly(
              g,
              [
                [W / 2 - R * 0.32, y - R * 0.46],
                [W / 2 + R * 0.52, y],
                [W / 2 - R * 0.32, y + R * 0.46],
              ],
              IVO,
            ));
        });
      },
    },
    scene: scenes,
    front: {
      // the ropes nearest to you
      ring(g) {
        [0.86, 0.93].forEach((k, i) => {
          let s = Math.sin(sm * 9 + i) * u * 0.6 * beat;
          (g.beginPath(), g.moveTo(-u * 4, H * k), g.quadraticCurveTo(W / 2, H * k + u * 2.4 + s, W + u * 4, H * k));
          ((g.strokeStyle = BLK),
            (g.lineWidth = u * 2.6),
            g.stroke(),
            (g.strokeStyle = [GLD, RED][i]),
            (g.lineWidth = u * 1.7),
            g.stroke());
        });
      },
    },
    stat: () => [String(mem.hi || 0), "greetings"],
    onWord(w) {
      HELLO.test(w) && (mem.hi = (mem.hi || 0) + 1);
    },
    logo(g, q, d, out) {
      // four syllables on four beats, then the whole name in stones
      let cut_ = 0.27,
        i = Math.min(3, Math.floor(q / cut_)),
        all = q > cut_ * 4;
      g.globalAlpha = 1 - out;
      if (!all) {
        let bg = [RED, BLK, IND, GLD][i],
          ink = [IVO, RED, GLD, BLK][i];
        (fillAll(g, bg), rays(g, W / 2, H / 2, 40, u * 26, rgba(i === 1 ? "#ffffff" : "#000000", 0.18), 1 - out, 0, i));
        txt(
          g,
          ["Sa", "Wa", "Di", "Ka"][i],
          W / 2,
          H * 0.52,
          Math.min(u * 74, W * 0.52) * (1.16 - 0.16 * eOut(seg(q - i * cut_, 0, 0.16))),
          { fill: ink, line: null, font: LUX, al: 1 - out },
        );
        txt(g, ["ส", "วัส", "ดี", "ค่ะ"][i], W * 0.86, H * 0.84, u * 17, { fill: ink, line: null, font: TH, weight: 800, al: 1 - out });
        return;
      }
      fillAll(g, "#8f0c1e");
      let c = silk("a", "#a30f22", GLD, "#5a0610");
      g.globalAlpha = 0.5 * (1 - out);
      for (let x = -W * 0.1; x < W * 1.1; x += c.width - 1)
        g.drawImage(c, x, -H * 0.1 + ((x / c.width) % 2 ? 0 : -u * 6), c.width, H * 1.24);
      g.globalAlpha = 1 - out;
      let e = g.createRadialGradient(W / 2, H / 2, u * 10, W / 2, H / 2, W * 0.62);
      (e.addColorStop(0, "rgba(20,2,6,.15)"),
        e.addColorStop(1, "rgba(10,1,4,.92)"),
        (g.fillStyle = e),
        g.fillRect(-W * 0.1, -H * 0.1, W * 1.2, H * 1.2));
      let px = Math.min(u * 38, W * 0.15),
        z = 1 + 0.05 * (q - cut_ * 4);
      (txt(g, "SaWaDiKa", W / 2 + u * 0.8, H * 0.49 + u * 1.2, px * z, {
        fill: "#2a0208",
        line: "#2a0208",
        lw: 0.03,
        font: LUX,
        al: 1 - out,
      }),
        txt(g, "SaWaDiKa", W / 2, H * 0.49, px * z, { fill: IVO, line: GLD, lw: 0.022, font: LUX, al: 1 - out }));
      // stones that catch the light one after the other
      for (let j = 0; j < 34; j++) {
        let p = Math.max(0, Math.sin(sm * 7 + j * 2.3)) ** 6;
        p > 0.03 &&
          at(g, W / 2 + (r(j) - 0.5) * px * 4.7, H * 0.49 + (r(j + 40) - 0.5) * px * 0.72, 0, u * 0.09 * p, () =>
            shape(g, "M0 -40Q4 -4 40 0Q4 4 0 40Q-4 4 -40 0Q-4 -4 0 -40Z", "#fff"),
          );
      }
      txt(g, "สวัสดีค่ะ", W / 2, H * 0.72, u * 10, { fill: GLD, line: null, font: TH, weight: 800, al: 1 - out });
    },
  };
};
