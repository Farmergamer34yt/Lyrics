#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Writes the two lists of the guide: docs/names.md (every name that mods and settings can use, taken from the running app)
and docs/parts.md (every part of the app that a mod can change, taken from the source).

    python3 build.py && python3 tools/names.py       (needs playwright, like the tests)
    python3 tools/names.py --parts                   only docs/parts.md, which needs no browser
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, "tests")]
sys.dont_write_bytecode = True
import build


ASK = """async () => {
  const M = window.__in.Mods;
  await M.born('names', M.start_(['code'], 'Names'));
  await new Promise((r) => setTimeout(r, 600));
  const L = M.find('names').api, P = L.parts, out = { choices: {}, sliders: {}, effects: {}, moves: {} };
  for (const k of Object.keys(P.Names.KEYS)) {
    const own = P.Names.KEYS[k], s = P.SLIDERS.find((x) => x[0] === own);
    if (s) out.sliders[k] = [s[2], s[3]];
    else out.choices[k] = L.choices(k).filter((n) => !/^\\u2014|^-$/.test(n));
  }
  const words = (k) => (P.EffectWords[k] || P.NewWords[k] || P.StageWords[k] || '').split(' ').filter((w) => /^[a-z]/.test(w));
  for (const k of Object.keys(P.EffectParts)) if (P.EffectParts[k].fx || P.EffectParts[k].prop) {
    const n = P.niceName(k); out.effects[n] = [...new Set([...(out.effects[n] || []), ...words(k)])].sort((a, b) => (a < b ? -1 : 1));
  }
  for (const k of Object.keys(P.Moves)) out.moves[P.niceName(k)] = String(P.Moves[k].w || "").split(/[,\\s]+/).filter(Boolean);
  out.stores = P.GenreList ? Object.fromEntries(P.GenreList.map((g) => [P.Genres[g].name || P.Genres[g].n || g, g])) : {};
  return out;
}"""


TITLES = {
    "background": ("Backgrounds", "`background` in settings, songs and `without`"),
    "lettering": ("Letterings", "`lettering`"),
    "entrance": ("How words come in", "`entrance`"),
    "motion": ("How they move while they stand", "`motion`"),
    "exit": ("How they leave", "`exit`"),
    "transitions": ("One line into the next", "`transitions`. The first ones say how often"),
    "theme": ("Themes for the words", "`theme`"),
    "ride": ("Rides", "`ride`"),
    "colors": ("Colors", "`colors`"),
    "mood": ("Moods", "`mood`, and `moods` when something should fit a mood"),
    "genre": ("Kinds of music", "`genre`"),
    "visualizer": ("Pictures of the sound", "`visualizer`"),
    "font": ("Typefaces", "`font`"),
}


def names_page(got):
    out = [
        "# Lists of names",
        "",
        "These are the names that settings, mods and songs use. They are the same ones that you see in the menu, and it does not matter how you write them: `Lava lamp`, `lava lamp` and `lavalamp` are the same. Mods can add more.",
        "",
        "The lists are taken from the app by `tools/names.py`.",
        "",
    ]
    c = got["choices"]
    for k, (title, how) in TITLES.items():
        out += [f"## {title}", "", how + ".", "", ", ".join(c[k]), ""]
    out += ["For `genres` in a mod there are short names:", "", ", ".join(f"`{v}` ({k})" for k, v in got["stores"].items()), ""]
    out += ["## Other settings", "", "| Name | Choices |", "|---|---|"]
    out += [f"| `{k}` | {', '.join(v)} |" for k, v in c.items() if k not in TITLES]
    out += [f"| `{k}` | a number from {a} to {b} |" for k, (a, b) in got["sliders"].items()]
    out += ["", "## Effects", "", "`effect` in the words of a mod, `effects` of a kind of music, and `Lyrics.fire(\"Confetti\")`. The words next to an effect set it off in the show.", "", "| Effect | Words |", "|---|---|"]
    out += [f"| {k} | {', '.join(v)} |" for k, v in sorted(got["effects"].items(), key=lambda x: x[0].lower())]
    out += ["", "## Moves of a single word", "", "Those without words come on the beat when they suit the music.", "", "| Move | Words |", "|---|---|"]
    out += [f"| {k} | {', '.join(v)} |" for k, v in sorted(got["moves"].items(), key=lambda x: x[0].lower())]
    return "\n".join(out) + "\n"


def parts_page():
    out = [
        "# Parts of the app",
        "",
        "Every name below is a part of the app that a mod can look at with `Lyrics.parts.Name` and change with `Lyrics.change(\"Name.field\", value)` or `Lyrics.wrap(\"name\", f)`. [Change anything](MODDING.md#change-anything) shows how. The file next to it is in `src/`.",
        "",
        "These parts are the inside of the app, so a new version can move them. What is in [the reference](REFERENCE.md) stays.",
        "",
        "The list is taken from the source by `tools/names.py`.",
        "",
    ]
    folders, seen = {}, set()
    for n in build.parts():
        if build.HIDDEN.match(n):
            continue
        text = build.read(os.path.join(ROOT, "src", n))
        found = [x for x in re.findall(r"^(?:var|const|let) (\w+)\b", text, flags=re.M) if not (x in seen or seen.add(x))]
        if not found:
            continue
        folder, file = n.split("/", 1)
        text = text.replace(build.CREDIT + "\n", "", 1)
        first = text.lstrip().split("\n", 1)[0]
        about = first.lstrip("/ ").replace("|", "\\|").strip() if first.startswith("//") else ""
        folders.setdefault(folder, []).append(f"| `{file}` | {about} | {', '.join(f'`{x}`' for x in found)} |")
    for folder in sorted(folders):
        out += [f"## src/{folder}", "", "| File | What it is | Names |", "|---|---|---|", *folders[folder], ""]
    out.pop()
    return "\n".join(out) + "\n"


def put(name, text):
    with open(os.path.join(ROOT, "docs", name), "w", encoding="utf-8") as f:
        f.write(text)
    print(f"wrote docs/{name}, {len(text) // 1024} KB")


def old():
    """What is out of date, as far as it can be seen without a browser."""
    path = os.path.join(ROOT, "docs", "parts.md")
    same = os.path.exists(path) and build.read(path) == parts_page()
    return [] if same else ["docs/parts.md is out of date: python3 tools/names.py --parts writes it again"]


def main():
    put("parts.md", parts_page())
    if "--parts" in sys.argv:
        return
    import check
    from playwright.sync_api import sync_playwright

    with sync_playwright() as play:
        p = check.Page(play)
        got = p.do(ASK)
        p.browser.close()
    put("names.md", names_page(got))


if __name__ == "__main__":
    main()
