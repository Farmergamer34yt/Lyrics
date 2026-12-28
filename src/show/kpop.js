// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// K-pop concepts, rides and landscapes
// ---------- K-pop: every song gets a concept, the way a comeback has one ----------
var KpopConcepts = {
  fresh: {
    n: "Fresh",
    m: "sweet uplifting chill dreamy",
    w: "봄 청춘 바람 하늘 햇살 웃어 첫사랑 friend friends spring sunshine smile young",
    inks: ["#7fd6ff", "#ffb3d1", "#fff2a8"],
    look: "bubblegum sticker5 pastel jelly5",
    dye: ["#ffd98a", "#ffb3d1", "#8a5230"],
  },
  crush: {
    n: "Girl crush",
    m: "fierce flex dark rage sensual",
    w: "queen boss bad savage pretty venom 여왕 독 위험 나쁜 화려 넌 감히 lipstick bang",
    inks: ["#ff1f5a", "#1a0a14", "#ffd23a"],
    look: "comeback5 poster chrome5 outline",
    dye: ["#ff1f5a", "#f4f4f4", "#1a0a14"],
  },
  cyber: {
    n: "Cyber",
    m: "hyper cosmic midnight fierce dark",
    w: "system error code game next level virtual 광야 가상 미래 세계 robot universe signal",
    inks: ["#3af0ff", "#8a4dff", "#c8ff3a"],
    look: "led5 scifi foil5 glitch terminal",
    dye: ["#3af0ff", "#c9a2ff", "#dfe6ff"],
  },
  royal: {
    n: "Royal",
    m: "anthem romantic ethereal sensual",
    w: "crown king throne palace gold 왕관 왕 황금 궁 영광 legend dynasty 전설",
    inks: ["#ffd27a", "#7a1a3a", "#fff3dc"],
    look: "deco luxe foil5 comeback5",
    dye: ["#f3d38a", "#3a1a10", "#f4f0ff"],
  },
  y2k: {
    n: "Y2K",
    m: "party sweet hyper retro euphoric",
    w: "cookie hype attention ditto 반짝 별 baby cute 귀여 pop star candy",
    inks: ["#ff8fe0", "#8fb4ff", "#d8ff8a"],
    look: "jelly5 sticker5 chrome5 bubblegum",
    dye: ["#ff8fe0", "#8fb4ff", "#ffe08a"],
  },
  street: {
    n: "Street",
    m: "flex groove party fierce midnight",
    w: "run road crew seoul money 거리 서울 강남 달려 mic 마이크 boy boys flow",
    inks: ["#ff7a1f", "#2affc8", "#f4f4f4"],
    look: "graffiti member5 stencil poster",
    dye: ["#1a1420", "#ff7a1f", "#d9dde6"],
  },
  dream: {
    n: "Dreamy",
    m: "dreamy ethereal lonely romantic cosmic",
    w: "꿈 별 달 우주 밤하늘 moon star stars dream magic 마법 wings 날개",
    inks: ["#b9a2ff", "#7fe6ff", "#ffd1f0"],
    look: "foil5 glitter5 soft5 cinema",
    dye: ["#c9b8ff", "#ffd1f0", "#8fd6ff"],
  },
  school: {
    n: "School days",
    m: "sweet nostalgic uplifting summer",
    w: "학교 교실 선배 후배 졸업 교복 친구 열일곱 스물 class school seventeen teenager",
    inks: ["#5aa9ff", "#ffffff", "#ffcf4a"],
    look: "handwritten sticker5 member5 bubblegum",
    dye: ["#2a1a14", "#5a3420", "#8a5230"],
  },
  city: {
    n: "City lights",
    m: "retro midnight groove nostalgic moody",
    w: "도시 야경 드라이브 새벽 택시 한강 라디오 city night drive radio neon",
    inks: ["#ff6fa8", "#5a5cff", "#ffd08a"],
    look: "member5 disco soft5 modern",
    dye: ["#5a3420", "#ff6fa8", "#1a1420"],
  },
  summer: {
    n: "Summer",
    m: "summer party euphoric chill",
    w: "바다 여름 파도 태양 수영 레몬 summer beach ocean wave sun lemon",
    inks: ["#1fd0e8", "#ff7a5c", "#ffe65c"],
    look: "jelly5 sticker5 groovy bubblegum",
    dye: ["#ffd98a", "#ff9a6a", "#1fd0e8"],
  },
  noir: {
    n: "Noir",
    m: "dark moody sensual heartbreak eerie",
    w: "거짓말 어둠 그림자 비밀 검은 lie lies shadow smoke black 연기 밤거리",
    inks: ["#c9ced8", "#7a0f1f", "#2a2d38"],
    look: "cinema luxe outline comeback5",
    dye: ["#1a1420", "#d9dde6", "#7a0f1f"],
  },
  carnival: {
    n: "Festival",
    m: "party euphoric groove uplifting",
    w: "축제 파티 불꽃놀이 다같이 party festival everybody celebrate 풍선 마술",
    inks: ["#ffb01f", "#ff3f7a", "#2ad08a"],
    look: "comeback5 sticker5 disco jelly5",
    dye: ["#ff3f7a", "#ffb01f", "#2ad08a"],
  },
  ballad: {
    n: "Ballad",
    m: "melancholy heartbreak lonely serene rainy",
    w: "눈물 이별 그리워 보고싶 기다 사랑했 잊 tears goodbye miss without alone 비가",
    inks: ["#8fb0e8", "#d6b8d0", "#f3e6cf"],
    look: "soft5 luxe cinema script handwritten",
    dye: ["#1a1420", "#3a2a24", "#5a3420"],
  },
};
var Kpop = {
  // the concept fits the mood and the words; the song keeps it from start to end
  of(key, mood, lines) {
    let own = ((window.__lyr || {}).prefs || {}).kconcept | 0,
      ids = Object.keys(KpopConcepts);
    if (own > 0 && ids[own - 1]) return ids[own - 1];
    let hay =
        " " +
        (lines || [])
          .map((l) => l.text || (l.words || []).map((w) => w.s).join(" "))
          .join(" ")
          .toLowerCase() +
        " ",
      best = "fresh",
      top = -1;
    ids.forEach((k) => {
      let c = KpopConcepts[k],
        m = c.m.split(" ").indexOf(mood),
        b = m < 0 && c.m.split(" ").some((x) => moodFamily(x) === moodFamily(mood)) ? 0.35 : 0,
        hits = c.w.split(" ").reduce((n, w) => n + (hay.includes(/[a-z]/.test(w) ? " " + w : w) ? 1 : 0), 0),
        v = (m >= 0 ? 1.25 - m * 0.14 : b) + Math.min(1.5, hits * 0.3) + castHash(key + "|kc|" + k) * 0.7;
      v > top && ((top = v), (best = k));
    });
    return best;
  },
  now: "",
  // mostly Korean words?
  hangul: (lines) => {
    let t = (lines || []).map((l) => l.text || "").join(""),
      k = (t.match(/[\uac00-\ud7a3]/g) || []).length;
    return t.length > 20 && k / t.replace(/\s/g, "").length > 0.12;
  },
};
Object.values(KpopConcepts).forEach((c) => (c.rgb = c.inks.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255))));

// ---------- letterings ----------
Object.assign(LookTag, {
  member5: { g: "kpop pop", m: "sweet groove party nostalgic uplifting", e: [0.2, 0.9], ink: 1, no: "metal rock country classic jazz" },
  foil5: { g: "kpop edm", m: "ethereal dreamy flex cosmic euphoric", e: [0.25, 0.95], no: "country folk metal classic" },
  jelly5: { g: "kpop pop kids", m: "sweet party summer euphoric", e: [0.35, 1], no: "metal rock country classic jazz hiphop" },
  sticker5: { g: "kpop kids pop", m: "sweet summer party uplifting", e: [0.35, 1], ink: 1, no: "metal rock country classic jazz hiphop" },
  led5: { g: "kpop edm synth bass", m: "hyper midnight fierce cosmic", e: [0.4, 1], no: "country folk classic jazz" },
  glitter5: { g: "kpop pop", m: "party flex dreamy sensual sweet", e: [0.3, 0.95], no: "metal rock country folk classic" },
  comeback5: { g: "kpop edm pop", m: "fierce hyper anthem flex rage", e: [0.55, 1], no: "country folk classic jazz lofi" },
  chrome5: { g: "kpop synth", m: "flex retro midnight hyper", e: [0.35, 1], no: "country folk classic jazz" },
  soft5: { g: "kpop rnb lofi", m: "romantic lonely melancholy dreamy heartbreak serene", e: [0, 0.6], no: "metal punk country" },
});

// ---------- a tour bus and a scooter ----------
Object.assign(Rides, {
  tourbus: {
    n: "Tour bus",
    land: "seoul5",
    g: "kpop pop edm rock",
    m: "party uplifting euphoric nostalgic midnight groove anthem",
    e: [0.25, 0.9],
    no: "classic jazz metal",
    kc: 1,
    art: () => {
      let u = "vk" + ++artId;
      return `<svg viewBox="0 0 520 190">${paint(u)}<ellipse cx="260" cy="180" rx="240" ry="7" fill="#000" opacity=".45"/><polygon class="beam" points="506,126 700,92 700,180 506,142" fill="url(#${u}b)"/><path d="M14 150V34C14 20 24 12 38 12H456C486 12 498 34 504 70L510 118V150Z" style="fill:var(--car,var(--a))"/><path d="M14 150V34C14 20 24 12 38 12H456C486 12 498 34 504 70L510 118V150Z" fill="url(#${u}p)"/><path d="M14 104H509L510 118V126H14Z" style="fill:var(--b)" opacity=".9"/><rect x="26" y="26" width="404" height="44" rx="8" fill="#0d0b16"/><g fill="#ffe9ae" opacity=".92"><rect x="34" y="32" width="50" height="32" rx="5"/><rect x="92" y="32" width="50" height="32" rx="5"/><rect x="150" y="32" width="50" height="32" rx="5"/></g><rect x="208" y="31" width="214" height="34" rx="4" fill="#06040c"/><g class="tw">${Array.from({ length: 21 }, (_, i) => `<rect x="${213 + i * 10}" y="${60 - (6 + ((i * 7) % 21))}" width="6" height="${6 + ((i * 7) % 21)}" style="fill:var(--${"abc"[i % 3]})"/>`).join("")}</g><path d="M440 26H456C476 26 484 44 490 74H440Z" fill="url(#${u}g)"/><g transform="translate(120 92)" style="fill:#fff"><path d="M0 12C-19 -3 -13 -16 -6 -16C-2 -16 0 -13 0 -11C0 -13 2 -16 6 -16C13 -16 19 -3 0 12Z"/></g><circle cx="500" cy="134" r="7" fill="#fff8d8"/><rect x="16" y="130" width="10" height="12" rx="3" fill="#ff3b4d"/>${wheelArt(108, 152, 27, "#d9dee8")}${wheelArt(404, 152, 27, "#d9dee8")}</svg>`;
    },
    y: (o) => (v) => o * 0.64 + Math.sin(v / 900) * o * 0.012,
    k: [3.7, 0.92, 7.4, 2.3],
    deco: (g, c) => roadArt(g, c * 1.2, { base: "#15141d", edge: "#6a6570", dash: "#ffe9b0", op: 0.7, d: "60 46" }),
  },
  scooter5: {
    n: "Scooter",
    land: "cherry5",
    g: "kpop indie pop lofi",
    m: "sweet summer chill uplifting romantic dreamy nostalgic",
    e: [0.1, 0.7],
    no: "metal hiphop bass",
    kc: 1,
    art: () => {
      let u = "vk" + ++artId;
      return `<svg viewBox="0 0 300 220">${paint(u)}<ellipse cx="150" cy="212" rx="118" ry="6" fill="#000" opacity=".35"/><polygon class="beam" points="246,96 430,66 430,176 246,116" fill="url(#${u}b)"/><path d="M58 150C40 150 34 120 60 116L126 112C134 112 138 118 140 128L150 160H196L214 100C218 88 226 82 236 82L244 88C240 104 232 150 226 168C222 178 214 182 204 182H112C108 164 88 150 58 150Z" style="fill:var(--car,var(--a))"/><path d="M58 150C40 150 34 120 60 116L126 112C134 112 138 118 140 128L150 160H196L214 100C218 88 226 82 236 82L244 88C240 104 232 150 226 168C222 178 214 182 204 182H112C108 164 88 150 58 150Z" fill="url(#${u}p)"/><path d="M52 112C60 100 120 98 134 108L130 116H56Z" fill="#3a2230"/><path d="M236 86L226 62M214 60L242 56" stroke="#dfe4ec" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="244" cy="96" r="10" fill="#fff8d8"/><rect x="26" y="82" width="40" height="32" rx="6" style="fill:var(--b)"/><path d="M46 91C39 86 41 80 44 80C46 80 46 82 46 82C46 82 46 80 48 80C51 80 53 86 46 91Z" transform="translate(0 12)" fill="#fff"/><g><path d="M92 104L98 56C100 42 126 42 130 58L136 100L176 118L190 158" fill="none" stroke="#2b2038" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 58L164 78L220 66" fill="none" stroke="#fff3e2" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M96 98L100 54C102 40 128 40 132 56L136 98Z" fill="#fff3e2"/><circle cx="118" cy="24" r="21" style="fill:var(--c)"/><path d="M118 24H141C141 34 134 42 126 44H112Z" fill="#2b2038"/><path class="scarf" d="M102 46C80 44 66 54 46 48C60 60 78 60 104 58Z" style="fill:var(--b)"/></g>${wheelArt(78, 180, 28, "#e8ecf4")}${wheelArt(222, 180, 28, "#e8ecf4")}</svg>`;
    },
    y: (o) => (v) => o * 0.63 + Math.sin(v / 700) * o * 0.05,
    k: [1.9, 0.76, 3.4, 2.6],
    deco: (g, c) => roadArt(g, c, { base: "#3a3440", edge: "#ffd1e2", dash: "#fff", op: 0.75, d: "40 40" }),
  },
});
Object.assign(RideTag, { tourbus: Rides.tourbus, scooter5: Rides.scooter5 });

// ---------- landscapes ----------
Object.assign(Lands, {
  seoul5: {
    n: "River city",
    g: "kpop pop rnb synth edm",
    m: "midnight party nostalgic romantic lonely groove euphoric uplifting",
    e: [0.1, 0.9],
    kc: 1,
    make: () => ({
      sky: `linear-gradient(#070718 0%, ${inkMix("b", 34, "#10122e")} 52%, ${inkMix("a", 48, "#3a1840")} 86%, #0c0a1a 100%)`,
      back: gx(
        `<defs>${glowArt("slA", "var(--a)", 0.5)}</defs>${starsArt(70, 311, 420)}<ellipse cx="900" cy="720" rx="1000" ry="240" fill="url(#slA)"/>${svgPath("M560 720C760 700 900 560 1040 548C1180 540 1300 690 1600 712V760H560Z", inkMix("b", 18, "#0b0d20"))}<g transform="translate(1046 0)"><path d="M-7 552L-3 260H3L7 552Z" style="fill:var(--a)"/><path d="M-26 420H26L18 452H-18Z" fill="#f4efe0"/><rect x="-20" y="404" width="40" height="14" rx="5" fill="#d9d2c0"/><path d="M0 262V190" stroke="#dfe4ee" stroke-width="3"/><circle class="tw" cx="0" cy="188" r="6" fill="#ff4d4d"/></g>`,
      ),
      layers: [
        [0.05, gx(skylineArt(720, 70, 260, 313, inkMix("b", 14, "#0b0c1c"), inkMix("c", 50, "#ffe0a8"), 0.26))],
        [
          0.16,
          gx(
            `${svgPath("M0 720H1600V900H0Z", inkMix("b", 24, "#0a1024"))}<g stroke-linecap="round">${Array.from({ length: 34 }, (_, i) => `<path class="tw" style="stroke:var(--${"abc"[i % 3]});animation-delay:${-(i % 7) * 0.5}s" d="M${(i * 211) % 1580} ${740 + ((i * 37) % 130)}h${26 + ((i * 17) % 60)}" stroke-width="3" opacity=".5"/>`).join("")}</g><path d="M0 690H1600" stroke="#262a44" stroke-width="16"/><path d="M0 682H1600" stroke="#ffe9b0" stroke-width="2" opacity=".7"/>${[100, 500, 900, 1300].map((x) => `<path d="M${x} 690V470M${x + 40} 690V470M${x - 4} 500H${x + 44}" stroke="#3a4066" stroke-width="9"/><path d="M${x + 20} 474L${x - 180} 688M${x + 20} 474L${x + 220} 688M${x + 20} 474L${x - 110} 688M${x + 20} 474L${x + 150} 688" stroke="#8fa0d8" stroke-width="2" opacity=".7"/><circle class="tw" cx="${x + 20}" cy="466" r="5" style="fill:var(--c)"/>`).join("")}`,
          ),
        ],
        [
          0.42,
          gx(
            [140, 540, 940, 1340]
              .map(
                (x) =>
                  `<path d="M${x} 870V560C${x} 536 ${x + 18} 526 ${x + 44} 526" fill="none" stroke="#14151f" stroke-width="8"/><circle cx="${x + 50}" cy="530" r="34" fill="#ffe9b0" opacity=".16"/><circle cx="${x + 50}" cy="530" r="8" fill="#fff3cf"/>`,
              )
              .join("") + svgPath("M0 850H1600V900H0Z", "#0c0b14"),
          ),
        ],
      ],
    }),
  },
  hanok5: {
    n: "Hanok village",
    g: "kpop folk classic indie",
    m: "nostalgic serene romantic anthem melancholy sweet dreamy",
    e: [0, 0.65],
    kc: 1,
    make: () => {
      let roof = (x, y, w, f, wall, lit) =>
        `<path d="M${x + w * 0.1} ${y}H${x + w * 0.9}V${y + w * 0.3}H${x + w * 0.1}Z" fill="${wall}"/>${[0.18, 0.4, 0.62].map((q, i) => `<g><rect x="${x + w * q}" y="${y + w * 0.06}" width="${w * 0.17}" height="${w * 0.17}" fill="${(i + Math.round(x / 90)) % 3 ? lit : "#4a3626"}"/><path d="M${x + w * (q + 0.057)} ${y + w * 0.06}v${w * 0.17}m${w * 0.057} ${-w * 0.17}v${w * 0.17}M${x + w * q} ${y + w * 0.117}h${w * 0.17}m0 ${w * 0.057}h${-w * 0.17}" stroke="#3a2618" stroke-width="2.4"/></g>`).join("")}<path d="M${x - w * 0.09} ${y - w * 0.02}C${x + w * 0.05} ${y + w * 0.06} ${x + w * 0.95} ${y + w * 0.06} ${x + w * 1.09} ${y - w * 0.02}C${x + w * 0.98} ${y - w * 0.04} ${x + w * 0.88} ${y - w * 0.16} ${x + w * 0.82} ${y - w * 0.27}C${x + w * 0.7} ${y - w * 0.235} ${x + w * 0.3} ${y - w * 0.235} ${x + w * 0.18} ${y - w * 0.27}C${x + w * 0.12} ${y - w * 0.16} ${x + w * 0.02} ${y - w * 0.04} ${x - w * 0.09} ${y - w * 0.02}Z" style="fill:${f}"/><path d="M${x + w * 0.18} ${y - w * 0.27}C${x + w * 0.3} ${y - w * 0.235} ${x + w * 0.7} ${y - w * 0.235} ${x + w * 0.82} ${y - w * 0.27}" fill="none" stroke="#0a0c14" stroke-width="${w * 0.026}"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${x + w * (0.22 + i * 0.056)} ${y - w * 0.235}Q${x + w * (0.13 + i * 0.074)} ${y - w * 0.12} ${x + w * (0.02 + i * 0.096)} ${y + w * 0.012}" fill="none" stroke="#0a0c14" stroke-opacity=".45" stroke-width="2"/>`).join("")}`;
      return {
        sky: `linear-gradient(#1a1636 0%, ${inkMix("b", 40, "#4a3a6a")} 45%, ${inkMix("a", 55, "#ffb08a")} 82%, #ffd9b0 100%)`,
        back: gx(
          `<circle cx="1180" cy="250" r="104" fill="#fff6df" opacity=".94"/><circle cx="1180" cy="250" r="170" fill="#fff6df" opacity=".12"/>${svgPath("M0 640C200 520 360 560 520 470C700 380 860 560 1040 520C1240 470 1380 560 1600 520V900H0Z", inkMix("b", 34, "#3a3458"))}${svgPath("M0 720C260 620 460 690 700 630C940 580 1180 690 1600 640V900H0Z", inkMix("b", 24, "#282642"))}`,
        ),
        layers: [
          [
            0.1,
            gx(
              [20, 340, 700, 1040, 1330]
                .map((x, i) => roof(x, 690 - (i % 2) * 26, 240, inkMix("b", 12, "#2a2c40"), "#6a5a50", "#ffd79a"))
                .join(""),
            ),
          ],
          [
            0.26,
            gx(
              [120, 560, 980, 1340]
                .map((x, i) => roof(x, 790 - (i % 2) * 14, 300, inkMix("b", 8, "#1c1e2c"), "#8a7664", "#ffe2a8"))
                .join("") +
                treeArt(80, 860, 1.6, inkMix("a", 60, "#ff9ec2")) +
                treeArt(900, 870, 1.8, inkMix("a", 60, "#ff9ec2")),
            ),
          ],
          [
            0.5,
            gx(
              svgPath("M0 830H1600V900H0Z", "#4a4038") +
                `<path d="M0 826H1600" stroke="#1c1a20" stroke-width="14"/>` +
                Array.from({ length: 27 }, (_, i) => `<rect x="${i * 60 + 6}" y="844" width="46" height="24" rx="8" fill="#6a5c50"/>`).join(
                  "",
                ) +
                [300, 860, 1420]
                  .map(
                    (x) =>
                      `<path d="M${x} 826V700" stroke="#2a1c14" stroke-width="7"/><g class="tw"><ellipse cx="${x}" cy="690" rx="21" ry="26" style="fill:var(--a)"/><path d="M${x - 15} 668H${x + 15}M${x - 15} 712H${x + 15}" stroke="#2a1c14" stroke-width="5"/></g>`,
                  )
                  .join(""),
            ),
          ],
        ],
      };
    },
  },
  cherry5: {
    n: "Blossom road",
    g: "kpop indie pop folk",
    m: "sweet romantic uplifting dreamy nostalgic chill summer",
    e: [0.05, 0.7],
    kc: 1,
    make: () => {
      let r = seeded(331),
        tree = (x, y, s) =>
          `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0C-6 -60 -20 -90 -40 -128M6 0C6 -70 16 -96 44 -134M-2 -60C0 -100 2 -120 0 -160" stroke="#4a2c2a" stroke-width="13" fill="none" stroke-linecap="round"/>${[
            [-48, -150, 52],
            [44, -156, 56],
            [0, -190, 62],
            [-86, -118, 38],
            [88, -120, 40],
            [-26, -118, 44],
            [26, -122, 42],
          ]
            .map(
              ([a, b, q], i) =>
                `<circle cx="${a}" cy="${b}" r="${q}" style="fill:${inkMix("a", 26 + (i % 3) * 12, i % 2 ? "#ffd3e2" : "#ffb8d0")}"/>`,
            )
            .join(
              "",
            )}${Array.from({ length: 26 }, () => `<circle cx="${(r() * 220 - 110).toFixed(0)}" cy="${(-90 - r() * 150).toFixed(0)}" r="${(3 + r() * 5).toFixed(1)}" fill="#fff" opacity=".7"/>`).join("")}</g>`;
      return {
        sky: `linear-gradient(${inkMix("b", 40, "#8fd0ff")} 0%, ${inkMix("b", 18, "#cfeaff")} 55%, ${inkMix("a", 22, "#ffe6ee")} 100%)`,
        back: gx(
          `<circle cx="300" cy="210" r="80" fill="#fff" opacity=".9"/>${cloudArt(520, 210, 1.5, "#fff", 0.9)}${cloudArt(1120, 150, 1.9, "#fff", 0.85)}${cloudArt(1420, 330, 1.1, "#fff", 0.8)}${svgPath("M0 700C300 600 520 650 800 600C1080 560 1300 640 1600 610V900H0Z", inkMix("b", 22, "#a8d8b8"))}`,
        ),
        layers: [
          [0.08, gx(skylineArt(730, 40, 150, 333, inkMix("b", 20, "#b8c8e0"), "#fff", 0.2))],
          [0.24, gx([60, 380, 700, 1020, 1340].map((x, i) => tree(x, 830, 0.9 + (i % 2) * 0.14)).join(""))],
          [
            0.55,
            gx(
              [180, 720, 1260].map((x) => tree(x, 900, 1.5)).join("") +
                svgPath("M0 868H1600V900H0Z", "#ffd3e2") +
                `<g fill="#fff">${Array.from({ length: 40 }, () => `<ellipse class="tw" cx="${(r() * 1600).toFixed(0)}" cy="${(300 + r() * 560).toFixed(0)}" rx="7" ry="4" opacity=".85" transform="rotate(${(r() * 60).toFixed(0)} ${(r() * 1600).toFixed(0)} 600)"/>`).join("")}</g>`,
            ),
          ],
        ],
      };
    },
  },
  stage5: {
    n: "Concert stage",
    g: "kpop pop edm",
    m: "euphoric party anthem hyper fierce flex uplifting",
    e: [0.45, 1],
    kc: 1,
    make: () => ({
      sky: `radial-gradient(circle at 50% 58%, ${inkMix("a", 56, "#2a1040")} 0%, ${inkMix("b", 26, "#0c0a20")} 46%, #04030a 100%)`,
      back: gx(
        `<rect x="430" y="170" width="740" height="420" rx="10" fill="#07060f"/>${Array.from({ length: 18 }, (_, i) => `<rect class="tw" style="fill:var(--${"abc"[i % 3]});animation-delay:${-(i % 5) * 0.4}s" x="${452 + i * 39}" y="${560 - (60 + ((i * 83) % 300))}" width="27" height="${60 + ((i * 83) % 300)}" opacity=".85"/>`).join("")}${[
          [40, 1],
          [1330, -1],
        ]
          .map(
            ([x]) =>
              `<rect x="${x}" y="220" width="230" height="330" rx="8" fill="#0a0814"/><circle class="tw" cx="${x + 115}" cy="385" r="82" style="fill:none;stroke:var(--c)" stroke-width="14"/><circle cx="${x + 115}" cy="385" r="40" style="fill:var(--a)"/>`,
          )
          .join(
            "",
          )}<path d="M0 120H1600M0 150H1600${Array.from({ length: 33 }, (_, i) => `M${i * 50} 120L${i * 50 + 25} 150L${i * 50 + 50} 120`).join("")}" stroke="#2c2a40" stroke-width="5" fill="none"/>${[160, 420, 680, 920, 1180, 1440].map((x, i) => `<g class="sweep4" style="animation-delay:${-i * 0.9}s;transform-origin:${x}px 150px"><path d="M${x - 10} 150H${x + 10}L${x + 130} 860H${x - 130}Z" style="fill:var(--${"abc"[i % 3]})" opacity=".2"/></g><circle cx="${x}" cy="156" r="12" fill="#fff"/>`).join("")}`,
      ),
      layers: [
        [
          0.1,
          gx(
            svgPath("M120 640H1480L1600 760V900H0V760Z", "#12101e") +
              `<path d="M120 640H1480" style="stroke:var(--a)" stroke-width="6"/><path d="M0 760H1600" style="stroke:var(--b)" stroke-width="4" opacity=".7"/>`,
          ),
        ],
        [
          0.34,
          gx(
            Array.from({ length: 44 }, (_, i) => {
              let x = i * 37 + 8,
                y = 850 - ((i * 53) % 44);
              return `<g class="tw" style="animation-delay:${-(i % 6) * 0.35}s"><circle cx="${x + 16}" cy="${y - 62}" r="15" style="fill:var(--${"abc"[i % 3]})" opacity=".3"/><circle cx="${x + 16}" cy="${y - 62}" r="8" fill="#fff"/></g><path d="M${x + 16} ${y - 54}L${x + 12} ${y - 14}" stroke="#d9dde8" stroke-width="4"/><path d="M${x - 12} 900C${x - 12} ${y + 8} ${x - 4} ${y} ${x + 2} ${y - 2}C${x - 10} ${y - 34} ${x + 22} ${y - 34} ${x + 12} ${y - 2}C${x + 22} ${y} ${x + 28} ${y + 10} ${x + 28} 900Z" fill="#07060d"/>`;
            }).join(""),
          ),
        ],
      ],
    }),
  },
});
