#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Writes ports/NOTICES.txt: the licenses of everything that becomes a part of the programs for Windows and Linux.

    python3 tools/licenses.py            (after ports/Cargo.lock has changed)
"""
import glob, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORTS = os.path.join(ROOT, "ports")
OUT = os.path.join(PORTS, "NOTICES.txt")
HEAD = """The windows of Lyrics for Windows and Linux are made with the work of others. This file lists the parts, the people who
made them, and their licenses. Everything else in the app is listed in the file NOTICES.txt of the project.

tools/licenses.py writes this file.
"""
# the part of Windows that shows the page. Microsoft hands out the small library that finds it with this license
WEBVIEW = """Copyright (C) Microsoft Corporation. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

   * Redistributions of source code must retain the above copyright
notice, this list of conditions and the following disclaimer.
   * Redistributions in binary form must reproduce the above
copyright notice, this list of conditions and the following disclaimer
in the documentation and/or other materials provided with the
distribution.
   * The name of Microsoft Corporation, or the names of its contributors
may not be used to endorse or promote products derived from this
software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE."""


def parts(target):
    """Everything that ends up in the program, without what only helps to build it."""
    r = subprocess.run(["cargo", "metadata", "--format-version", "1", "--locked", "--filter-platform", target], cwd=PORTS, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr)
    m = json.loads(r.stdout)
    nodes = {n["id"]: n for n in m["resolve"]["nodes"]}
    all_ = {p["id"]: p for p in m["packages"]}
    todo, seen = [i for i in m["workspace_members"]], set()
    while todo:
        i = todo.pop()
        if i in seen:
            continue
        seen.add(i)
        todo += [d["pkg"] for d in nodes[i]["deps"] if any(k["kind"] is None for k in d["dep_kinds"])]
    # (parts that write code while the program is built do not end up in it)
    return [all_[i] for i in seen if all_[i]["source"] and not any("proc-macro" in t["kind"] for t in all_[i]["targets"])]


def main():
    found = {}
    for t in ("x86_64-unknown-linux-gnu", "x86_64-pc-windows-gnu"):
        for p in parts(t):
            found[p["name"], p["version"]] = p
    texts, bare = {}, []
    out = [HEAD, "PARTS\n"]
    for (name, version), p in sorted(found.items()):
        folder = os.path.dirname(p["manifest_path"])
        files = [f for f in sorted(glob.glob(folder + "/*")) if re.match(r"(?i)(licen[sc]e|copying|copyright|notice|unlicense)", os.path.basename(f)) and os.path.isfile(f)]
        # when somebody may choose, the shorter license is taken
        if "MIT" in (p["license"] or ""):
            files = [f for f in files if not re.search(r"(?i)apache|unlicense|zlib|boost", os.path.basename(f))] or files
        who = ", ".join(re.sub(r"\s*<[^>]*>", "", a) for a in p["authors"])
        out.append(f"{name} {version}, {p['license'] or 'see below'}{', ' + who if who else ''}\n  {p['repository'] or p['homepage'] or 'https://crates.io/crates/' + name}")
        if not files:
            bare.append(name)
        for f in files:
            with open(f, encoding="utf-8", errors="replace") as x:
                t = "\n".join(l.rstrip() for l in x.read().strip().splitlines())
            t = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", lambda m: m.group(0), t)
            texts.setdefault(re.sub(r"\s+", " ", t), [t, []])[1].append(name)
    out.append("\n\nLICENSES\n")
    for t, names in sorted(texts.values(), key=lambda x: x[1][0]):
        out.append("=" * 100 + f"\n{', '.join(sorted(set(names)))}\n" + "=" * 100 + f"\n\n{t}\n")
    out.append("=" * 100 + "\nWebView2Loader.dll (Windows)\n" + "=" * 100 + f"\n\n{WEBVIEW}\n")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(out))
    print(f"wrote ports/NOTICES.txt: {len(found)} parts, {len(texts)} texts, {os.path.getsize(OUT) // 1024} KB")
    if bare:
        print("without a text of their own (their license is named in the list): " + ", ".join(bare))


if __name__ == "__main__":
    main()
