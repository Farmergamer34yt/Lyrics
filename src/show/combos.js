// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// Two words that meet in a line and make something bigger
// two keywords close together make something neither makes alone
var Combos = [
  [["fire", "s_dragon", "s_volcano"], ["rain", "ocean", "s_flood", "s_fish"], "steam", "Fire + Water"],
  [["fire", "s_dragon", "s_volcano"], ["snow"], "frostfire", "Fire + Ice"],
  [["hearts", "heartbreak"], ["fire", "s_dragon"], "burnheart", "Burning Love"],
  [["hearts", "s_cupid", "s_ring"], ["stars", "s_planet"], "constel", "Written in the Stars"],
  [["rain", "thunder"], ["bright", "s_sunrise"], "rainbow", "Sun + Rain"],
  [["dance"], ["notes", "s_cheers", "s_crowd", "s_laser", "stars", "bright"], "disco", "Dance Floor"],
  [["s_nuke", "s_explode", "boom", "s_meteor"], ["s_planet"], "doom", "End of the World"],
  [["rocket", "speed", "jet", "ufo"], ["stars", "s_planet", "s_hole"], "hyper", "Light Speed"],
  [["coins", "s_bills"], ["rain", "car_fancy", "crown", "s_trophy", "dance"], "goldrain", "Make It Rain"],
  [["s_wolf"], ["stars"], "wolf", "Full Moon"],
  [["s_glass"], ["hearts"], "glass", "Shattered"],
];
// what the person has discovered, kept between launches
var Finds = {
  all: [],
  got: new Set(),
  load() {
    this.all = [
      ...new Set([
        ...Object.keys(EffectWords),
        ...Object.keys(NewWords),
        ...Object.keys(Moves).map((k) => "m_" + k),
        ...Combos.map((c) => "x_" + c[2]),
        "x_echo",
        "x_count",
        "g_grunk",
        ...D2.map((d) => "v_" + d.id),
      ]),
    ].filter((k) => k !== "hey" && k !== "s_storm" && !(k.startsWith("s_") && !StageWords[k]));
    try {
      this.got = new Set(JSON.parse(localStorage.getItem("lyr_found") || "[]").filter((k) => this.all.includes(k)));
    } catch {}
    return this;
  },
  add(k, st) {
    if (this.got.has(k) || !this.all.includes(k)) return;
    (this.got.add(k), st && (st.finds = (st.finds || 0) + 1));
    try {
      localStorage.setItem("lyr_found", JSON.stringify([...this.got]));
    } catch {}
  },
};
