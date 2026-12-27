// A shader works out the color of every point of the picture, many times a second, on the graphics card.
// It needs one function: vec3 S(vec2 u). u is the place on the screen, 0 in the middle and 1 at the top.
//
//   T           seconds, for everything that moves
//   B           1 on the beat, then falling to 0
//   L           how loud the bass is, 0 to 1        E          how much is going on, 0 to 1
//   a, b, c     the three colors of the song        pal(x)     any color between them, x from 0 to 1
//   eq(x)       the sound: x from 0 (low) to 1 (high) gives how loud it is there
//   ns(p)       soft noise, 0 to 1                  fb(p)      the same with more detail, like clouds
//   rt(x)       turns: rt(.5) * u                   R          the size of the window
//
// Every number needs a point: 2. and not 2
vec3 S(vec2 u) {
  float y = u.y + .18 * sin(u.x * 2.4 + T * .7) + .07 * sin(u.x * 6. - T * 1.3);
  float row = y * 3. - T * .25;
  float edge = fract(row);
  vec3 color = pal(floor(mod(row, 6.)) / 6.);
  color *= .5 + .35 * smoothstep(0., .08, edge) * smoothstep(1., .9, edge);
  color += .12 * B * c;
  return color * (1. - .3 * dot(u * .55, u * .55));
}
