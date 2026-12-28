#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Writes docs/EVERYTHING.md: all guides in one file, for reading, searching and printing.

    python3 tools/everything.py            writes it again. Do this after changing a guide
    python3 tools/everything.py --check    only says whether it is up to date
"""
import os, posixpath, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, "tools")]
sys.dont_write_bytecode = True
import build
import site_guides as site

FILE = "docs/EVERYTHING.md"
LINK = re.compile(r"(\]\()([^)\s]+)(\))")


def lines_of(text):
    """(line, is it code) for every line."""
    code = False
    for l in text.replace("\r", "").rstrip().split("\n"):
        fence = l.lstrip().startswith("```")
        yield l, code or fence
        code = code != fence


class Slugs:
    """The names that GitHub gives to headings: the second one that is called the same gets a -1."""

    def __init__(self):
        self.seen = {}

    def __call__(self, title):
        s = site.slug(title)
        n = self.seen.get(s)
        self.seen[s] = 0 if n is None else n + 1
        return s if n is None else f"{s}-{n + 1}"


def page():
    guides = site.GUIDES
    whole, place, titles = Slugs(), {}, {}
    whole("Everything on one page"), whole("Contents")
    files = [g[0] for _, l in guides for g in l if g[0] != FILE]
    for f in files:
        own = Slugs()
        for l, code in lines_of(build.read(os.path.join(ROOT, f))):
            m = not code and re.match(r"^#{1,5} (.+)$", l)
            if m:
                here, there = own(m.group(1)), whole(m.group(1))
                place[f, here] = there
                if f not in titles:
                    titles[f] = (m.group(1), there)

    def link(f, to):
        if re.match(r"^(https?:|mailto:)", to):
            return to
        path, _, mark = to.partition("#")
        full = posixpath.normpath(posixpath.join(posixpath.dirname(f), path)) if path else f
        if full in titles:
            return "#" + (place[full, mark] if mark else titles[full][1])
        if full == "docs/README.md" or full == FILE:
            return "#contents"
        if full.startswith("../"):  # a page of the project on GitHub, seen from the folder docs
            return "../../../" + re.sub(r"^(\.\./)+", "", full) + ("#" + mark if mark else "")
        return posixpath.relpath(full, "docs") + ("#" + mark if mark else "")

    out = ["# Everything on one page", "", "All guides in one file, to read from the start to the end, to print, or to search with `Ctrl F`. It is made from the single guides by `tools/everything.py`, so changes belong into those.", "", "## Contents", ""]
    for group, l in guides:
        l = [g for g in l if g[0] != FILE]
        out += [f"**{group}**", ""] + [f"- [{titles[g[0]][0]}](#{titles[g[0]][1]})" for g in l] + [""]
    for f in files:
        out += ["---", ""]
        for l, code in lines_of(build.read(os.path.join(ROOT, f))):
            if not code:
                l = re.sub(r"^(#{1,5}) ", r"#\1 ", l)
                parts = re.split(r"(`[^`]*`)", l)  # (what stands in code is no link)
                if "](" in l:
                    l = LINK.sub(lambda m: m.group(1) + link(f, m.group(2)) + m.group(3), l) if len(parts) < 2 or not any("](" in p for p in parts[1::2]) else l
            out.append(l)
        out.append("")
    return "\n".join(out).rstrip() + "\n"


def old():
    path = os.path.join(ROOT, FILE)
    return [] if os.path.exists(path) and build.read(path) == page() else [f"{FILE} is out of date: python3 tools/everything.py writes it again"]


if __name__ == "__main__":
    if "--check" in sys.argv:
        sys.exit("\n".join(old()) or 0)
    with open(os.path.join(ROOT, FILE), "w", encoding="utf-8", newline="\n") as f:
        f.write(page())
    print(f"wrote {FILE}, {os.path.getsize(os.path.join(ROOT, FILE)) // 1024} KB")
