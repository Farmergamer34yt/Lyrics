// A visualizer: a picture of the sound. It comes in choruses when it fits, or always when it is picked in the settings.
// t.bands has 28 numbers from 0 to 1: the first ones are the bass, the last ones the cymbals.
return {
  draw(g, t) {
    const wide = t.W / t.bands.length;
    t.bands.forEach((loud, i) => {
      const x = i * wide + wide * 0.12;
      const floors = Math.round(2 + loud * 22);
      for (let f = 0; f < floors; f++) {
        g.globalAlpha = 0.25 + 0.75 * (f / floors);
        g.fillStyle = t.colors[(i + f) % 5 === 0 ? 2 : f % 2];
        g.fillRect(x, t.H - (f + 1) * 2.1 * t.u, wide * 0.76, 1.5 * t.u);
      }
    });
  },
};
