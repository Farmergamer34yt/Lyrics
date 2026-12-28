// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Dancers
// ---------- dancers: poses, moves and formations ----------
var Dancers = (() => {
  // hip x,y  lean  head x  left hand  right hand  left foot  right foot  elbows  knees
  let P = {
      ready: [0, -0.5, 0, 0, -0.15, -0.52, 0.15, -0.52, -0.11, 0, 0.11, 0, 1, -1],
      up: [0.02, -0.5, -0.05, 0, -0.13, -0.53, 0.2, -1.08, -0.14, 0, 0.11, 0, 1, 1],
      both: [0, -0.52, 0, 0, -0.17, -1.09, 0.17, -1.09, -0.12, 0, 0.12, 0, -1, 1],
      heart: [0, -0.51, 0, 0, -0.015, -1.07, 0.015, -1.07, -0.1, 0, 0.1, 0, -1, 1],
      cross: [0, -0.48, 0.02, 0, 0.1, -0.74, -0.1, -0.7, -0.12, 0, 0.12, 0, 1, -1],
      wide: [0, -0.48, 0, 0, -0.38, -0.8, 0.38, -0.8, -0.16, 0, 0.16, 0, 1, -1],
      disco: [0.03, -0.49, 0.06, 0.01, 0.06, -0.55, 0.27, -1.01, -0.16, 0, 0.12, 0, -1, 1],
      squat: [0, -0.35, 0, 0, -0.17, -0.38, 0.17, -0.38, -0.19, 0, 0.19, 0, 1, -1],
      hipl: [-0.055, -0.505, 0.09, 0.01, -0.1, -0.54, 0.13, -0.54, -0.1, 0, 0.11, 0, 1, -1],
      fire: [0.01, -0.49, -0.04, 0, 0.16, -0.76, 0.33, -0.8, -0.14, 0, 0.12, 0, 1, -1],
      waveu: [0.02, -0.5, 0.04, 0, -0.34, -0.93, 0.33, -0.68, -0.12, 0, 0.12, 0, -1, -1],
      clapu: [0, -0.52, 0, 0, -0.012, -1.1, 0.012, -1.1, -0.1, 0, 0.1, 0, -1, 1],
      clapl: [0, -0.47, 0.03, 0, -0.012, -0.64, 0.012, -0.64, -0.13, 0, 0.13, 0, 1, -1],
      salute: [0, -0.52, 0, 0, -0.13, -0.5, 0.075, -0.945, -0.06, 0, 0.06, 0, 1, -1],
      fheart: [0.03, -0.5, -0.09, -0.01, -0.12, -0.55, 0.17, -0.89, -0.08, 0, 0.13, 0, 1, -1],
      wings: [0, -0.52, 0, 0, -0.34, -0.97, 0.34, -0.97, -0.12, 0, 0.12, 0, -1, 1],
      wingd: [0, -0.46, 0, 0, -0.32, -0.63, 0.32, -0.63, -0.14, 0, 0.14, 0, 1, -1],
      kick: [-0.03, -0.53, -0.12, 0, -0.33, -0.82, 0.24, -0.9, -0.05, 0, 0.26, -0.24, 1, -1],
      step: [0.02, -0.51, 0.03, 0, -0.2, -0.72, 0.13, -0.5, -0.05, 0, 0.09, -0.13, 1, -1],
      lock: [0, -0.48, 0, 0, -0.25, -0.98, 0.25, -0.62, -0.14, 0, 0.14, 0, -1, -1],
      rolla: [0, -0.5, -0.2, -0.02, -0.2, -0.58, 0.16, -0.58, -0.11, 0, 0.11, 0, 1, -1],
      rollb: [0, -0.46, 0.2, 0.02, -0.12, -0.52, 0.24, -0.52, -0.11, 0, 0.11, 0, 1, -1],
      floor: [-0.02, -0.24, 0.2, 0.02, -0.25, -0.7, 0.2, -0.03, -0.22, 0, 0.17, 0, 1, -1],
      cool: [0.02, -0.52, -0.05, 0.01, 0.07, -0.76, 0.08, -0.62, -0.09, 0, 0.12, 0, 1, -1],
      hat: [0.02, -0.5, 0.05, 0, -0.17, -0.55, 0.05, -1.0, -0.1, 0, 0.14, 0, 1, 1],
      drive: [0, -0.46, 0.06, 0, 0.11, -0.7, 0.2, -0.66, -0.15, 0, 0.15, 0, 1, -1],
      shoot: [-0.02, -0.49, -0.08, 0, -0.03, -0.72, -0.31, -0.93, -0.15, 0, 0.12, 0, 1, 1],
      jump: [0, -0.58, 0, 0, -0.24, -1.05, 0.24, -1.05, -0.1, -0.09, 0.1, -0.09, -1, 1],
      bow: [0, -0.52, 0.45, 0.02, -0.02, -0.5, 0.24, -0.45, -0.06, 0, 0.06, 0, 1, -1],
      peace: [0.03, -0.51, 0.07, 0.01, -0.12, -0.55, 0.13, -0.93, -0.07, 0, 0.13, 0, 1, -1],
      end: [0.02, -0.51, -0.07, 0, -0.1, -0.55, 0.045, -0.84, -0.09, 0, 0.12, 0, 1, -1],
    },
    flip = (p) => [-p[0], p[1], -p[2], -p[3], -p[6], p[7], -p[4], p[5], -p[10], p[11], -p[8], p[9], -p[13], -p[12]],
    get = (k) => (k[0] === "~" ? flip(P[k.slice(1)]) : P[k]),
    // a move is four or eight beats, one pose on each; "~" is the mirror image
    MV = [
      "up ready ~up ready",
      "cross wide cross both",
      "hipl ~hipl hipl ~hipl",
      "disco ~disco disco clapl",
      "waveu ~waveu waveu ~waveu",
      "heart ready ~heart hipl",
      "fire ~fire fire squat",
      "rolla rollb rolla rollb",
      "step ~step step ~step",
      "lock ~lock lock ~lock",
      "wings wingd wings wingd",
      "clapl clapu clapl clapu",
      "kick ready ~kick ready",
      "squat both squat cross",
      "salute ready ~salute wide",
      "fheart ~fheart fheart peace",
      "drive ~drive drive ~drive",
      "hat ~hat hat end",
      "shoot ready ~shoot ready",
      "cool ~cool cool jump",
      "floor squat both ready",
      "jump squat jump wide",
      "bow ready up ~up",
      "peace ~peace peace heart",
    ].map((l) => l.split(" ")),
    // how the group stands: x -1..1, z 0 back .. 1 front, the first one is the center
    FORM = {
      v: [
        [0, 1],
        [-0.36, 0.72],
        [0.36, 0.72],
        [-0.7, 0.42],
        [0.7, 0.42],
        [-1, 0.12],
        [1, 0.12],
        [0, 0.2],
        [0.35, 0],
      ],
      line: [
        [0, 0.6],
        [-0.33, 0.6],
        [0.33, 0.6],
        [-0.66, 0.6],
        [0.66, 0.6],
        [-1, 0.6],
        [1, 0.6],
        [-0.5, 0],
        [0.5, 0],
      ],
      diamond: [
        [0, 1],
        [-0.45, 0.55],
        [0.45, 0.55],
        [0, 0.2],
        [-0.9, 0.3],
        [0.9, 0.3],
        [-0.45, 0],
        [0.45, 0],
        [0, 0.6],
      ],
      rows: [
        [0, 0.95],
        [-0.5, 0.95],
        [0.5, 0.95],
        [-0.25, 0.25],
        [0.25, 0.25],
        [-0.78, 0.25],
        [0.78, 0.25],
        [-1.05, 0.9],
        [1.05, 0.9],
      ],
      slant: [
        [-0.1, 0.62],
        [-0.5, 0.85],
        [0.28, 0.42],
        [-0.9, 1],
        [0.62, 0.22],
        [1, 0.05],
        [0.8, 0.75],
        [-0.4, 0.2],
        [0.45, 0.9],
      ],
      arc: [
        [0, 0.2],
        [-0.42, 0.36],
        [0.42, 0.36],
        [-0.78, 0.68],
        [0.78, 0.68],
        [-1.02, 1],
        [1.02, 1],
        [-0.2, 0],
        [0.2, 0],
      ],
      pair: [
        [-0.24, 0.95],
        [0.24, 0.95],
        [-0.66, 0.5],
        [0.66, 0.5],
        [-1, 0.9],
        [1, 0.9],
        [0, 0.2],
        [-0.4, 0.05],
        [0.4, 0.05],
      ],
    },
    FK = Object.keys(FORM),
    mix = (a, b, k) => a.map((v, i) => (i > 11 ? (k > 0.5 ? b[i] : v) : v + (b[i] - v) * k)),
    // everyone hits the pose on the beat and holds it
    snap = (x) => 1 - Math.pow(1 - Math.min(1, x), 3),
    rnd = (n) => {
      let x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
      return x - Math.floor(x);
    },
    pose = (p, over) =>
      Object.assign(
        {
          hip: [p[0], p[1]],
          lean: p[2],
          head: [p[3], 0],
          hands: [
            [p[4], p[5]],
            [p[6], p[7]],
          ],
          feet: [
            [p[8], p[9]],
            [p[10], p[11]],
          ],
          el: [p[12], p[13]],
          kn: [1, -1],
        },
        over,
      ),
    // the pose of dancer i at a beat. lag makes a wave go through the group
    at = (seed, beat, i, o = {}) => {
      let b = beat - (o.lag || 0) * i,
        n = Math.floor(b),
        bar = Math.floor(n / 4),
        pick = (q) =>
          MV[
            (o.only
              ? o.only[Math.floor(rnd(seed + q * 3.7) * o.only.length)]
              : Math.floor(rnd(seed + Math.floor(q / 2) * 5.3 + (q % 2) * 1.9) * MV.length)) % MV.length
          ],
        key = (m) => {
          let q = Math.floor(m / 4),
            l = pick(q),
            k = l[((m % 4) + 4) % 4],
            odd = o.mirror && i % 2;
          return get(odd ? (k[0] === "~" ? k.slice(1) : "~" + k) : k);
        },
        k = snap((b - n) * (o.soft ? 1.15 : 2.5)),
        p = mix(key(n - 1), key(n), k);
      p[1] += 0.012 * Math.sin((b - n) * Math.PI);
      return { p, bar, n, k };
    },
    // where dancer i stands; a new formation every eight beats
    spot = (seed, beat, i, count) => {
      let q = beat / 8,
        n = Math.floor(q),
        f = (m) => FORM[FK[Math.floor(rnd(seed + m * 2.3) * FK.length)]][i % 9],
        a = f(n - 1),
        b = f(n),
        k = Math.min(1, (q - n) * 4);
      k = k * k * (3 - 2 * k);
      return {
        x: (a[0] + (b[0] - a[0]) * k) * (count < 5 ? 0.8 : 1),
        z: a[1] + (b[1] - a[1]) * k,
        move: k < 1 && Math.abs(b[0] - a[0]) > 0.05 ? b[0] - a[0] : 0,
      };
    };
  return { P, MV, FORM, at, spot, pose, rnd, get };
})();
