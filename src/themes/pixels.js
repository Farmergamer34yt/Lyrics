// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Pixel figures for the two old video games
// ---------- themes: adventure game, movie, cork board, livestream ----------
// little pixel people and things, one letter for each color
var Pixels = {
  hero: [
    "....hhhh....",
    "...hhhhhh...",
    "..hhhhhhhh..",
    "..hhsssss...",
    "..hsksskk...",
    "...ssssss...",
    "....ssss....",
    "..rrttttr...",
    ".rrttttttr..",
    ".rrtttttts.w",
    ".rr.bbbb..sw",
    ".r..tttt..gg",
    ".r..tttt...g",
    "....l..l....",
    "....l..l....",
    "...kk..kk...",
  ],
  slime: [
    "......cc......",
    "....cccccc....",
    "..cccccccccc..",
    ".ccwwccccwwcc.",
    ".ccwkccccwkcc.",
    "cccccckkcccccc",
    "ccccccccccccccc".slice(0, 14),
    ".dddddddddddd.",
  ],
  heart: [".rr.rr.", "rrwrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."],
  coin: [".yyy.", "yywyy", "ywyyy", "yyyyo", ".yoo."],
  draw(g, m, x, y, pal, flip, k = 1) {
    let w = m[0].length;
    m.forEach((r, j) => {
      for (let i = 0; i < w; i++) {
        let c = pal[r[flip ? w - 1 - i : i]];
        c && ((g.fillStyle = c), g.fillRect(Math.round(x) + i * k, Math.round(y) + j * k, k, k));
      }
    });
  },
};
