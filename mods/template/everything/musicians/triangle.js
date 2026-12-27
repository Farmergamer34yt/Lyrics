// Somebody for the stage. Everything is measured in people: somebody who stands there is 1 high, the feet are at 0, 0,
// and up is minus. play(e) hands back how the person stands, and what is drawn in front of it.
//   e.beat  1 on the beat, then falling to 0     e.loud  how loud the music is, from 0 to 1     e.time  seconds
//   e.colors  two colors of the song             e.simple  true on slow computers: leave out what costs time
// Without a person at all: hand back  { draw(g, e) { ... } }  instead of play.
return {
  width: 0.5,
  play(e) {
    const swing = Math.sin(e.time * 6) * 0.03 * e.loud;
    return {
      wear: "coat", // "suit", "coat", "wide", "short" or "skirt"
      hair: "bun", // "short", "bob", "messy", "tail", "bun", "long", "cap" or "hat"
      pose: {
        hands: [
          [-0.16, -0.94],
          [0.1 - 0.06 * e.beat, -0.78],
        ],
        el: [-1, 1],
        tilt: swing * 2,
      },
      front(g) {
        g.lineWidth = 0.012;
        g.lineJoin = "round";
        g.strokeStyle = "#e9edf5";
        g.save();
        g.translate(-0.16, -0.94);
        g.rotate(swing);
        g.beginPath();
        g.moveTo(0, 0.04);
        g.lineTo(0.09, 0.2);
        g.lineTo(-0.09, 0.2);
        g.lineTo(-0.015, 0.066);
        g.stroke();
        g.restore();
        g.beginPath();
        g.moveTo(0.1 - 0.06 * e.beat, -0.78);
        g.lineTo(-0.06 - 0.03 * e.beat, -0.75);
        g.stroke();
      },
    };
  },
};
