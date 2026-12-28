#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Finished packages in dist/, and whether they still belong to the code in this folder.

The download of this project can bring packages along, so that nobody has to wait for them or needs a compiler. The file
dist/ready.json says which code they were built from. As soon as something is changed in that code they no longer count, and
everything is built anew.

    python3 tools/ready.py            says what is there
    python3 tools/ready.py --stamp    after building: these packages belong to this code
"""
import hashlib, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
NOTE = os.path.join(DIST, "ready.json")
CODE = ("src", "web", "mods", "listeners", "ports", "build.py", "VERSION", "LICENSE", "NOTICES.txt")
MADE = {"web/app.js", "web/mods.js", "web/sw.js"}  # (build.py writes these)
SKIP = {"__pycache__", "target", "node_modules", ".DS_Store", "Thumbs.db", "desktop.ini"}


def sum_of(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def code():
    """One long number for everything that a package is made of."""
    found = []
    for top in CODE:
        path = os.path.join(ROOT, top)
        if os.path.isfile(path):
            found.append(path)
        for base, dirs, names in os.walk(path):
            dirs[:] = [d for d in dirs if d not in SKIP]
            found += [os.path.join(base, n) for n in names if n not in SKIP and not n.endswith((".pyc", ".bin"))]
    names = sorted((os.path.relpath(p, ROOT).replace(os.sep, "/"), p) for p in found)
    return hashlib.sha256("".join(f"{n} {sum_of(p)}\n" for n, p in names if n not in MADE).encode()).hexdigest()


def packages():
    """The packages that can be used as they are, as {name: path}. Empty when there are none, or when the code has changed."""
    try:
        with open(NOTE, encoding="utf-8") as f:
            note = json.load(f)
        files = {n: os.path.join(DIST, n) for n in note["files"]}
        if note["code"] == code() and all(sum_of(p) == note["files"][n] for n, p in files.items()):
            return files
    except (OSError, ValueError, KeyError):
        pass
    return {}


def stamp():
    files = {n: sum_of(os.path.join(DIST, n)) for n in sorted(os.listdir(DIST)) if n.startswith("Lyrics-")}
    with open(NOTE, "w", encoding="utf-8") as f:
        json.dump({"about": "These packages were built from this code. See tools/ready.py", "code": code(), "files": files}, f, indent=1)
    return files


def add(name, repo=""):
    """A package that was just built from this code. repo: the project on GitHub that it looks for new versions in."""
    files = {n: sum_of(p) for n, p in packages().items()}  # (packages of older code no longer count)
    files[name] = sum_of(os.path.join(DIST, name))
    made = dict(made_for(), **{name: repo})
    with open(NOTE, "w", encoding="utf-8") as f:
        json.dump({"about": "These packages were built from this code. See tools/ready.py", "code": code(), "files": files, "for": made}, f, indent=1)


def made_for():
    try:
        with open(NOTE, encoding="utf-8") as f:
            return json.load(f).get("for", {})
    except (OSError, ValueError):
        return {}


if __name__ == "__main__":
    names = stamp() if "--stamp" in sys.argv else packages()
    print("\n".join(names) or "There are no finished packages for this code. python3 install.py --package makes them.")
