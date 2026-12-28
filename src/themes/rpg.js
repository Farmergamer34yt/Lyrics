// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Theme: Adventure game. The song talks to you in the box of an old adventure
Ways.put("rpg", {
  come: "iris",
  n: "Adventure game",
  d: "The song talks to you in the box of an old adventure",
  full: 1,
  make(o) {
    let H0 = 180,
      W = Math.round(Math.max(240, (H0 * o.W) / o.H)),
      cv = H("canvas.scene", { width: W, height: H0 }),
      g = cv.getContext("2d"),
      r = o.r,
      mood = [0, 1, 2, 3][Math.floor(r() * 4)],
      P = [
        {
          sky: ["#0b1033", "#1b1f5a", "#3b2f7d", "#7a4a96"],
          far: "#2a2a63",
          mid: "#1b1c47",
          near: "#101230",
          ground: "#17203c",
          grass: "#24365a",
          moon: "#fff3c9",
        },
        {
          sky: ["#2a1140", "#6b2060", "#c4476a", "#ffa36b"],
          far: "#6d2f63",
          mid: "#45204f",
          near: "#26123a",
          ground: "#2a1838",
          grass: "#4a2748",
          moon: "#ffe08a",
        },
        {
          sky: ["#2f7fd6", "#58a8ea", "#8fd0f7", "#d8f4ff"],
          far: "#7fb2d8",
          mid: "#4c8f7a",
          near: "#2c6b4f",
          ground: "#3f7d3a",
          grass: "#63b04b",
          moon: "#fff7c2",
        },
        {
          sky: ["#062028", "#0b3b45", "#14645f", "#3da887"],
          far: "#134a52",
          mid: "#0d3640",
          near: "#07222b",
          ground: "#0b2a2e",
          grass: "#1a5650",
          moon: "#d9fff0",
        },
      ][mood],
      still = document.createElement("canvas").getContext("2d"),
      c = still.canvas,
      ground = 96,
      hop = 0,
      hit = 0,
      line = H("div.say"),
      more = H("i.more", {}, "\u25bc"),
      name = H("div.name", {}, o.who),
      box = H("div.dlg", {}, name, line, more),
      hp = H("i"),
      lv = 7 + Math.floor(r() * 60),
      xp = H("b", {}, "Lv " + lv),
      hud = H("div.hud", {}, H("span", {}, o.who.slice(0, 18)), xp, H("div.hp", {}, hp)),
      quest = H("div.quest", {}, H("span", {}, "Quest"), H("b", {}, o.song)),
      ups = H("div.ups");
    ((c.width = W), (c.height = H0));
    // sky in bands with a dithered edge
    for (let y = 0; y < H0; y++)
      for (let x = 0; x < W; x += 1) {
        let v = (y / ground) * 3.3 + ((x * 7 + y * 13) % 4 < 2 === (x + y) % 2 < 1 ? 0.16 : -0.16);
        still.fillStyle = P.sky[Math.max(0, Math.min(3, Math.floor(v)))];
        (x % 2 === 0 || Math.floor(v) !== Math.floor((y / ground) * 3.3)) && still.fillRect(x, y, 2, 1);
      }
    if (mood !== 2)
      for (let i = 0; i < 70; i++)
        ((still.fillStyle = i % 4 ? "rgba(255,255,255,.5)" : "#fff"), still.fillRect(Math.floor(r() * W), Math.floor(r() * 70), 1, 1));
    // moon or sun
    ((still.fillStyle = P.moon), still.beginPath());
    for (let y = -13; y <= 13; y++) {
      let q = Math.floor(Math.sqrt(170 - y * y));
      still.rect(Math.round(W * 0.74) - q, 34 + y, q * 2, 1);
    }
    still.fill();
    let hill = (col, base, amp, f, tip) => {
      still.fillStyle = col;
      for (let x = 0; x < W; x += 2) {
        let h =
          base + Math.round((Math.sin(x * f + tip) + Math.sin(x * f * 2.3 + tip * 2) * 0.5 + Math.abs(((x * f * 1.4) % 2) - 1)) * amp);
        still.fillRect(x, h, 2, H0 - h);
      }
    };
    hill(P.far, 64, 10, 0.028, r() * 6);
    // the castle
    let cx = Math.round(W * 0.3),
      cy = 74,
      tower = (x, w, h) => {
        still.fillRect(x, cy - h, w, h + 10);
        for (let i = 0; i < w; i += 4) still.fillRect(x + i, cy - h - 3, 2, 3);
      };
    still.fillStyle = P.mid;
    (tower(cx, 44, 22), tower(cx - 6, 12, 40), tower(cx + 38, 12, 34), tower(cx + 16, 12, 52));
    for (let i = 0; i < 4; i++) still.fillRect(cx + 21 - i, cy - 60 + i * 2, 2 + i * 2, 2);
    still.fillStyle = "#ffd977";
    [
      [0, -30],
      [44, -26],
      [20, -42],
      [8, -12],
      [30, -12],
    ].forEach(([x, y]) => still.fillRect(cx + x - (x ? 0 : 1), cy + y, 2, 4));
    hill(P.mid, 84, 6, 0.05, r() * 6);
    // trees
    still.fillStyle = P.near;
    for (let i = 0; i < 26; i++) {
      let x = Math.round((i / 25) * W + (r() - 0.5) * 14),
        h = 20 + Math.round(r() * 20);
      if (Math.abs(x - W / 2) < 40) h *= 0.5;
      for (let k = 0; k < h; k++) {
        let w = 1 + Math.floor((k % 9) * 0.7 + k * 0.18);
        still.fillRect(x - w, ground - h + k + 2, w * 2, 1);
      }
    }
    ((still.fillStyle = P.ground), still.fillRect(0, ground, W, H0 - ground));
    still.fillStyle = P.grass;
    still.fillRect(0, ground, W, 3);
    for (let i = 0; i < 150; i++) still.fillRect(Math.floor(r() * W), ground + 3 + Math.floor(r() * 14), 1 + Math.floor(r() * 4), 1);
    let L = Math.round(W * 0.36),
      R = Math.round(W * 0.62),
      pal = {
        h: ["#5a2d1c", "#d9a441", "#1b1b2c", "#b8434f"][Math.floor(r() * 4)],
        s: "#f2c29b",
        k: "#1a1326",
        r: "#d6304c",
        t: "#3f7be0",
        b: "#ffd34d",
        l: "#26304f",
        w: "#e8f3ff",
        g: "#ffcf4a",
      },
      ooze = { c: ["#62d96b", "#6fc4ff", "#ff8fc0"][Math.floor(r() * 3)], w: "#ffffff", k: "#1a1326", d: "rgba(0,0,0,.35)" };
    o.box.append(cv, hud, quest, ups, box);
    return {
      line(i, quick) {
        line.textContent = "";
        o.typed(line, i);
        o.fit(line, o.U * 150, o.U * 21, o.U * 8.2, o.U * 3.4);
        more.classList.remove("on");
        hop = 1;
        quick || o.anim(line, [{ opacity: 0.4 }, { opacity: 1 }], 120, "steps(2)");
      },
      word(i, j) {
        let w = o.T[i].words[j];
        (w.punch || w.hold) &&
          ((hit = 1),
          o.quick() ||
            ups.append(
              H("span", { style: { left: 58 + o.r() * 8 + "%" } }, w.hold ? "Critical feeling!" : String(20 + Math.floor(o.r() * 80))),
            ));
        while (ups.children.length > 5) ups.firstChild.remove();
      },
      done(i) {
        more.classList.add("on");
        (i + 1) % 3 === 0 && ((xp.textContent = "Lv " + ++lv), o.quick() || ups.append(H("span.lv", {}, "Level up!")));
      },
      tick(x) {
        let t = x.now / 1000,
          b = x.beat || 0;
        g.drawImage(c, 0, 0);
        // clouds or fog drift by in whole pixels
        g.fillStyle = mood === 2 ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.09)";
        for (let i = 0; i < 4; i++) {
          let q = Math.floor((i * 97 + t * (3 + i)) % (W + 60)) - 50,
            y = 18 + i * 13;
          (g.fillRect(q, y, 34, 4), g.fillRect(q + 6, y - 3, 18, 3), g.fillRect(q + 4, y + 4, 26, 2));
        }
        // fire flies
        for (let i = 0; i < 14; i++) {
          let a = Math.sin(t * 1.7 + i * 2.4);
          if (a < 0.1) continue;
          g.fillStyle = i % 3 ? "#ffe27a" : "#ffffff";
          g.fillRect(
            Math.floor((i * 53 + Math.sin(t * 0.6 + i) * 22 + W) % W),
            Math.floor(ground - 8 - ((i * 17) % 40) + Math.cos(t * 0.8 + i * 1.3) * 8),
            1,
            1,
          );
        }
        hop *= 0.9;
        hit *= 0.88;
        let up = Math.round(Math.abs(Math.sin(t * 9)) * hop * 7 + b * 2);
        g.fillStyle = "rgba(0,0,0,.35)";
        (g.fillRect(L + 3, ground + 13, 28, 3), g.fillRect(R - 1, ground + 13, 32, 3));
        Pixels.draw(g, Pixels.hero, L, ground - 18 - up, pal, false, 2);
        let sq = Math.round(b * 2 + hit * 3);
        Pixels.draw(
          g,
          Pixels.slime,
          R + Math.round(hit * 8 * Math.sin(t * 60)),
          ground - 2 - Math.round(Math.abs(Math.sin(t * 3)) * 3) + sq,
          hit > 0.4 ? { c: "#fff", w: "#fff", k: "#1a1326", d: "rgba(0,0,0,.35)" } : ooze,
          true,
          2,
        );
        hp.style.width = 30 + 70 * Math.min(1, 0.25 + (x.bass || 0) * 0.9) + "%";
      },
    };
  },
});
