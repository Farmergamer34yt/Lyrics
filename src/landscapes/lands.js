// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Landscapes that belong to a ride or a genre
// ---------- new landscapes, painted in the colors of the song ----------
var gx = (h) => React.createElement("g", { dangerouslySetInnerHTML: { __html: h } });
var svgPath = (d, f, x) => `<path d="${d}" style="fill:${f}" ${x || ""}/>`;
var skylineArt = (y, lo, hi, seed, fill, lit, on = 0.28) => {
  let r = seeded(seed),
    h = "",
    w = "",
    x = 0;
  for (; x < 1600;) {
    let bw = Math.min(1600 - x, 46 + r() * 74),
      bh = lo + r() * (hi - lo);
    ((h += `M${x.toFixed(0)} 900V${(y - bh).toFixed(0)}h${(bw - 3).toFixed(0)}V900Z`),
      r() < 0.25 && (h += `M${(x + bw / 2).toFixed(0)} ${(y - bh).toFixed(0)}v-${(18 + r() * 40).toFixed(0)}h3v60z`));
    for (let v = y - bh + 12; v < y - 6; v += 15)
      for (let k = x + 7; k < x + bw - 12; k += 13) r() < on && (w += `M${k.toFixed(0)} ${v.toFixed(0)}h6v8h-6z`);
    x += bw;
  }
  return svgPath(h, fill) + `<path d="${w}" style="fill:${lit}" class="wins"/>`;
};
var starsArt = (n, seed, top) => {
  let r = seeded(seed),
    s = "";
  for (let i = 0; i < n; i++)
    s += `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * top).toFixed(0)}" r="${(0.6 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}" ${i % 4 ? "" : 'class="tw"'}/>`;
  return s;
};
var glowArt = (id, c, op = 1) =>
  `<radialGradient id="${id}"><stop offset="0" style="stop-color:${c}" stop-opacity="${op}"/><stop offset="1" style="stop-color:${c}" stop-opacity="0"/></radialGradient>`;
var cloudArt = (x, y, s, f, o = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" style="fill:${f}" opacity="${o}"><ellipse cx="0" cy="0" rx="92" ry="26"/><circle cx="-34" cy="-16" r="30"/><circle cx="8" cy="-30" r="38"/><circle cx="46" cy="-12" r="26"/></g>`;
var treeArt = (x, y, s, f) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0L-3 -46H4L6 0Z" fill="#3a2618"/><g style="fill:${f}"><circle cx="0" cy="-66" r="30"/><circle cx="-24" cy="-50" r="21"/><circle cx="24" cy="-52" r="22"/></g></g>`;
var Lands = {
  raceway: {
    n: "Race night",
    g: "hiphop edm bass synth rock metal",
    m: "fierce hyper flex party midnight storm",
    e: [0.5, 1],
    make: () => ({
      sky: `linear-gradient(#04050d 0%, ${inkMix("b", 20, "#080a1c")} 48%, ${inkMix("a", 46, "#1a0a1c")} 84%, #0a0610 100%)`,
      back: gx(
        `<defs>${glowArt("rwG", "var(--a)", 0.6)}</defs>${starsArt(40, 211, 380)}<ellipse cx="800" cy="700" rx="900" ry="250" fill="url(#rwG)"/><g class="sweep4"><path d="M300 720L160 60H250Z" fill="#fff" opacity=".07"/></g><g class="sweep4" style="animation-delay:-3s"><path d="M1290 720L1330 40H1430Z" fill="#fff" opacity=".06"/></g>`,
      ),
      layers: [
        [0.05, gx(skylineArt(690, 80, 330, 223, inkMix("b", 14, "#090a18"), inkMix("c", 55, "#ffd9a0"), 0.2))],
        [
          0.13,
          gx(
            skylineArt(740, 60, 210, 227, "#07070f", inkMix("a", 60, "#ffd0a0"), 0.24) +
              [
                [210, 430, 190, 92, "a"],
                [760, 480, 240, 104, "b"],
                [1290, 410, 170, 120, "c"],
              ]
                .map(
                  ([x, y, w, h, c], i) =>
                    `<g class="tw" style="animation-delay:${-i}s"><rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="10" style="fill:var(--${c})" opacity=".22"/></g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" style="fill:${inkMix(c, 82, "#101018")}"/><path d="M${x + 16} ${y + h * 0.66}L${x + w * 0.34} ${y + h * 0.3}L${x + w * 0.5} ${y + h * 0.6}L${x + w * 0.72} ${y + h * 0.24}L${x + w - 16} ${y + h * 0.66}Z" fill="#fff" opacity=".85"/><path d="M${x + w * 0.3} ${y + h}V760M${x + w * 0.7} ${y + h}V760" stroke="#14141f" stroke-width="9"/>`,
                )
                .join(""),
          ),
        ],
        [
          0.42,
          gx(
            [120, 520, 920, 1320]
              .map(
                (x) =>
                  `<path d="M${x} 860V330C${x} 292 ${x + 28} 278 ${x + 74} 278" fill="none" stroke="#1a1b27" stroke-width="10"/><path d="M${x + 60} 270H${x + 108}V282H${x + 60}Z" fill="#fff3cf"/><path d="M${x + 64} 282L${x - 60} 900H${x + 250}L${x + 104} 282Z" fill="#ffe9b0" opacity=".06"/><circle cx="${x + 84}" cy="280" r="46" fill="#ffe9b0" opacity=".14"/>`,
              )
              .join("") + `<path d="M0 838H1600M0 858H1600" stroke="#c9ced8" stroke-opacity=".35" stroke-width="7"/>`,
          ),
        ],
      ],
    }),
  },
  rooftops: {
    n: "Rooftops",
    g: "hiphop metal bass jazz rnb",
    m: "fierce dark storm moody midnight",
    e: [0.3, 0.9],
    make: () => ({
      sky: `linear-gradient(#05070f 0%, ${inkMix("b", 26, "#0b1024")} 60%, ${inkMix("a", 30, "#1c1226")} 100%)`,
      back: gx(
        `${starsArt(60, 241, 420)}<circle cx="1210" cy="210" r="150" fill="#fff" opacity=".05"/><circle cx="1210" cy="210" r="74" fill="#f1f3fb"/><g fill="#d9deec"><circle cx="1188" cy="190" r="13"/><circle cx="1232" cy="226" r="18"/><circle cx="1222" cy="176" r="7"/></g><g class="sweep4"><path d="M560 900L440 -40H620Z" fill="#fff" opacity=".07"/></g>`,
      ),
      layers: [
        [0.05, gx(skylineArt(700, 120, 430, 251, inkMix("b", 16, "#0a0d1c"), inkMix("c", 50, "#ffe0a8"), 0.16))],
        [
          0.16,
          gx(
            skylineArt(790, 60, 240, 257, "#070811", "#ffdf9e", 0.1) +
              [260, 900, 1370]
                .map(
                  (x) =>
                    `<g transform="translate(${x} 590)"><path d="M-34 70L-28 10M34 70L28 10M0 70V10M-32 44H32" stroke="#0b0c16" stroke-width="6"/><path d="M-36 -44H36V14H-36Z" fill="#12131f"/><path d="M-42 -44L0 -74L42 -44Z" fill="#171827"/><path d="M-36 -28H36M-36 -6H36" stroke="#23253a" stroke-width="3"/></g>`,
                )
                .join("") +
              [560, 1130]
                .map(
                  (x) =>
                    `<path d="M${x} 700V520M${x - 26} 548H${x + 26}M${x - 18} 568H${x + 18}" stroke="#10111c" stroke-width="5"/><circle cx="${x}" cy="518" r="5" fill="#ff3b3b" class="tw"/>`,
                )
                .join(""),
          ),
        ],
      ],
    }),
  },
  brickblock: {
    n: "The block",
    g: "hiphop punk rnb jazz soul",
    m: "party flex midnight groove fierce chill",
    e: [0.25, 0.95],
    make: () => {
      let r = seeded(263),
        b = "";
      for (let i = 0; i < 5; i++) {
        let x = i * 320,
          h = 330 + r() * 170,
          c = ["#4a2723", "#3b2a30", "#523026", "#35262c", "#472b28"][i];
        b += `<rect x="${x}" y="${800 - h}" width="314" height="${h + 100}" fill="${c}"/><rect x="${x - 4}" y="${792 - h}" width="322" height="14" fill="#241719"/>`;
        for (let v = 830 - h; v < 720; v += 86)
          for (let k = 0; k < 4; k++)
            b += `<rect x="${x + 26 + k * 72}" y="${v}" width="40" height="56" rx="2" style="fill:${r() < 0.45 ? (r() < 0.3 ? inkMix("b", 60, "#fff0c8") : "#ffdc94") : "#191420"}" ${r() < 0.2 ? 'class="tw"' : ""}/><path d="M${x + 22 + k * 72} ${v + 58}h48" stroke="#20151a" stroke-width="5"/>`;
        i % 2 ||
          (b += `<path d="M${x + 88} ${846 - h}V720M${x + 176} ${846 - h}V720${[0, 1, 2].map((q) => `M${x + 84} ${900 - h + q * 86}h96M${x + 90} ${900 - h + q * 86}l84 82`).join("")}" stroke="#120d12" stroke-width="5" fill="none"/>`);
      }
      let tag = (x, y, s, p, q) =>
        `<g transform="translate(${x} ${y}) scale(${s})" stroke="#14101c" stroke-width="6" stroke-linejoin="round"><path d="M0 60C-6 10 26 -8 46 16C54 -14 92 -10 92 18C112 -2 146 8 138 34C160 24 178 40 166 62Z" style="fill:var(--${p})"/><path d="M18 58C18 36 34 28 44 42M62 58C60 34 78 26 86 44M106 58C108 40 122 34 130 48" fill="none" stroke="#fff" stroke-width="7"/><path d="M178 6l10 18l20 2l-15 14l5 20l-20 -10l-18 11l4 -21l-15 -14l21 -3z" style="fill:var(--${q})"/></g>`;
      return {
        sky: `linear-gradient(#070817 0%, ${inkMix("b", 24, "#12122a")} 55%, ${inkMix("a", 42, "#2a1524")} 100%)`,
        back: gx(starsArt(36, 269, 300) + `<circle cx="330" cy="190" r="48" fill="#f6efdc" opacity=".9"/>`),
        layers: [
          [0.05, gx(skylineArt(640, 90, 330, 271, inkMix("b", 12, "#0c0d1c"), "#ffe0a0", 0.2))],
          [0.17, gx(b + tag(120, 716, 0.95, "a", "c") + tag(760, 722, 0.85, "c", "b") + tag(1330, 712, 1, "b", "a"))],
          [
            0.42,
            gx(
              [240, 1040]
                .map(
                  (x) =>
                    `<path d="M${x} 870V392" stroke="#12121c" stroke-width="11"/><path d="M${x} 396C${x} 366 ${x + 60} 366 ${x + 60} 396" fill="none" stroke="#12121c" stroke-width="8"/><circle cx="${x + 60}" cy="404" r="62" fill="#ffe6a6" opacity=".13"/><circle cx="${x + 60}" cy="404" r="12" fill="#fff0c4"/>`,
                )
                .join("") + `<rect y="836" width="1600" height="64" fill="#0c0b12"/>`,
            ),
          ],
        ],
      };
    },
  },
  farm: {
    n: "Farm road",
    g: "country folk",
    m: "nostalgic summer uplifting chill romantic serene",
    e: [0.1, 0.8],
    make: () => ({
      sky: `linear-gradient(${inkMix("b", 34, "#2c3f6e")} 0%, ${inkMix("a", 46, "#d98a5a")} 58%, #f3b46a 100%)`,
      back: gx(
        `<defs>${glowArt("fmG", "#ffe2a0", 0.9)}</defs><circle cx="1130" cy="540" r="330" fill="url(#fmG)"/><circle cx="1130" cy="540" r="74" fill="#ffe9b8"/>${cloudArt(330, 250, 1.3, "#ffe6cf", 0.5)}${cloudArt(850, 170, 0.9, "#ffe6cf", 0.4)}${cloudArt(1420, 270, 1.1, "#ffe6cf", 0.45)}`,
      ),
      layers: [
        [0.04, gx(svgPath(hillPath(640, [36, 14], [1, 3], [0.4, 1.9]), "#7b5a5c"))],
        [
          0.1,
          gx(
            svgPath(hillPath(706, [22, 10], [2, 5], [1.4, 0.3]), "#6b6a3c") +
              `<g stroke="#5a5a30" stroke-width="3" opacity=".6">${Array.from({ length: 26 }, (x, i) => `<path d="M${i * 62} 760Q${i * 62 + 90} 730 ${i * 62 + 220} 716"/>`).join("")}</g>`,
          ),
        ],
        [
          0.2,
          gx(
            svgPath(hillPath(764, [12, 6], [2, 6], [0.2, 1.2]), "#4d5a2c") +
              `<g transform="translate(330 772)"><path d="M-88 0V-92L-60 -136H60L88 -92V0Z" fill="#8e2f26"/><path d="M-96 -88L-64 -142H64L96 -88L84 -84L58 -130H-58L-84 -84Z" fill="#f0e3d0"/><path d="M-26 0V-58H26V0ZM-26 -58L26 0M26 -58L-26 0" fill="#7a2620" stroke="#f0e3d0" stroke-width="5"/><rect x="-14" y="-112" width="28" height="22" fill="#2b1512" stroke="#f0e3d0" stroke-width="4"/><path d="M112 0V-128C112 -150 156 -150 156 -128V0Z" fill="#c9cdd2"/><path d="M112 -128C112 -152 156 -152 156 -128Z" fill="#9aa1aa"/></g><g transform="translate(980 770)"><path d="M-22 0L-8 -150H8L22 0" fill="none" stroke="#4a3626" stroke-width="6"/><g class="mill4">${[0, 45, 90, 135, 180, 225, 270, 315].map((d) => `<path d="M0 0L-9 -52H9Z" fill="#e9e2d0" transform="rotate(${d})"/>`).join("")}</g></g>${treeArt(620, 780, 1.1, "#3f5226")}${treeArt(1290, 786, 1.3, "#46592a")}${treeArt(1420, 790, 0.9, "#3a4c22")}`,
          ),
        ],
        [
          0.45,
          gx(
            svgPath(hillPath(846, [6, 3], [2, 5], [0.6, 1.1]), "#2f3a1c") +
              `<g fill="#6a4a2e">${Array.from({ length: 13 }, (x, i) => `<rect x="${i * 123 + 20}" y="786" width="13" height="74"/>`).join("")}<rect y="800" width="1600" height="8"/><rect y="826" width="1600" height="8"/></g>`,
          ),
        ],
      ],
    }),
  },
  mesas: {
    n: "Red mesas",
    g: "country latin rock hiphop folk",
    m: "lonely storm anthem nostalgic fierce summer",
    e: [0.15, 0.95],
    make: () => {
      let mesa = (x, w, h, y, f) =>
          svgPath(
            `M${x} ${y}L${x + w * 0.13} ${y - h * 0.62}L${x + w * 0.17} ${y - h}H${x + w * 0.8}L${x + w * 0.85} ${y - h * 0.58}L${x + w} ${y}Z`,
            f,
          ) +
          `<path d="M${x + w * 0.17} ${y - h}H${x + w * 0.8}L${x + w * 0.815} ${y - h * 0.9}H${x + w * 0.158}Z" fill="#fff" opacity=".14"/>`,
        cactus = (x, y, s) =>
          `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#26351f" stroke-width="17" stroke-linecap="round"><path d="M0 0V-104M0 -42H-32V-72M0 -58H30V-88"/></g>`;
      return {
        sky: `linear-gradient(${inkMix("b", 40, "#2a1840")} 0%, ${inkMix("a", 60, "#8a3b3a")} 56%, #ffb566 100%)`,
        back: gx(
          `<defs>${glowArt("msG", "#ffdc96", 0.9)}</defs><circle cx="520" cy="560" r="330" fill="url(#msG)"/><circle cx="520" cy="560" r="92" fill="#ffe6ae"/><g fill="#2a1520" class="glide"><path d="M980 220q18 -16 32 0q14 -16 32 0q-16 -6 -32 8q-16 -14 -32 -8z"/><path d="M1080 262q13 -12 24 0q11 -12 24 0q-12 -5 -24 6q-12 -11 -24 -6z"/></g>`,
        ),
        layers: [
          [
            0.04,
            gx(
              mesa(120, 420, 190, 720, "#8a4038") +
                mesa(840, 300, 140, 720, "#93463c") +
                mesa(1200, 330, 230, 720, "#82392f") +
                `<rect y="716" width="1600" height="184" fill="#8f4a38"/>`,
            ),
          ],
          [
            0.13,
            gx(
              mesa(480, 250, 150, 790, "#5e2622") +
                mesa(1330, 220, 110, 790, "#662b25") +
                svgPath(hillPath(770, [12, 5], [2, 5], [0.9, 0.2]), "#6e3226"),
            ),
          ],
          [
            0.34,
            gx(
              svgPath(hillPath(836, [9, 4], [2, 6], [0.3, 1.7]), "#3a1c1a") +
                cactus(260, 846, 1.1) +
                cactus(860, 850, 0.8) +
                cactus(1310, 848, 1.35) +
                `<g fill="#2a1414"><ellipse cx="560" cy="846" rx="44" ry="20"/><ellipse cx="1080" cy="850" rx="62" ry="26"/></g>`,
            ),
          ],
        ],
      };
    },
  },
  moonbay: {
    n: "Moonlit bay",
    g: "folk lofi classic rnb jazz reggae indie",
    m: "chill dreamy romantic lonely melancholy serene ethereal moody",
    e: [0, 0.6],
    make: () => ({
      sky: `linear-gradient(#050a1c 0%, ${inkMix("b", 30, "#0e1b40")} 58%, ${inkMix("a", 26, "#28305c")} 78%, #0a1430 100%)`,
      back: gx(
        `<defs>${glowArt("mbG", "#dfe9ff", 0.5)}</defs>${starsArt(110, 281, 520)}<circle cx="1090" cy="260" r="300" fill="url(#mbG)"/><circle cx="1090" cy="260" r="78" fill="#f5f7ff"/><rect y="640" width="1600" height="260" style="fill:${inkMix("b", 20, "#081128")}"/><g fill="#eaf1ff" class="shimmer">${Array.from({ length: 15 }, (x, i) => `<rect x="${1090 - 70 + Math.sin(i * 2.4) * 26 - i * 1.5}" y="${648 + i * 15}" width="${140 + Math.sin(i * 3.7) * 44 + i * 4}" height="4" rx="2" opacity="${0.5 - i * 0.022}"/>`).join("")}</g>`,
      ),
      layers: [
        [
          0.03,
          gx(
            svgPath(
              "M0 646L90 602L190 588L280 612L380 580L520 634L620 646Z M980 646L1080 610L1190 596L1310 622L1420 600L1540 636L1600 646Z",
              inkMix("b", 18, "#0a1330"),
            ) +
              `<g transform="translate(236 590)"><path d="M-9 0L-6 -72H6L9 0Z" fill="#e6e9f4"/><path d="M-8 -20H8M-7 -44H7" stroke="#c23b3b" stroke-width="9"/><rect x="-8" y="-86" width="16" height="15" fill="#fff1b8"/><g class="beam4"><path d="M0 -79L-420 -128V-34Z" fill="#fff1b8" opacity=".16"/><path d="M0 -79L420 -128V-34Z" fill="#fff1b8" opacity=".16"/></g></g>`,
          ),
        ],
        [
          0.16,
          gx(
            `<g stroke="#a9c2ff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round">${Array.from({ length: 30 }, (x, i) => `<path d="M${(i * 173) % 1560} ${706 + ((i * 47) % 150)}h${40 + ((i * 31) % 80)}"/>`).join("")}</g>`,
          ),
        ],
      ],
    }),
  },
  deepspace: {
    n: "Deep space",
    g: "edm synth kpop bass indie",
    m: "cosmic euphoric hyper dreamy ethereal midnight",
    e: [0.2, 1],
    make: () => ({
      sky: `radial-gradient(circle at 70% 30%, ${inkMix("b", 34, "#0c0a26")} 0%, #06061a 46%, #02020a 100%)`,
      back: gx(
        `<defs>${glowArt("dsA", "var(--a)", 0.5)}${glowArt("dsB", "var(--b)", 0.5)}<linearGradient id="dsP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--c)"/><stop offset=".55" style="stop-color:var(--a)"/><stop offset="1" stop-color="#0a0618"/></linearGradient></defs><ellipse cx="380" cy="650" rx="560" ry="260" fill="url(#dsA)"/><ellipse cx="1240" cy="240" rx="560" ry="260" fill="url(#dsB)"/>${starsArt(230, 293, 900)}<g transform="translate(1220 270) rotate(-18)"><path d="M-226 0A226 50 0 0 1 226 0" fill="none" style="stroke:var(--c)" stroke-opacity=".5" stroke-width="16"/><circle r="122" fill="url(#dsP)"/><path d="M-226 0A226 50 0 0 0 226 0" fill="none" style="stroke:var(--c)" stroke-opacity=".85" stroke-width="16"/><path d="M-190 0A190 40 0 0 0 190 0" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5"/></g><g transform="translate(260 230)"><circle r="46" style="fill:${inkMix("b", 60, "#20183a")}"/><path d="M-46 0A46 46 0 0 0 30 35A60 60 0 0 1 -46 0Z" fill="#000" opacity=".35"/></g>`,
      ),
      layers: [
        [
          0.12,
          gx(
            [
              [180, 640, 1],
              [620, 200, 0.6],
              [980, 720, 1.3],
              [1380, 520, 0.8],
            ]
              .map(
                ([x, y, s]) =>
                  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 -8L-22 -34L14 -38L42 -14L36 20L8 36L-28 28Z" fill="#3a3650"/><path d="M-40 -8L-22 -34L14 -38L4 -10L-20 2Z" fill="#57526f"/><circle cx="12" cy="8" r="7" fill="#2a273c"/></g>`,
              )
              .join(""),
          ),
        ],
        [
          0.5,
          gx(
            `<g stroke="#fff" stroke-linecap="round">${Array.from({ length: 22 }, (x, i) => `<path d="M${(i * 337) % 1580} ${60 + ((i * 131) % 780)}h${30 + ((i * 29) % 70)}" stroke-width="${1.5 + (i % 3)}" opacity="${0.25 + (i % 4) * 0.12}"/>`).join("")}</g>`,
          ),
        ],
      ],
    }),
  },
  ruins: {
    n: "Burning ruins",
    g: "metal rock classic",
    m: "rage fierce dark storm anthem eerie",
    e: [0.35, 1],
    make: () => {
      let tower = (x, w, h, f) =>
          svgPath(
            `M${x} 840V${840 - h}L${x + w * 0.16} ${840 - h - 18}V${840 - h}H${x + w * 0.34}V${840 - h - 22}H${x + w * 0.52}V${840 - h}L${x + w * 0.7} ${840 - h + 26}L${x + w * 0.84} ${840 - h + 8}L${x + w} ${840 - h + 62}V840Z`,
            f,
          ) + `<path d="M${x + w * 0.38} ${840 - h * 0.62}q${w * 0.1} -34 ${w * 0.2} 0v44h${-w * 0.2}z" fill="#ff8a2e" class="tw"/>`,
        fire = (x, y, s) =>
          `<g transform="translate(${x} ${y}) scale(${s})" class="flame4"><path d="M0 0C-38 -10 -34 -52 -10 -72C-10 -52 4 -50 2 -88C32 -62 42 -14 0 0Z" fill="#ff5a14"/><path d="M0 0C-18 -6 -16 -30 -4 -42C0 -28 8 -30 8 -48C22 -30 20 -6 0 0Z" fill="#ffd257"/></g>`;
      return {
        sky: `linear-gradient(#0a0508 0%, ${inkMix("a", 28, "#1e080c")} 50%, ${inkMix("a", 56, "#5a1608")} 82%, #2a0a06 100%)`,
        back: gx(
          `<defs>${glowArt("ruG", "#ff6a1f", 0.55)}</defs><ellipse cx="820" cy="760" rx="980" ry="300" fill="url(#ruG)"/><circle cx="1180" cy="240" r="96" style="fill:${inkMix("a", 60, "#ffb08a")}" opacity=".85"/><g fill="#0c0407" class="glide">${[
            [420, 210, 1.3],
            [500, 262, 0.9],
            [352, 280, 0.8],
          ]
            .map(
              ([x, y, s]) =>
                `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0Q18 -20 34 -2Q50 -22 70 -4Q50 -8 36 14Q20 -8 0 0Z"/>`,
            )
            .join("")}</g>`,
        ),
        layers: [
          [0.05, gx(svgPath(rangePath(770, 330, 9, 307), "#2a0c10"))],
          [
            0.14,
            gx(
              tower(150, 130, 330, "#170709") +
                tower(330, 90, 210, "#1a080b") +
                tower(880, 160, 400, "#150608") +
                tower(1080, 100, 250, "#190709") +
                `<path d="M280 840V690H900V716H760Q700 716 700 780V840H620V780Q620 716 560 716H470Q410 716 410 780V840Z" fill="#12060a" opacity=".9"/>` +
                fire(520, 846, 1.1) +
                fire(1290, 846, 1.4),
            ),
          ],
          [
            0.36,
            gx(
              svgPath(hillPath(850, [16, 7], [2, 7], [0.8, 0.1]), "#0b0406") +
                `<g stroke="#0b0406" stroke-width="8" stroke-linecap="round"><path d="M240 850L262 742M236 772L288 780M1120 856L1100 736M1078 764L1126 760M700 852L716 770"/></g>` +
                fire(420, 862, 0.9) +
                fire(960, 866, 0.7),
            ),
          ],
        ],
      };
    },
  },
  skatepark: {
    n: "Skate park",
    g: "punk rock hiphop indie pop",
    m: "party hyper summer uplifting anthem groove",
    e: [0.35, 1],
    make: () => ({
      sky: `linear-gradient(${inkMix("b", 46, "#2b2f66")} 0%, ${inkMix("a", 52, "#c4586a")} 66%, ${inkMix("c", 60, "#ffb27a")} 100%)`,
      back: gx(
        `<circle cx="1180" cy="470" r="120" fill="#fff0c8" opacity=".9"/><circle cx="1180" cy="470" r="190" fill="#fff0c8" opacity=".16"/>${cloudArt(360, 230, 1.1, "#fff", 0.28)}${cloudArt(820, 170, 0.8, "#fff", 0.22)}`,
      ),
      layers: [
        [0.05, gx(skylineArt(650, 60, 260, 311, inkMix("b", 34, "#342a55"), inkMix("c", 60, "#ffe2b0"), 0.14))],
        [
          0.15,
          gx(
            `<rect y="640" width="1600" height="260" fill="#3a3350"/><rect y="560" width="1600" height="150" fill="#4b4263"/><path d="M0 560H1600" stroke="#6a5f86" stroke-width="8"/>${[
              [90, "a", "c"],
              [560, "b", "a"],
              [1090, "c", "b"],
            ]
              .map(
                ([x, p, q]) =>
                  `<g transform="translate(${x} 590)" stroke="#1b1626" stroke-width="7" stroke-linejoin="round"><path d="M0 88C-10 20 40 -10 70 26C84 -18 146 -8 142 34C172 6 222 22 208 60C240 48 262 70 246 92Z" style="fill:var(--${p})"/><path d="M26 84C26 48 52 38 66 60M96 84C94 48 122 38 134 64M164 84C166 56 188 48 200 70" fill="none" stroke="#fff" stroke-width="9"/><circle cx="292" cy="50" r="30" style="fill:var(--${q})"/><path d="M280 44v6M302 44v6M278 60q13 12 28 0" fill="none" stroke-width="5"/></g>`,
              )
              .join("")}`,
          ),
        ],
        [
          0.34,
          gx(
            `<path d="M0 900V800H180Q250 800 262 716H300V900ZM820 900V716H858Q870 800 940 800H1600V900Z" fill="#6d6684"/><path d="M262 716H300M820 716H858" stroke="#e9ecf4" stroke-width="8" stroke-linecap="round"/><path d="M0 806H176M944 806H1600" stroke="#8b84a4" stroke-width="5"/><g transform="translate(1290 800)"><path d="M0 0V-300" stroke="#2a2438" stroke-width="12"/><rect x="-6" y="-380" width="110" height="82" rx="6" fill="#f3f0f8"/><rect x="28" y="-350" width="44" height="34" fill="none" stroke="#ff5a3c" stroke-width="6"/><path d="M24 -306h52l-8 34h-36z" fill="none" stroke="#fff" stroke-width="3"/></g>`,
          ),
        ],
      ],
    }),
  },
  cloudsea: {
    n: "Sea of clouds",
    g: "lofi indie classic folk kpop rnb",
    m: "dreamy ethereal serene cosmic romantic sweet lonely",
    e: [0, 0.6],
    make: () => {
      let row = (y, s, f, seed) => {
        let r = seeded(seed),
          h = `<rect y="${y}" width="1600" height="${900 - y}" style="fill:${f}"/>`;
        for (let i = 0; i < 13; i++)
          h += `<circle cx="${(i * 128 + r() * 50).toFixed(0)}" cy="${(y + r() * 14).toFixed(0)}" r="${(s * (0.7 + r() * 0.6)).toFixed(0)}" style="fill:${f}"/>`;
        return h;
      };
      return {
        sky: `linear-gradient(#0a0d2c 0%, ${inkMix("b", 42, "#1f1f58")} 46%, ${inkMix("a", 58, "#7a5a9c")} 82%, ${inkMix("c", 60, "#f0b9c4")} 100%)`,
        back: gx(
          `${starsArt(130, 317, 470)}<circle cx="420" cy="230" r="180" fill="#fff" opacity=".07"/><path d="M420 160A72 72 0 1 0 484 268A60 60 0 1 1 420 160Z" fill="#fff6e0"/>`,
        ),
        layers: [
          [0.05, gx(row(690, 74, inkMix("a", 44, "#5b4a86"), 319))],
          [0.13, gx(row(752, 66, inkMix("a", 46, "#8d74ae"), 323))],
          [0.3, gx(row(826, 58, inkMix("a", 34, "#cbb6dc"), 331))],
        ],
      };
    },
  },
  rainstreet: {
    n: "Rainy street",
    g: "lofi indie jazz rnb folk pop",
    m: "rainy melancholy lonely heartbreak moody lofi",
    e: [0, 0.55],
    make: () => {
      let r = seeded(337),
        h = "",
        rain = "";
      for (let i = 0; i < 8; i++) {
        let x = i * 200,
          w = 194,
          t = 250 + r() * 110,
          c = ["#2b3648", "#343c50", "#293143", "#38404f", "#2f394a", "#313a4e", "#2a3446", "#363d4e"][i];
        h += `<rect x="${x}" y="${800 - t}" width="${w}" height="${t + 80}" fill="${c}"/><path d="M${x - 5} ${800 - t}L${x + w / 2} ${740 - t}L${x + w + 5} ${800 - t}Z" fill="#1c2433"/>`;
        for (let v = 822 - t; v < 690; v += 78)
          for (let k = 0; k < 3; k++)
            h += `<rect x="${x + 24 + k * 54}" y="${v}" width="32" height="44" rx="2" style="fill:${r() < 0.4 ? inkMix("c", 40, "#ffdf9a") : "#1a2130"}"/>`;
        h += `<rect x="${x + 70}" y="730" width="50" height="74" rx="4" style="fill:${inkMix("a", 40, "#2a2030")}"/><path d="M${x + 14} 716h${w - 28}l-10 24H${x + 24}z" style="fill:${inkMix(["a", "b", "c"][i % 3], 60, "#2c3040")}"/>`;
      }
      for (let i = 0; i < 90; i++) {
        let x = (r() * 1700).toFixed(0),
          y = r() * 900;
        rain += `M${x} ${y.toFixed(0)}l-10 36M${x} ${(y - 900).toFixed(0)}l-10 36`;
      }
      let person = (x, c, s) =>
        `<g transform="translate(${x} 846) scale(${s})"><path d="M-10 0V-30H10V0Z M-16 -30C-18 -66 18 -66 16 -30Z" fill="#141a26"/><circle cy="-70" r="10" fill="#141a26"/><path d="M-48 -78C-44 -122 44 -122 48 -78C36 -86 24 -86 16 -78C8 -86 -8 -86 -16 -78C-24 -86 -36 -86 -48 -78Z" style="fill:var(--${c})"/><path d="M0 -112V-44" stroke="#0e131c" stroke-width="4"/></g>`;
      return {
        sky: `linear-gradient(#141c2c 0%, ${inkMix("b", 20, "#26324a")} 60%, #3a475c 100%)`,
        back: gx(
          cloudArt(300, 190, 2, "#1d2637", 0.9) + cloudArt(860, 140, 2.4, "#1a2333", 0.9) + cloudArt(1400, 210, 1.9, "#1f2839", 0.9),
        ),
        layers: [
          [0.05, gx(skylineArt(640, 60, 240, 347, "#1f293a", "#e9c98a", 0.12))],
          [
            0.15,
            gx(
              h +
                `<rect y="800" width="1600" height="100" fill="#1b2230"/><g class="shimmer" opacity=".3">${[90, 480, 700, 1100, 1480].map((x) => `<rect x="${x}" y="806" width="26" height="80" rx="13" fill="#ffdf9a"/>`).join("")}</g>`,
            ),
          ],
          [
            0.32,
            gx(
              [150, 760, 1330]
                .map(
                  (x) =>
                    `<path d="M${x} 870V430" stroke="#0e131d" stroke-width="11"/><path d="M${x - 16} 430H${x + 16}L${x + 11} 386H${x - 11}Z" fill="#ffe7ae"/><circle cx="${x}" cy="408" r="80" fill="#ffe7ae" opacity=".13"/><path d="M${x - 22} 384H${x + 22}L${x} 364Z" fill="#0e131d"/>`,
                )
                .join("") +
                person(430, "a", 1) +
                person(1040, "c", 0.95) +
                person(1120, "b", 0.8),
            ),
          ],
        ],
        front: gx(`<path class="rain" d="${rain}" stroke="#b9cbe6" stroke-opacity=".34" stroke-width="1.7"/>`),
      };
    },
  },
  riviera: {
    n: "Seaside town",
    g: "pop latin jazz soul indie reggae",
    m: "summer romantic sweet nostalgic uplifting chill groove",
    e: [0.15, 0.85],
    make: () => {
      let r = seeded(353),
        h = "";
      for (let i = 0; i < 9; i++) {
        let x = 30 + i * 172 + r() * 18,
          w = 128 + r() * 26,
          t = 170 + r() * 150,
          c = ["#e8a07a", "#f0c98a", "#d98383", "#e9b9a0", "#c98a9a", "#eec27a", "#dca08a", "#e6d0a0", "#cf8f7a"][i];
        h += `<rect x="${x}" y="${790 - t}" width="${w}" height="${t + 40}" fill="${c}"/><rect x="${x + w * 0.62}" y="${790 - t}" width="${w * 0.38}" height="${t + 40}" fill="#5a2a4a" opacity=".16"/><path d="M${x - 7} ${790 - t}L${x + w / 2} ${750 - t}L${x + w + 7} ${790 - t}Z" fill="#a84c3c"/>`;
        for (let v = 812 - t; v < 720; v += 60)
          for (let k = 0; k < 2; k++)
            h += `<rect x="${x + 24 + k * w * 0.42}" y="${v}" width="24" height="34" fill="#5a3340"/><path d="M${x + 14 + k * w * 0.42} ${v}h9v34h-9zM${x + 49 + k * w * 0.42} ${v}h9v34h-9z" style="fill:${inkMix("b", 60, "#3f7f7a")}"/>`;
      }
      return {
        sky: `linear-gradient(${inkMix("b", 56, "#2f5f9a")} 0%, ${inkMix("a", 46, "#e79a86")} 74%, #ffd29a 100%)`,
        back: gx(
          `<circle cx="400" cy="330" r="70" fill="#fff3cf"/><circle cx="400" cy="330" r="130" fill="#fff3cf" opacity=".2"/>${cloudArt(980, 210, 1.2, "#fff", 0.42)}${cloudArt(1390, 290, 0.9, "#fff", 0.34)}<rect y="610" width="1600" height="290" style="fill:${inkMix("b", 60, "#1f6f8f")}"/><g fill="#fff" opacity=".3" class="shimmer">${Array.from({ length: 24 }, (x, i) => `<rect x="${(i * 211) % 1540}" y="${626 + ((i * 37) % 110)}" width="${40 + ((i * 17) % 50)}" height="3" rx="1.5"/>`).join("")}</g>`,
        ),
        layers: [
          [
            0.03,
            gx(
              svgPath(
                "M0 616L120 560L260 540L420 592L540 616Z M1000 616L1120 568L1290 548L1460 590L1600 616Z",
                inkMix("b", 40, "#6a6a9a"),
              ) +
                [660, 860]
                  .map((x) => `<path d="M${x} 616q22 8 44 0l-6 12h-32z" fill="#fff"/><path d="M${x + 22} 614v-46l22 42z" fill="#fff"/>`)
                  .join(""),
            ),
          ],
          [
            0.14,
            gx(
              svgPath(hillPath(800, [26, 10], [1, 3], [0.7, 0.4]), "#7c8a4a") +
                h +
                [150, 690, 1240]
                  .map((x) => svgPath(`M${x} 800C${x - 20} 720 ${x - 12} 640 ${x} 590C${x + 12} 640 ${x + 20} 720 ${x} 800Z`, "#2f5236"))
                  .join(""),
            ),
          ],
          [
            0.38,
            gx(
              svgPath(hillPath(856, [5, 3], [2, 5], [0.2, 1.4]), "#8a5a48") +
                `<g fill="#f3ead8">${Array.from({ length: 23 }, (x, i) => `<path d="M${i * 70} 856v-34q6 -10 12 0v34z"/>`).join("")}<rect y="812" width="1600" height="9"/></g>` +
                [330, 1130]
                  .map(
                    (x) =>
                      `<g transform="translate(${x} 822)">${[-26, -8, 10, 27].map((k, i) => `<circle cx="${k}" cy="${-14 - (i % 2) * 10}" r="13" style="fill:var(--${["a", "c", "a", "b"][i]})"/>`).join("")}<path d="M-40 0H44L36 26H-32Z" fill="#b5633f"/></g>`,
                  )
                  .join(""),
            ),
          ],
        ],
      };
    },
  },
  highclouds: {
    n: "Above the clouds",
    g: "rock metal edm hiphop classic",
    m: "anthem hyper euphoric uplifting fierce",
    e: [0.45, 1],
    make: () => ({
      sky: `linear-gradient(#07123a 0%, ${inkMix("b", 50, "#1d4a96")} 48%, ${inkMix("a", 40, "#8fb6e0")} 86%, #dbe8f6 100%)`,
      back: gx(
        `<defs>${glowArt("hcG", "#fff6dc", 0.95)}</defs><circle cx="1220" cy="250" r="300" fill="url(#hcG)"/><circle cx="1220" cy="250" r="52" fill="#fffaf0"/>${starsArt(30, 359, 200)}`,
      ),
      layers: [
        [
          0.05,
          gx(
            [
              [140, 660, 1.6],
              [560, 700, 2],
              [1010, 650, 1.7],
              [1430, 706, 2.1],
            ]
              .map(([x, y, s]) => cloudArt(x, y, s, "#b9cfe8", 0.75))
              .join("") + `<rect y="730" width="1600" height="170" fill="#b9cfe8" opacity=".75"/>`,
          ),
        ],
        [
          0.22,
          gx(
            [
              [80, 790, 2],
              [470, 830, 2.4],
              [900, 800, 2.1],
              [1330, 836, 2.5],
            ]
              .map(([x, y, s]) => cloudArt(x, y, s, "#e2ecf8", 0.92))
              .join("") + `<rect y="850" width="1600" height="60" fill="#e2ecf8"/>`,
          ),
        ],
        [
          0.7,
          gx(
            [
              [300, 180, 1.5],
              [1120, 360, 1.9],
            ]
              .map(([x, y, s]) => cloudArt(x, y, s, "#fff", 0.3))
              .join(""),
          ),
        ],
      ],
    }),
  },
};
