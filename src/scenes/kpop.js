// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// What words set off in K-pop songs
// ---------- K-pop scenes: words in English and Korean set them off ----------
var KF = "'Black Han Sans','Do Hyeon','Apple SD Gothic Neo','Malgun Gothic','Noto Sans CJK KR','Noto Sans KR',sans-serif";
var ktext = (g, s, x, y, size, fill, o = {}) => {
  g.font = `${o.w || 900} ${size}px ${o.f || KF}`;
  g.textAlign = o.a || "center";
  g.textBaseline = "middle";
  if (o.line) ((g.strokeStyle = o.line), (g.lineWidth = o.lw || size * 0.14), (g.lineJoin = "round"), g.strokeText(s, x, y));
  g.fillStyle = fill;
  g.fillText(s, x, y);
};
// a round lamp on a handle, the kind fans wave at any concert
var lampPost = (g, col, glowK = 1) => {
  box(g, -2.6, 2, 5.2, 26, 2.6, gradient(g, -3, 0, 3, 0, "#c9cede", "#ffffff", "#8f96aa"));
  glow(g, () => soft(g, 0, -8, 26, csv(col), 0.55 * glowK));
  dot(g, 0, -8, 11, col);
  dot(g, 0, -8, 7.4, "rgba(255,255,255,.72)");
  dot(g, -4, -12.4, 2.4, "#fff");
};
var HEART_TALL = "M0 9C-14 -2 -10 -12 -4.6 -12C-1.6 -12 0 -9.6 0 -8C0 -9.6 1.6 -12 4.6 -12C10 -12 14 -2 0 9Z";
var starShape = (g, x, y, r, col) => (
  g.beginPath(),
  many(10, (i) => {
    let a = -Math.PI / 2 + (i / 10) * TAU,
      q = i % 2 ? r * 0.45 : r;
    i ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }),
  g.closePath(),
  (g.fillStyle = col),
  g.fill()
);
var crowdOf = () => {
  let m = (window.__lyr || {}).meta || {};
  return [
    String(m.artist || "")
      .split(/,|&| feat| ft|\(/)[0]
      .trim()
      .slice(0, 22),
    String(m.track || "")
      .replace(/\s*[([].*$/, "")
      .trim()
      .slice(0, 26),
  ];
};
Object.assign(Stage, {
  kstick: {
    w: "lightstick lightsticks concert concerts encore 응원봉 콘서트 앵콜 앙코르 함성 떼창",
    d: 4.2,
    front: 1,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = eOut(seg(t, 0, 0.7)) * (1 - eIn(seg(t, 3.5, 4.2)));
      many(3, (row) => {
        let n = 9 + (2 - row) * 5,
          s = u * (0.2 + row * 0.085);
        many(n, (i) => {
          let x = W * ((i + 0.5 + (row % 2) * 0.4) / n),
            w = Math.sin(t * 5.2 + (x / W) * 5 + row * 0.6) * 0.34,
            y = H + u * (3 - row * 0.5) - k * u * (22 - row * 5.5) + r(i + row * 20) * u * 2;
          at(g, x, y, w, s, () => lampPost(g, c[(Math.floor(t * 1.4 + (i / n) * 3) + row) % 3] || "#ff7ab8"));
        });
      });
    },
  },
  fingerheart: {
    w: "fingerheart cute cutie aegyo adorable 애교 귀여워 귀여운 귀엽 손하트",
    d: 3.2,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [
        [0.13, 0.7, 1],
        [0.87, 0.66, -1],
      ].forEach(([x, y, m], q) =>
        prop(
          g,
          t - q * 0.15,
          3,
          W * x,
          H * y,
          [m * u * 0.34, u * 0.34],
          () => {
            shape(
              g,
              "M-22 70L-20 18C-26 4 -24 -8 -16 -8C-12 -26 -2 -34 4 -28L10 -18C14 -30 24 -34 28 -26C32 -18 22 -4 16 8C24 12 24 26 18 38L16 70Z",
              "#ffd7bd",
              "#7a3b2e",
              3,
            );
            shape(
              g,
              "M4 -28C10 -16 12 -6 10 6M-16 -8C-14 2 -8 8 0 8M-20 18C-10 24 6 24 16 8M-19 32C-8 36 6 36 18 26",
              null,
              "#7a3b2e",
              2.4,
            );
            box(g, -26, 58, 48, 16, 5, c[q] || "#ff5fa2");
          },
          { lean: m * 0.1 },
        ),
      );
      many(9, (i) => {
        let q = t * 1.1 - 0.35 - i * 0.24,
          m = i % 2;
        q > 0 &&
          q < 1.5 &&
          at(
            g,
            W * (m ? 0.84 : 0.16) + (m ? -1 : 1) * u * (3 + 9 * q) + Math.sin(q * 5 + i) * u * 2,
            H * (m ? 0.55 : 0.58) - q * u * 24,
            Math.sin(q * 4 + i) * 0.3,
            u * 0.24 * blip(q, 1.5, 0.2, 0.4),
            () => shape(g, HEART_TALL, i % 3 ? "#ff4f86" : "#ff9ec2", "#fff", 1.4),
          );
      });
    },
  },
  armheart: {
    w: "saranghae saranghaeyo 사랑해 사랑한다 사랑하는 사랑해요",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = blip(t, 3.3),
        b = 1 + 0.06 * Math.max(0, Math.sin(t * 6.3));
      glow(g, () => soft(g, W / 2, H * 0.45, u * 62 * k, csv(c[0] || "#ff5fa2"), 0.34));
      at(g, W / 2, H * 0.47, 0, u * 3.6 * k * b, () => {
        g.globalAlpha = 0.9;
        many(3, (i) => {
          g.setLineDash([1.6 - i * 0.3, 1.1]);
          g.lineDashOffset = -t * (4 + i * 2) * (i % 2 ? 1 : -1);
          at(g, 0, 0, 0, 1 + i * 0.13, () => shape(g, HEART_TALL, null, i === 1 ? "#fff" : c[i ? 1 : 0] || "#ff5fa2", 0.55 - i * 0.12));
        });
        g.setLineDash([]);
        g.globalAlpha = 1;
      });
      ups(g, t, e, 14, (i) => shape(g, HEART_TALL, ["#ff4f86", "#ff9ec2", "#ffd1e2"][i % 3]), { s: 3.4, turn: 0.2 });
    },
  },
  fourcut: {
    w: "photobooth selca selfies 셀카 인생네컷 네컷",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [
        [0.12, -0.12],
        [0.88, 0.1],
      ].forEach(([x, l], q) =>
        prop(
          g,
          t - q * 0.2,
          3.5,
          W * x,
          H * 0.5,
          u * 0.27,
          () => {
            box(g, -34, -104, 68, 208, 4, q ? "#1b1420" : "#fffaf2");
            many(4, (i) => {
              let y = -98 + i * 46,
                fl = seg(t, 0.35 + i * 0.4 + q * 0.2, 0.5 + i * 0.4 + q * 0.2);
              box(g, -29, y, 58, 42, 2, gradient(g, 0, y, 0, y + 42, c[(i + q) % 3] || "#ff9ec2", "#fff3e2"));
              g.save();
              g.beginPath();
              g.rect(-29, y, 58, 42);
              g.clip();
              [
                [-11, 0],
                [11, 1],
              ].forEach(([px, m]) => {
                dot(g, px, y + 42, 13, m ? "#3a2150" : "#12263f");
                dot(g, px, y + 23, 9, "#ffdcc4");
                g.beginPath();
                g.arc(px, y + 20.5, 9.6, Math.PI * 0.95, TAU * 1.02);
                g.fillStyle = m ? "#8a3b2a" : "#1c1626";
                g.fill();
              });
              i === 0 && shape(g, "M-20 " + (y + 12) + "l4 -8l4 6l4 -8l4 8l4 -6l3 8Z", "#ffd23a");
              i === 1 && [-11, 11].forEach((px) => (dot(g, px - 6, y + 13, 3.4, "#fff"), dot(g, px + 6, y + 13, 3.4, "#fff")));
              i === 2 && at(g, 0, y + 12, 0, 0.7, () => shape(g, HEART_TALL, "#ff4f86"));
              i === 3 &&
                (trace(
                  g,
                  [
                    [-20, y + 34],
                    [-24, y + 24],
                  ],
                  "#ffdcc4",
                  3,
                ),
                trace(
                  g,
                  [
                    [20, y + 34],
                    [25, y + 24],
                  ],
                  "#ffdcc4",
                  3,
                ));
              g.restore();
              fl > 0 && fl < 1 && ((g.globalAlpha = 1 - fl), box(g, -29, y, 58, 42, 2, "#fff"), (g.globalAlpha = 1));
            });
            ktext(g, "♥  2026", 0, 95, 9, q ? "#fff3e2" : "#3a2150", { w: 700 });
          },
          { lean: l },
        ),
      );
    },
  },
  photocard: {
    w: "photocard photocards bias collect collecting 포카 포토카드 최애",
    d: 3.6,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      many(11, (i) => {
        let q = (t - r(i) * 0.9) / 2.5;
        if (q < 0 || q > 1) return;
        let m = i % 2 ? 1 : -1,
          f = Math.cos(q * 9 + i);
        at(
          g,
          W / 2 + m * W * (0.2 + 0.28 * r(i + 9)),
          H * 1.15 - q * H * 1.35,
          m * 0.2 + Math.sin(q * 5 + i) * 0.2,
          [u * 0.17 * f, u * 0.17],
          () => {
            box(g, -29, -42, 58, 84, 6, "#fff");
            if (f > 0) {
              box(g, -26, -39, 52, 78, 4, gradient(g, -26, -39, 26, 39, c[i % 3] || "#ff9ec2", "#fff", c[(i + 1) % 3] || "#7fdcff"));
              dot(g, 0, 34, 19, "rgba(20,10,30,.82)");
              dot(g, 0, 3, 12, "rgba(20,10,30,.82)");
              starShape(g, 16, -28, 6, "#fff");
            } else {
              box(g, -26, -39, 52, 78, 4, c[(i + 2) % 3] || "#8a5cff");
              at(g, 0, 0, 0, 1.6, () => shape(g, HEART_TALL, "rgba(255,255,255,.85)"));
            }
            let s = ((q * 3 + i) % 1) * 90 - 45;
            g.save();
            g.beginPath();
            g.rect(-29, -42, 58, 84);
            g.clip();
            g.globalAlpha = 0.45;
            trace(
              g,
              [
                [s - 14, 44],
                [s + 14, -44],
              ],
              "#fff",
              9,
            );
            g.globalAlpha = 1;
            g.restore();
          },
        );
      });
    },
  },
  slogan: {
    w: "fandom together 우리는 우리가 영원히 함께 응원 팬",
    d: 4,
    front: 1,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        [who, what] = crowdOf(),
        k = eOut(seg(t, 0, 0.6)) * (1 - eIn(seg(t, 3.4, 4))),
        w = Math.min(W * 0.72, u * 92),
        s = (what || who || "♥").toUpperCase();
      many(2, (row) => {
        let y = H + u * 20 - k * u * (28 + (1 - row) * 11),
          x0 = W / 2 + (row ? 0 : u * 6),
          h = u * 9.4;
        at(g, x0, y + Math.sin(t * 4 + row) * u * 0.8, Math.sin(t * 2.4 + row * 2) * 0.012, 1, () => {
          box(g, -w / 2, -h / 2, w, h, u * 0.8, gradient(g, -w / 2, 0, w / 2, 0, c[row] || "#ff5fa2", c[row + 1] || "#8a5cff"));
          g.lineWidth = u * 0.35;
          g.strokeStyle = "rgba(255,255,255,.75)";
          g.strokeRect(-w / 2 + u * 0.8, -h / 2 + u * 0.8, w - u * 1.6, h - u * 1.6);
          let tx = row ? s : who.toUpperCase() || s,
            fs = Math.min(h * 0.62, ((w * 0.86) / Math.max(4, tx.length)) * 1.55);
          ktext(g, tx, 0, h * 0.04, fs, "#fff", { line: "rgba(20,8,30,.55)", lw: fs * 0.1 });
        });
        many(9, (i) => {
          let x = x0 - w / 2 + (w * (i + 0.5)) / 9 + (r(i + row * 9) - 0.5) * u * 2;
          dot(g, x, y + h * 0.5 + u * 0.4, u * 1.15, "#f3c7a8");
        });
      });
    },
  },
  crew: {
    w: "choreo choreography dancer dancers performance 안무 춤추 춤을 댄스 퍼포먼스",
    d: 4.4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = eOut(seg(t, 0, 0.5)) * (1 - eIn(seg(t, 3.8, 4.4))),
        bpm = (window.__lyr || {}).beat ? window.__lyr.beat.bpm || 118 : 118,
        b = (t * Math.max(70, Math.min(150, bpm))) / 60;
      g.globalAlpha = k;
      [
        [-2, 0],
        [2, 0],
        [-1, 1],
        [1, 1],
        [0, 2],
      ].forEach(([x, z], i) => {
        let q = Dancers.at(31 + (W % 7), b, i, { mirror: b > 6 });
        Figures.man(
          g,
          {
            x: W / 2 + x * W * 0.155,
            y: H * 0.93 - (2 - z) * u * 2.6,
            s: u * (44 + z * 4),
            slim: 1,
            lite: Gfx.v.band < 2,
            ink: "#140a1c",
            cloth: i === 4 ? c[0] : "#2a1838",
            dye: c[(i + 1) % 3],
            rim: [c[0], c[1]],
            hair: ["long", "short", "tail", "messy", "bob"][i],
            wear: i % 2 ? "wide" : "skirt",
          },
          Dancers.pose(q.p, { wind: Math.sin(b * 3) * 0.3 }),
        );
      });
      g.globalAlpha = 1;
    },
  },
  ramyeon: {
    w: "ramyeon ramyun ramen noodle noodles spicy hungry 라면 배고파 배고픈 매운",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u } = e;
      prop(g, t, 3.3, W * 0.5, H * 0.8, u * 0.4, () => {
        many(3, (i) => {
          g.globalAlpha = 0.3;
          trace(
            g,
            Array.from({ length: 9 }, (_, q) => [(i - 1) * 26 + Math.sin(q * 0.9 + t * 3 + i) * 7, -28 - q * 9]),
            "#fff",
            7 - i,
          );
          g.globalAlpha = 1;
        });
        shape(
          g,
          "M-74 -18H74C70 26 44 40 0 40C-44 40 -70 26 -74 -18Z",
          gradient(g, -74, 0, 74, 0, "#b98a22", "#ffe9a0", "#d9a93a", "#8a6412"),
        );
        g.beginPath();
        g.ellipse(0, -18, 74, 15, 0, 0, TAU);
        g.fillStyle = "#c8431a";
        g.fill();
        many(9, (i) =>
          trace(
            g,
            Array.from({ length: 7 }, (_, q) => [-54 + i * 6 + q * 9, -18 + Math.sin(q * 1.4 + i * 1.3) * 6]),
            "#ffd77a",
            3,
          ),
        );
        g.beginPath();
        g.ellipse(20, -20, 17, 6, 0, 0, TAU);
        g.fillStyle = "#fffaf0";
        g.fill();
        dot(g, 20, -21, 5, "#ff9f1c");
        many(5, (i) => dot(g, -40 + i * 13, -22 + (i % 2) * 6, 2.6, "#4fae4a"));
        box(g, -88, -16, 14, 9, 4, "#8a6412");
        box(g, 74, -16, 14, 9, 4, "#8a6412");
        let l = 8 * Math.sin(t * 2.6);
        at(g, 30, -34 - l, 0.35, 1, () => {
          trace(
            g,
            [
              [-6, 10],
              [12, -84],
            ],
            "#d8dde6",
            4,
          );
          trace(
            g,
            [
              [2, 11],
              [24, -80],
            ],
            "#f4f7fb",
            4,
          );
          many(4, (i) =>
            trace(
              g,
              Array.from({ length: 5 }, (_, q) => [-6 + i * 3 + Math.sin(q + t * 4 + i) * 1.5, 6 + q * (7 + l * 0.4)]),
              "#ffd77a",
              2.6,
            ),
          );
        });
      });
    },
  },
  streetfood: {
    w: "tteokbokki kimbap bibimbap kimchi bbq dumpling dumplings snack 떡볶이 김밥 만두 김치 고기 맛있 치킨",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u } = e;
      prop(g, t, 3.2, W * 0.15, H * 0.72, u * 0.36, () => {
        shape(g, "M-46 -20H46L36 34H-36Z", "#fffaf2", "#c2b49c", 2);
        many(11, (i) =>
          at(g, -34 + (i % 6) * 13, -24 - Math.floor(i / 6) * 9 + (i % 2) * 5, 0.4 * Math.sin(i * 3), 1, () =>
            box(g, -11, -4.5, 22, 9, 4.5, gradient(g, 0, -5, 0, 5, "#ff7a45", "#d7301a")),
          ),
        );
        many(9, (i) => dot(g, -36 + i * 9, -30 + (i % 3) * 5, 1.4, "#fff3c4"));
        trace(
          g,
          [
            [10, -26],
            [44, -78],
          ],
          "#d9b98a",
          3.6,
        );
      });
      prop(g, t - 0.15, 3.2, W * 0.85, H * 0.72, u * 0.36, () => {
        g.beginPath();
        g.ellipse(0, 22, 62, 14, 0, 0, TAU);
        g.fillStyle = "#f3efe6";
        g.fill();
        many(6, (i) => {
          let x = -44 + i * 17.6,
            y = 6 + (i % 2) * 5;
          dot(g, x, y, 14.5, "#11261c");
          dot(g, x, y, 12, "#fffdf6");
          dot(g, x - 3, y - 3, 3.4, "#ff9f1c");
          dot(g, x + 3.6, y - 2, 3.2, "#3f9f4a");
          dot(g, x, y + 3.6, 3.4, "#ffe066");
          dot(g, x + 1, y - 6, 2, "#d94a5a");
        });
      });
      ups(g, t, e, 7, () => soft(g, 0, 0, 14, "255,255,255", 0.12), { s: 8 });
    },
  },
  boba: {
    w: "boba latte americano espresso smoothie 아메리카노 버블티 라떼 카페",
    d: 3.3,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [
        [0.13, "#e7b98a", "#8a5230", 1],
        [0.87, c[0] || "#ffb3d1", c[1] || "#b8a2ff", 0],
      ].forEach(([x, a, b, mk], q) =>
        prop(
          g,
          t - q * 0.15,
          3.1,
          W * x,
          H * 0.66,
          u * 0.34,
          () => {
            trace(
              g,
              [
                [8, 40],
                [22, -92],
              ],
              mk ? "#2b2532" : "#ff5fa2",
              7,
            );
            shape(g, "M-34 -56H34L25 62C24 68 -24 68 -25 62Z", gradient(g, 0, -56, 0, 66, a, b), "rgba(255,255,255,.8)", 3);
            many(16, (i) => {
              let k = (t * 0.5 + i * 0.37) % 1;
              dot(g, -18 + ((i * 11) % 38), 58 - Math.floor(i / 5) * 9 - (i > 12 ? k * 70 : 0), 4.6, "#2a1410");
            });
            shape(g, "M-26 -46L-19 40", null, "rgba(255,255,255,.55)", 4);
            shape(g, "M-38 -58C-34 -80 34 -80 38 -58Z", "rgba(255,255,255,.72)", "#fff", 2);
          },
          { lean: q ? 0.08 : -0.08 },
        ),
      );
    },
  },
  fandance: {
    w: "tradition traditional elegance hanbok 부채 부채춤 한복 전통 나비처럼",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [
        [0.1, 0.3, -0.5],
        [0.24, 0.78, 0.2],
        [0.9, 0.3, 0.5],
        [0.76, 0.78, -0.2],
        [0.5, 0.9, 0],
      ].forEach(([x, y, l], q) => {
        let o = eOut(seg(t, 0.1 + q * 0.12, 0.9 + q * 0.12)) * (1 - eIn(seg(t, 3.4, 4))),
          n = 15;
        o > 0.01 &&
          at(g, W * x, H * y, l + Math.sin(t * 2 + q) * 0.12, u * 0.3, () => {
            let a0 = -Math.PI / 2 - 1.25 * o,
              st = (2.5 * o) / n;
            many(n, (i) => {
              let a = a0 + i * st,
                R = 70;
              g.beginPath();
              g.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
              g.lineTo(Math.cos(a) * R, Math.sin(a) * R);
              g.lineTo(Math.cos(a + st) * R, Math.sin(a + st) * R);
              g.lineTo(Math.cos(a + st) * 16, Math.sin(a + st) * 16);
              g.closePath();
              g.fillStyle =
                i % 2 ? c[q % 3] || "#ff8fc0" : gradient(g, 0, 0, Math.cos(a) * R, Math.sin(a) * R, "#fff", c[q % 3] || "#ff8fc0");
              g.fill();
              soft(g, Math.cos(a + st / 2) * (R + 3), Math.sin(a + st / 2) * (R + 3), 11, "255,240,248", 0.8);
            });
            many(6, (i) => {
              let a = a0 + ((i + 0.5) / 6) * 2.5 * o;
              dot(g, Math.cos(a) * 48, Math.sin(a) * 48, 5, "#e8334f");
              dot(g, Math.cos(a) * 48, Math.sin(a) * 48, 2, "#ffd23a");
            });
            many(8, (i) => {
              let a = a0 + (i / 7) * 2.5 * o;
              trace(
                g,
                [
                  [0, 0],
                  [Math.cos(a) * 60, Math.sin(a) * 60],
                ],
                "rgba(90,40,20,.55)",
                1.6,
              );
            });
            dot(g, 0, 0, 5, "#ffd23a");
          });
      });
    },
  },
  bigdrum: {
    w: "janggu 장구 북소리 북을 장단 신명 얼쑤 풍악 풍물",
    d: 3.6,
    shake: 0.25,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        hit = (t * 2) % 1,
        p = Math.exp(-hit * 6);
      prop(g, t, 3.5, W * 0.5, H * 0.84, u * 0.42, () => {
        box(g, -62, -8, 124, 60, 10, gradient(g, -62, 0, 62, 0, "#5a1420", "#c8283e", "#5a1420"));
        many(9, (i) => dot(g, -54 + i * 13.5, 1, 2.6, "#ffd98a"));
        g.beginPath();
        g.ellipse(0, -10, 64, 17 + p * 3, 0, 0, TAU);
        g.fillStyle = "#f4e7cf";
        g.fill();
        g.lineWidth = 4;
        g.strokeStyle = "#7a1a28";
        g.stroke();
        at(g, 0, -10, 0, [1, 0.27], () => {
          [
            ["#1f56a8", 0],
            ["#d1303c", TAU / 3],
            ["#f2b52b", (TAU * 2) / 3],
          ].forEach(([f, a]) => {
            g.beginPath();
            g.moveTo(0, 0);
            g.arc(0, 0, 30, a, a + TAU / 3);
            g.closePath();
            g.fillStyle = f;
            g.fill();
          });
          dot(g, 0, 0, 7, "#f4e7cf");
        });
        [-1, 1].forEach((m) => {
          let up = m > 0 === Math.floor(t * 2) % 2 > 0 ? hit : 0.6;
          trace(
            g,
            [
              [m * 70, -96 + 20 * (1 - up)],
              [m * 16, -20 - 34 * up],
            ],
            "#d9a95a",
            6,
          );
          dot(g, m * 16, -20 - 34 * up, 7, "#fff");
        });
      });
      many(3, (i) => {
        let q = ((t * 2 - i) % 3) / 3;
        q > 0 &&
          ((g.globalAlpha = 0.5 * (1 - q)),
          at(g, W * 0.5, H * 0.8, 0, [1, 0.3], () => hoop(g, 0, 0, u * (26 + 60 * q), c[i] || "#ffd23a", u * 0.8)),
          (g.globalAlpha = 1));
      });
      [-1, 1].forEach((m) => {
        g.globalAlpha = blip(t, 3.5);
        let pts = Array.from({ length: 34 }, (_, i) => {
          let k = i / 33,
            a = t * 7 * m - k * 6.5;
          return [W * (0.5 + m * 0.33) + Math.cos(a) * u * (6 + 15 * k), H * 0.36 + Math.sin(a) * u * (4 + 11 * k)];
        });
        trace(g, pts, c[m > 0 ? 0 : 1] || "#fff", u * 0.9);
        trace(g, pts, "rgba(255,255,255,.8)", u * 0.3);
        g.globalAlpha = 1;
      });
    },
  },
  lotuslamp: {
    w: "lanterns wishes prayer 연등 등불 소원을 기도 간절",
    d: 4.4,
    draw(g, t, e) {
      let { c } = e;
      glow(g, () => ups(g, t, e, 13, (i) => soft(g, 0, 2, 26, csv(c[i % 3] || "#ff8fc0"), 0.5), { s: 6, v: 0.26, sway: 3, turn: 0 }));
      ups(
        g,
        t,
        e,
        13,
        (i) => {
          let f = ["#ff8fc0", "#ffb35c", "#ff6b81"][i % 3];
          many(7, (q) =>
            at(g, 0, 4, (q - 3) * 0.42, 1, () => shape(g, "M0 0C-5 -5 -4.4 -11 0 -14C4.4 -11 5 -5 0 0Z", q % 2 ? "#ffe3ee" : f)),
          );
          dot(g, 0, 0, 4, "#fff3c4");
          trace(
            g,
            [
              [0, 5],
              [0, 12],
            ],
            "#ffd23a",
            0.9,
          );
        },
        { s: 6, v: 0.26, sway: 3, turn: 0 },
      );
    },
  },
  moonrabbit: {
    w: "rabbit rabbits bunny bunnies 토끼 보름달 달나라",
    d: 4,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = blip(t, 3.9, 0.7),
        x = W * 0.8,
        y = H * 0.32,
        R = u * 20;
      glow(g, () => soft(g, x, y, R * 2.4 * k, "255,236,180", 0.42));
      at(g, x, y, 0, (k * R) / 60, () => {
        dot(g, 0, 0, 60, "#ffefc2");
        [
          [-24, -20, 12],
          [22, 16, 15],
          [10, -32, 7],
          [-30, 22, 8],
        ].forEach(([a, b, r]) => dot(g, a, b, r, "rgba(214,180,110,.32)"));
        let p = Math.abs(Math.sin(t * 4.4));
        at(g, 14, 20, 0, 1, () => {
          shape(g, "M-16 18H16L12 -2H-12Z", "#8a5a2c");
          box(g, -17, -4, 34, 6, 3, "#a9713a");
        });
        at(g, -18, 14, 0.06 * Math.sin(t * 4.4), 1, () => {
          [
            [-5, -34, -0.2],
            [4, -35, 0.16],
          ].forEach(([a, b, l]) =>
            at(
              g,
              a,
              b,
              l,
              1,
              () => (
                g.beginPath(),
                g.ellipse(0, 0, 3.8, 13, 0, 0, TAU),
                (g.fillStyle = "#fff"),
                g.fill(),
                g.beginPath(),
                g.ellipse(0, 1, 1.7, 9, 0, 0, TAU),
                (g.fillStyle = "#ffb9c9"),
                g.fill()
              ),
            ),
          );
          g.beginPath();
          g.ellipse(-1, 8, 13, 16, 0, 0, TAU);
          g.fillStyle = "#fff";
          g.fill();
          dot(g, 1, -14, 11, "#fff");
          dot(g, 6, -15, 1.7, "#4a2030");
          dot(g, 12, -11, 1.4, "#ff8fa8");
          trace(
            g,
            [
              [6, 0],
              [26, -6 - p * 10],
            ],
            "#fff",
            6,
          );
          trace(
            g,
            [
              [29, 16 - p * 16],
              [27, -30 - p * 16],
            ],
            "#7a4a22",
            5,
          );
          box(g, 21, 6 - p * 16, 15, 11, 3, "#c98a4a");
        });
      });
      many(9, (i) => {
        let q = (t * 0.6 + i / 9) % 1;
        sparkle(g, W * (0.1 + 0.85 * ((i * 0.618) % 1)), H * (0.08 + 0.5 * ((i * 0.37) % 1)), u * 1.8 * Math.sin(q * 3.14), "#fff3c4");
      });
    },
  },
  tigereyes: {
    w: "tiger tigers fearless savage 호랑이 어흥 맹수 야수",
    d: 3.2,
    shake: 0.2,
    cls: "quake",
    dur: 700,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        o = seg(t, 0.15, 0.4) * (1 - seg(t, 2.8, 3.2)),
        bl = t > 1.5 && t < 1.62 ? 0.1 : 1;
      g.globalAlpha = 0.6 * o;
      box(g, 0, 0, W, H, 0, "#050208");
      g.globalAlpha = 1;
      [-1, 1].forEach((m) =>
        at(g, W / 2 + m * u * 24, H * 0.42, m * 0.2, [m * u * 0.36 * o, u * 0.36 * o * bl], () => {
          glow(g, () => soft(g, 0, 0, 70, "255,176,40", 0.5));
          shape(g, "M-40 8C-20 -26 24 -26 46 -4C24 20 -14 22 -40 8Z", gradient(g, 0, -24, 0, 22, "#ffd23a", "#ff8a1f"));
          g.beginPath();
          g.ellipse(4, -3, 6, 17, 0, 0, TAU);
          g.fillStyle = "#0a0408";
          g.fill();
          dot(g, 9, -10, 3.4, "#fff");
        }),
      );
      [-1, 1].forEach((m) =>
        many(4, (i) =>
          at(g, W / 2 + m * W * (0.3 + i * 0.05), H * (0.2 + i * 0.17), m * (0.5 + i * 0.1), [m * u * 0.4 * o, u * 0.4], () =>
            shape(g, "M-40 0C-10 -12 26 -8 52 6C24 4 -8 8 -40 0Z", "rgba(255,140,31,.8)"),
          ),
        ),
      );
      let s = seg(t, 1.0, 1.25);
      s > 0 &&
        many(4, (i) => {
          g.globalAlpha = 1 - seg(t, 2, 2.8);
          let x = W * (0.3 + i * 0.12);
          trace(
            g,
            [
              [x, H * 0.12],
              [x - u * 16 * s, H * (0.12 + 0.76 * s)],
            ],
            "#fff",
            u * 1.1,
          );
          trace(
            g,
            [
              [x, H * 0.12],
              [x - u * 16 * s, H * (0.12 + 0.76 * s)],
            ],
            c[0] || "#ff3b3b",
            u * 0.5,
          );
          g.globalAlpha = 1;
        });
    },
  },
  umbrella: {
    w: "umbrella umbrellas drizzle 우산 우산을 소나기",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = blip(t, 3.9);
      many(46, (i) => {
        let q = (t * (1.3 + r(i) * 0.6) + r(i + 50)) % 1,
          x = W * r(i + 100);
        g.globalAlpha = 0.5;
        trace(
          g,
          [
            [x, q * H * 1.1 - u * 6],
            [x - u * 0.8, q * H * 1.1],
          ],
          "#bfe0ff",
          u * 0.28,
        );
      });
      g.globalAlpha = 1;
      at(g, W * 0.5, H * 0.24, Math.sin(t * 1.6) * 0.05, u * 0.62 * k, () => {
        trace(
          g,
          [
            [0, -26],
            [0, 74],
          ],
          "#e8ecf4",
          3.4,
        );
        shape(g, "M0 74C0 86 14 86 14 74", null, "#e8ecf4", 3.4);
        g.globalAlpha = 0.5;
        shape(
          g,
          "M-82 24C-76 -46 76 -46 82 24C70 12 52 12 41 24C30 12 11 12 0 24C-11 12 -30 12 -41 24C-52 12 -70 12 -82 24Z",
          gradient(g, -80, 0, 80, 0, c[0] || "#ff9ec2", "#ffffff", c[1] || "#7fdcff"),
        );
        g.globalAlpha = 1;
        shape(
          g,
          "M-82 24C-76 -46 76 -46 82 24M0 24V-30M-41 24C-36 -10 -18 -28 0 -29M41 24C36 -10 18 -28 0 -29",
          null,
          "rgba(255,255,255,.9)",
          1.8,
        );
        many(12, (i) => {
          let q = (t * 2 + i / 12) % 1;
          g.globalAlpha = 1 - q;
          dot(g, -70 + i * 12.7, -14 - Math.sin((i / 11) * 3.14) * 18 - q * 9, 1.6, "#fff");
        });
        g.globalAlpha = 1;
      });
    },
  },
  subwaydoor: {
    w: "subway commute 막차 지하철역 환승 역에서",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        sl = eOut(seg(t, 0, 0.7)) * (1 - eIn(seg(t, 3.2, 3.8))),
        op = eOut(seg(t, 0.8, 1.4)) * (1 - eIn(seg(t, 2.5, 3.1)));
      g.globalAlpha = 0.93 * sl;
      [-1, 1].forEach((m) => {
        let w = W * 0.25,
          x = m < 0 ? -W * 0.01 - w * op * 0.72 : W * 0.76 + w * op * 0.72;
        box(g, x, 0, w, H, 0, gradient(g, x, 0, x + w, 0, "#c9cfda", "#eef1f6", "#aab2c0"));
        box(g, x + w * 0.16, H * 0.14, w * 0.68, H * 0.42, u * 2, gradient(g, 0, H * 0.14, 0, H * 0.56, "#0c1322", c[1] || "#3a5a9a"));
        many(4, (i) => {
          let q = (t * 1.6 + i / 4) % 1;
          g.save();
          g.beginPath();
          g.rect(x + w * 0.16, H * 0.14, w * 0.68, H * 0.42);
          g.clip();
          g.globalAlpha = 0.5 * sl;
          box(g, x + w * (1.1 - q * 1.5), H * (0.2 + i * 0.08), w * 0.3, u, 0, "#fff3c4");
          g.restore();
          g.globalAlpha = 0.93 * sl;
        });
        box(g, x, H * 0.68, w, u * 2.4, 0, c[0] || "#ff5fa2");
      });
      g.globalAlpha = 1;
    },
  },
  classroom: {
    w: "school class classroom student students teacher homework diploma graduation 학교 교실 선배 후배 수업 졸업 교복",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u } = e;
      prop(
        g,
        t,
        3.6,
        W * 0.5,
        H * 0.16,
        u * 0.3,
        () => {
          box(g, -190, -46, 380, 96, 6, "#8a5a2c");
          box(g, -182, -39, 364, 82, 3, "#1f4a3a");
          let k = seg(t, 0.3, 2.2);
          g.save();
          g.beginPath();
          g.rect(-182, -39, 364 * k, 82);
          g.clip();
          g.globalAlpha = 0.9;
          at(g, -140, 0, -0.1, 2.1, () => shape(g, HEART_TALL, null, "#ffd1e2", 1));
          starShape(g, -88, -6, 15, "#fff3c4");
          trace(
            g,
            Array.from({ length: 30 }, (_, i) => [-56 + i * 4, 10 + Math.sin(i * 0.7) * 9]),
            "#e8f4ee",
            2.4,
          );
          ktext(g, "1 + 1 = ♥", 116, 2, 25, "#f4fbf7", { w: 700, f: "'Nanum Pen Script','Gaegu',cursive" });
          g.globalAlpha = 1;
          g.restore();
          box(g, -60, 44, 34, 5, 2, "#f4efe4");
          box(g, 40, 42, 40, 8, 2, "#d9a95a");
        },
        { rock: 0.01 },
      );
      [
        [0.1, 0],
        [0.9, 1],
      ].forEach(([x, q]) =>
        prop(
          g,
          t - 0.2,
          3.4,
          W * x,
          H * 0.82,
          u * 0.4,
          () => {
            box(g, -46, -8, 92, 9, 2, "#d9a95a");
            trace(
              g,
              [
                [-38, 0],
                [-42, 60],
              ],
              "#8b93a1",
              4,
            );
            trace(
              g,
              [
                [38, 0],
                [42, 60],
              ],
              "#8b93a1",
              4,
            );
            if (q)
              (box(g, -20, -22, 40, 7, 1, "#4a6fd1"),
                box(g, -17, -30, 36, 8, 1, "#e8574a"),
                box(g, -20, -36, 34, 6, 1, "#f2b52b"),
                dot(g, 2, -45, 9, "#d6263c"),
                trace(
                  g,
                  [
                    [2, -53],
                    [5, -59],
                  ],
                  "#5a3a1a",
                  2,
                ));
            else
              (box(g, -24, -13, 48, 5, 1, "#fff"),
                at(g, 14, -18, -0.6, 1, () => (box(g, -18, -2, 30, 4, 1, "#ffcf3a"), shape(g, "M12 -2L18 0L12 2Z", "#2b2532"))));
          },
          { rock: 0.01 },
        ),
      );
    },
  },
  clawgame: {
    w: "claw doll dolls teddy plushie 인형 뽑기 오락실",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        go = seg(t, 0.5, 1.4),
        up = eOut(seg(t, 1.8, 2.8)),
        dn = go * (1 - up);
      prop(g, t, 3.9, W * 0.85, H * 0.55, u * 0.36, () => {
        box(g, -62, -108, 124, 210, 9, gradient(g, -62, 0, 62, 0, c[0] || "#ff5fa2", "#ffffff", c[0] || "#ff5fa2"));
        box(g, -52, -84, 104, 118, 4, "#1a1030");
        glow(g, () => soft(g, 0, -80, 60, "255,240,200", 0.35));
        ktext(g, "♥ LUCKY ♥", 0, -96, 13, "#3a1030");
        let teddy = (x, y, f) =>
          at(g, x, y, 0, 0.8, () => {
            dot(g, -8, -17, 5, f);
            dot(g, 8, -17, 5, f);
            dot(g, 0, 4, 12, f);
            dot(g, 0, -10, 11, f);
            dot(g, 0, -7, 5, "#fff3e2");
            dot(g, -4, -12, 1.6, "#2b1420");
            dot(g, 4, -12, 1.6, "#2b1420");
            dot(g, 0, -8, 1.6, "#2b1420");
          });
        g.save();
        g.beginPath();
        g.rect(-52, -84, 104, 118);
        g.clip();
        many(9, (i) =>
          teddy(-42 + (i % 5) * 21, 22 - Math.floor(i / 5) * 14, ["#e8a65a", "#ff9ec2", "#9ad0ff", "#c9a2ff", "#8ae0b0"][i % 5]),
        );
        let y = -70 + dn * 62;
        trace(
          g,
          [
            [0, -84],
            [0, y],
          ],
          "#cfd5df",
          3,
        );
        up > 0 && teddy(0, y + 25, "#ffd23a");
        [-1, 1].forEach((m) =>
          trace(
            g,
            [
              [0, y],
              [m * (13 - 5 * seg(t, 1.4, 1.7)), y + 9],
              [m * (9 - 6 * seg(t, 1.4, 1.7)), y + 21],
            ],
            "#eef1f6",
            3.4,
          ),
        );
        box(g, -8, y - 5, 16, 8, 3, "#8b93a1");
        g.restore();
        box(g, -44, 46, 40, 34, 4, "#1a1030");
        dot(g, 24, 58, 9, "#e8334f");
        trace(
          g,
          [
            [24, 58],
            [24 + Math.sin(t * 5) * 5, 42],
          ],
          "#2b2532",
          4,
        );
        dot(g, 24 + Math.sin(t * 5) * 5, 40, 6, "#ffd23a");
      });
    },
  },
  centerstage: {
    w: "center spotlight leader legend iconic 센터 무대 무대위 주인공 전설",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        k = eOut(seg(t, 0, 0.5)) * (1 - eIn(seg(t, 3.4, 4)));
      glow(g, () =>
        [-0.34, 0, 0.34].forEach((a, i) => {
          let f = gradient(g, 0, 0, 0, H, "rgba(255,250,235," + 0.42 * k + ")", "rgba(255,250,235,0)");
          at(g, W / 2 + a * W * 1.1, -u * 4, a * 0.9 + 0.05 * Math.sin(t * 1.4 + i), 1, () => {
            g.beginPath();
            g.moveTo(-u * 1.5, 0);
            g.lineTo(u * 1.5, 0);
            g.lineTo(u * 17, H * 1.1);
            g.lineTo(-u * 17, H * 1.1);
            g.closePath();
            g.fillStyle = f;
            g.fill();
          });
        }),
      );
      g.globalAlpha = k;
      let q = Dancers.get(["end", "up", "fheart", "salute"][Math.floor(t * 0.9) % 4]);
      Figures.man(
        g,
        {
          x: W / 2,
          y: H * 0.95,
          s: u * 56,
          slim: 1,
          ink: "#120a18",
          cloth: "#22122e",
          dye: c[1] || "#ff9ec2",
          rim: ["#fff6e0", c[0] || "#ff9ec2"],
          hair: "long",
          wear: "coat",
          lite: Gfx.v.band < 2,
        },
        Dancers.pose(q, { wind: Math.sin(t * 2) * 0.4 }),
      );
      g.globalAlpha = 1;
      bursts(g, t, e, 26, (i) => starShape(g, 0, 0, 9, ["#fff3c4", c[0] || "#ff9ec2", "#fff"][i % 3]), {
        x: W / 2,
        y: H * 0.6,
        v: 70,
        s: 1.6,
        life: 2.4,
        fall: 10,
        late: 0.6,
      });
    },
  },
  countdown5: {
    w: "comeback countdown 컴백 카운트다운 시작해",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, c } = e,
        q = Math.min(2.999, t / 1.02),
        n = 3 - Math.floor(q),
        f = q % 1,
        s = u * 46 * (1.6 - 0.6 * eOut(seg(f, 0, 0.25))),
        al = seg(f, 0, 0.12) * (1 - seg(f, 0.8, 1));
      glow(g, () => {
        g.globalAlpha = al * 0.8;
        hoop(g, W / 2, H * 0.47, u * (30 + 16 * f), c[n % 3] || "#ff5fa2", u * 1.4);
        g.beginPath();
        g.arc(W / 2, H * 0.47, u * 27, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - f));
        g.strokeStyle = "#fff";
        g.lineWidth = u * 1.1;
        g.stroke();
        g.globalAlpha = 1;
      });
      g.globalAlpha = al * 0.92;
      ktext(g, String(n), W / 2, H * 0.49, s, "#fff", { line: c[n % 3] || "#ff5fa2", lw: s * 0.09 });
      g.globalAlpha = 1;
    },
  },
  ringlight: {
    w: "makeup glam glamour gorgeous pretty beautiful 예뻐 예쁜 예쁘 아름다운 아름다워 화장",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = blip(t, 3.3);
      glow(g, () => {
        hoop(g, W / 2, H * 0.46, u * 37 * k, "rgba(255,244,230,.85)", u * 3.4);
        hoop(g, W / 2, H * 0.46, u * 37 * k, csv(c[0] || "#ff9ec2") && `rgba(${csv(c[0] || "#ff9ec2")},.3)`, u * 9);
      });
      many(22, (i) => {
        let a = (i / 22) * TAU + t * 0.25,
          tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.1);
        sparkle(
          g,
          W / 2 + Math.cos(a) * u * (37 + 9 * r(i)) * k,
          H * 0.46 + Math.sin(a) * u * (37 + 9 * r(i)) * k,
          u * (1 + 2.6 * tw * r(i + 40)),
          i % 3 ? "#fff" : c[1] || "#ffd1e2",
        );
      });
    },
  },
  karaoke5: {
    w: "karaoke singalong 노래방 노래해 불러줘 노래를",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u, r, c } = e;
      prop(g, t, 3.6, W * 0.13, H * 0.66, u * 0.36, () =>
        at(g, 0, 0, Math.sin(t * 9) * 0.16, 1, () => {
          hoop(g, 0, 0, 44, "#c98a4a", 9);
          many(8, (i) => {
            let a = (i / 8) * TAU;
            dot(g, Math.cos(a) * 44, Math.sin(a) * 44, 7 + Math.sin(t * 24 + i) * 1.4, "#ffe08a");
            dot(g, Math.cos(a) * 44, Math.sin(a) * 44, 3, "#b98a22");
          });
          many(4, (i) =>
            trace(
              g,
              [
                [Math.cos(i * 1.57) * 48, Math.sin(i * 1.57) * 48],
                [Math.cos(i * 1.57 + 0.2) * 74, Math.sin(i * 1.57 + 0.2) * 74 + Math.sin(t * 10 + i) * 8],
              ],
              c[i % 3] || "#ff5fa2",
              4,
            ),
          );
        }),
      );
      let k = seg(t, 0.4, 2),
        n = Math.round(100 * eOut(k));
      prop(
        g,
        t - 0.1,
        3.5,
        W * 0.86,
        H * 0.36,
        u * 0.3,
        () => {
          box(g, -74, -50, 148, 100, 12, "#14102a");
          g.lineWidth = 5;
          g.strokeStyle = c[0] || "#ff5fa2";
          g.strokeRect(-66, -42, 132, 84);
          ktext(g, String(n), 0, 4, 66, n > 99 ? "#ffd23a" : "#fff");
        },
        { rock: 0.02 },
      );
      k >= 1 &&
        bursts(g, t - 2, e, 30, (i) => box(g, -5, -3, 10, 6, 1, ["#ff5fa2", "#ffd23a", "#5fd0ff", "#8ae06a"][i % 4]), {
          x: W * 0.86,
          y: H * 0.36,
          v: 40,
          s: 1.6,
          life: 1.6,
        });
    },
  },
  hairbow: {
    w: "ribbon ribbons bow bows ballerina coquette 리본",
    d: 3.4,
    draw(g, t, e) {
      let { W, H, u, c } = e;
      [
        [0.12, 0.26, 0.34],
        [0.88, 0.26, 0.34],
        [0.5, 0.86, 0.26],
      ].forEach(([x, y, s], q) =>
        prop(g, t - q * 0.12, 3.1, W * x, H * y, u * s, () => {
          let f = gradient(g, 0, -30, 0, 60, "#ffe3ee", c[q % 3] || "#ff9ec2"),
            w = Math.sin(t * 2.4 + q) * 5;
          shape(g, "M-4 4C-14 24 -26 44 -34 70L-18 62L-10 74C-6 48 0 24 4 8Z", f, "#fff", 1.6);
          at(g, 0, 0, w * 0.02, 1, () => shape(g, "M4 4C14 24 26 44 34 70L18 62L10 74C6 48 0 24 -4 8Z", f, "#fff", 1.6));
          shape(g, "M0 0C-24 -30 -58 -34 -62 -14C-66 8 -50 26 0 4Z", f, "#fff", 2);
          shape(g, "M0 0C24 -30 58 -34 62 -14C66 8 50 26 0 4Z", f, "#fff", 2);
          shape(g, "M-10 -2C-28 -10 -40 -14 -50 -10M10 -2C28 -10 40 -14 50 -10", null, "rgba(180,40,100,.4)", 2.4);
          box(g, -10, -10, 20, 20, 7, f);
        }),
      );
      ups(g, t, e, 10, () => shape(g, HEART_TALL, "rgba(255,190,214,.9)"), { s: 2.2 });
    },
  },
  rooftop5: {
    w: "rooftop rooftops 옥상 옥탑방 야경",
    d: 4,
    draw(g, t, e) {
      let { W, H, u, r, c } = e,
        k = eOut(seg(t, 0, 0.8)) * (1 - seg(t, 3.4, 4));
      g.globalAlpha = k;
      many(3, (q) => {
        let y0 = H * (0.12 + q * 0.07),
          pts = Array.from({ length: 25 }, (_, i) => [
            (W * i) / 24,
            y0 + Math.abs(Math.sin((i / 24) * Math.PI * (2 + q))) * u * 7 + Math.sin(t * 1.2 + i * 0.4 + q) * u * 0.5,
          ]);
        trace(g, pts, "rgba(20,12,26,.9)", u * 0.22);
        pts.forEach(([x, y], i) => {
          if ((i + q) % 2) return;
          let on = 0.6 + 0.4 * Math.sin(t * 2 + i + q * 2);
          glow(g, () => soft(g, x, y + u * 1.2, u * 4.4, i % 4 ? "255,214,140" : csv(c[q % 3] || "#ff9ec2"), 0.6 * on * k));
          g.globalAlpha = k;
          dot(g, x, y + u * 1.1, u * 0.7, "#fff6da");
        });
      });
      box(g, 0, H - u * 10 * k, W, u * 12, 0, "rgba(12,8,18,.92)");
      many(17, (i) => box(g, (W * i) / 16 - u * 0.3, H - u * 17 * k, u * 0.6, u * 9, 0, "#120c18"));
      box(g, 0, H - u * 17.6 * k, W, u * 1, 0, "#1c1424");
      g.globalAlpha = 1;
    },
  },
  knot5: {
    w: "destiny fate fated soulmate promise promises 운명 인연 약속 약속해",
    d: 3.8,
    draw(g, t, e) {
      let { W, H, u } = e,
        k = eOut(seg(t, 0.1, 1.5)),
        y = (x) => H * 0.72 + Math.sin(x * 7 + t * 1.6) * u * 4 * (1 - 0.5 * k),
        L = Array.from({ length: 31 }, (_, i) => [W * 0.5 - (W * 0.5 * (30 - i)) / 30, y(i / 30)]),
        al = 1 - seg(t, 3.3, 3.8);
      g.globalAlpha = al;
      let n = Math.floor(31 * k);
      n > 1 &&
        (trace(g, L.slice(0, n), "#e8263f", u * 0.7),
        trace(
          g,
          L.slice(0, n).map(([a, b]) => [W - a, b]),
          "#e8263f",
          u * 0.7,
        ));
      [
        [0, L[0]],
        [1, [W, L[0][1]]],
      ].forEach(([m, p]) =>
        at(g, m ? W - u * 5 : u * 5, p[1], 0, [m ? -u * 0.2 : u * 0.2, u * 0.2], () =>
          shape(
            g,
            "M-60 14C-30 16 -20 -2 0 -4C12 -6 24 -8 30 -4C34 0 30 6 22 6L6 8M0 -4C8 -20 14 -24 18 -20C20 -14 12 -8 8 -4",
            "#ffd7bd",
            "#a8604a",
            2,
          ),
        ),
      );
      k > 0.96 &&
        at(g, W * 0.5, H * 0.72 + Math.sin(3.5 + t * 1.6) * u * 2, 0, u * 0.5 * blip(t - 1.4, 2.3), () => {
          shape(g, "M0 0C-24 -26 -34 -4 -22 6C-14 12 -4 4 0 0C4 4 14 12 22 6C34 -4 24 -26 0 0Z", null, "#e8263f", 5);
          shape(g, "M0 2C-6 18 -10 26 -14 36M0 2C6 18 10 26 14 36", null, "#e8263f", 4.4);
          dot(g, 0, 0, 5, "#ff5a6e");
        });
      g.globalAlpha = 1;
    },
  },
});
