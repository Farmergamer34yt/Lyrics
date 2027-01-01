// Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
// A year of music: every day as a square, records, the time of the day, and badges. Made from what app/numbers.js has counted
var Year = {
  // the day n days before another one. (A day can have 23 or 25 hours, so it goes by the calendar)
  back(n, from = new Date()) {
    return new Date(from.getFullYear(), from.getMonth(), from.getDate() - n, 12);
  },
  // 53 weeks that end today, as [day, seconds, songs], and the records in them
  sum(a = Numbers.all || Numbers.load(), today = new Date()) {
    let n = 52 * 7 + today.getDay() + 1,
      days = Array.from({ length: n }, (_, i) => {
        let k = Numbers.day(Year.back(n - 1 - i, today)),
          d = a.d[k] || [0, 0];
        return [k, d[0], d[1]];
      }),
      run = 0,
      longest = 0,
      best = ["", 0, 0];
    days.forEach((d) => {
      run = d[1] > 0 ? run + 1 : 0;
      longest = Math.max(longest, run);
      d[1] > best[1] && (best = d);
    });
    let on = days.filter((d) => d[1] > 0),
      hours = Array.from({ length: 24 }, (_, i) => (a.h && a.h[i]) || 0),
      top = Math.max(...hours);
    return { days, longest, best, on: on.length, mean: on.reduce((s, d) => s + d[1], 0) / Math.max(1, on.length), hours, hour: top ? hours.indexOf(top) : -1 };
  },
  // how dark a square is, 0 to 4, against the days of this person
  shade: (v, s) => (v < 1 ? 0 : v < s.mean * 0.4 ? 1 : v < s.mean * 0.9 ? 2 : v < s.mean * 1.6 ? 3 : 4),
  clock: (h) => new Date(2000, 0, 1, h).toLocaleTimeString("en-US", { hour: "numeric" }),
  date: (k) => new Date(k + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric" }),
  // [name, what for, how far, how far it has to be]
  badges(s = Numbers.sum(), y = Year.sum()) {
    let same = Math.max(0, ...s.songs.map((x) => x[2])),
      late = y.hours.slice(0, 5).reduce((a, b) => a + b, 0);
    return [
      ["First song", "Hear one song", s.plays, 1],
      ["Full album", "Hear 12 songs", s.plays, 12],
      ["Record shop", "Hear 500 songs", s.plays, 500],
      ["On repeat", "The same song 20 times", same, 20],
      ["Open ears", "25 different artists", s.artists.length, 25],
      ["A good week", "Seven days in a row", y.longest, 7],
      ["Every day", "30 days in a row", y.longest, 30],
      ["Long evening", "Three hours in one day", y.best[1] / 3600, 3],
      ["Night owl", "Two hours after midnight", late / 3600, 2],
      ["A hundred hours", "100 hours with Lyrics", s.time / 3600, 100],
    ];
  },
  section() {
    let y = Year.sum(),
      all = Year.badges(Numbers.sum(), y),
      got = all.filter((b) => b[2] >= b[3]),
      fact = (v, t) => H("div", {}, H("b", {}, v), H("span", {}, t)),
      months = [];
    y.days.forEach(([k], i) => {
      if (k.endsWith("-01") && i > 6 && i < y.days.length - 14)
        months.push(H("span", { style: { gridColumn: Math.floor(i / 7) + 1 } }, new Date(k + "T12:00").toLocaleDateString("en-US", { month: "short" })));
    });
    return H(
      "div.num82.yr79",
      {},
      H("h3", {}, "A year of music"),
      H(
        "div.yr79-s",
        { tabIndex: 0, role: "img", "aria-label": `${y.on} days with music in the last year` },
        H("div.yr79-m", {}, months),
        H(
          "div.yr79-d",
          {},
          y.days.map(([k, v, n]) =>
            H("i", { class: "s" + Year.shade(v, y), title: `${Year.date(k)}: ${v ? `${Numbers.long(v)}, ${n} ${n === 1 ? "song" : "songs"}` : "nothing"}` }),
          ),
        ),
      ),
      H(
        "div.num82-f",
        {},
        fact(String(y.on), y.on === 1 ? "day with music" : "days with music"),
        fact(String(y.longest), "days in a row at most"),
        y.best[1] > 0 && fact(Numbers.long(y.best[1]), "on " + Year.date(y.best[0])),
        y.hour >= 0 && fact(Year.clock(y.hour), "is your hour"),
      ),
      H(
        "ul.yr79-b",
        { "aria-label": "Badges" },
        all.map((b) => {
          let has = b[2] >= b[3];
          return H(
            "li" + (has ? ".on" : ""),
            {},
            H("b", {}, b[0]),
            H("span", {}, b[1]),
            has ? H("em", {}, "Done") : H("i", { title: `${Math.floor((100 * b[2]) / b[3])}%` }, H("u", { style: { width: Math.min(100, (100 * b[2]) / b[3]) + "%" } })),
          );
        }),
      ),
      H("div.row4", {}, H("small", {}, `${got.length} of ${all.length} badges`), button("Save as a table (.csv)", Year.save)),
    );
  },
  // a cell of a table. (A title that begins with = or + would be a formula in Excel)
  cell(v) {
    v = String(v ?? "");
    typeof v === "string" && /^[=+\-@\t\r]/.test(v) && (v = "'" + v);
    return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  },
  csv: (songs) =>
    "\ufeff" +
    [["Title", "Artist", "Times heard", "Minutes", "Last heard"]]
      .concat(songs.map((x) => [x[0], x[1], x[2], (x[3] / 60).toFixed(1), x[5] ? Numbers.day(x[5]) : ""]))
      .map((r) => r.map(Year.cell).join(","))
      .join("\r\n") +
    "\r\n",
  async save() {
    try {
      let said = await Packs.give(new Blob([Year.csv(Numbers.sum().songs)], { type: "text/csv" }), `My music ${Numbers.day()}`, ".csv", "text/csv");
      said && toast(said);
    } catch (e) {
      toast(e.message);
    }
  },
};
