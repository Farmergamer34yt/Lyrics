// A background that is drawn with JavaScript. draw(g, t) is called for every picture.
//   g             a canvas to draw on. Everything the web knows about canvas works
//   t.W, t.H      its size, and t.u a hundredth of its height
//   t.time        the second of the song, t.dt the time since the last picture
//   t.beat        1 on the beat, then falling to 0      t.bass, t.level   what is heard, from 0 to 1
//   t.colors      three colors that belong to the song  t.energy          how much is going on, from 0 to 1
//   t.memory      an empty box for whatever you want to remember
const bubbles = Array.from({ length: 46 }, (_, i) => ({
  x: Lyrics.random("x" + i),
  y: Lyrics.random("y" + i),
  size: 2 + 9 * Lyrics.random("s" + i) ** 2,
  speed: 0.03 + 0.07 * Lyrics.random("v" + i),
}));

return {
  draw(g, t) {
    const sky = g.createLinearGradient(0, 0, 0, t.H);
    sky.addColorStop(0, "#12071f");
    sky.addColorStop(1, t.colors[1]);
    g.fillStyle = sky;
    g.fillRect(0, 0, t.W, t.H);

    for (const b of bubbles) {
      b.y -= b.speed * t.dt * (0.6 + t.energy * 2);
      if (b.y < -0.15) b.y = 1.15;
      const x = (b.x + 0.02 * Math.sin(t.time + b.size)) * t.W;
      const r = b.size * t.u * (1 + t.beat * 0.12);
      g.globalAlpha = 0.5;
      g.fillStyle = t.colors[0];
      g.beginPath();
      g.arc(x, b.y * t.H, r, 0, 7);
      g.fill();
      g.globalAlpha = 0.75;
      g.fillStyle = "#fff";
      g.beginPath();
      g.ellipse(x - r * 0.35, b.y * t.H - r * 0.4, r * 0.24, r * 0.14, -0.7, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  },
};
