// An effect: it runs for a few seconds when one of its words is sung, or when code calls Lyrics.fire("Paper stars").
// The file hands back a function that draws. g is a canvas, e is the moment:
//   e.t         seconds since it began            e.left     seconds until it is over
//   e.x, e.y    where the word stands             e.W, e.H   the size of the window
//   e.u         a hundredth of the height         e.colors   the colors of the song
//   e.random(i) a number from 0 to 1 that stays the same for the same i while the effect runs
return {
  seconds: 3,
  draw(g, e) {
    for (let i = 0; i < 26; i++) {
      const turn = i * 2.4;
      const far = (12 + 70 * e.random(i)) * e.u * (1 - Math.pow(1 - Math.min(1, e.t / 1.4), 3));
      const size = (1 + 2.4 * e.random(i + 40)) * e.u;
      g.save();
      g.globalAlpha = Math.min(1, e.left * 1.5);
      g.translate(e.x + Math.cos(turn) * far, e.y + Math.sin(turn) * far + e.t * e.t * 4 * e.u);
      g.rotate(turn + e.t * 2);
      g.fillStyle = e.colors[i % 3];
      g.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? size * 0.45 : size;
        g.lineTo(Math.cos((k * Math.PI) / 5) * r, Math.sin((k * Math.PI) / 5) * r);
      }
      g.fill();
      g.restore();
    }
  },
};
