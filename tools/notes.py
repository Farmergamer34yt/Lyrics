#!/usr/bin/env python3
"""The text for a release: what is new, from CHANGELOG.md, and which file is for whom."""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.dont_write_bytecode = True
import build


def new(version):
    text = build.read(os.path.join(ROOT, "CHANGELOG.md"))
    m = re.search(rf"^## {re.escape(version)}\b[^\n]*\n(.*?)(?=^## |\Z)", text, flags=re.M | re.S)
    return m.group(1).strip() if m else "Small improvements."


def main():
    v = build.version()
    # (publish.py puts a few finished packages online right away, until GitHub has built all of them)
    first = "**GitHub is building all of these files once more, and a few for other systems.** The ones that are here already were built at home. In about half an hour the ones from GitHub take their place.\n\n" if "--first" in sys.argv else ""
    print(f"""{first}{new(v)}

## Which file?

| Your computer | File |
|---|---|
| Mac (macOS 15 or newer) | `Lyrics-macOS.dmg` |
| Windows 10 or 11 | `Lyrics-Windows-setup.exe`, or `Lyrics-Windows-portable.zip` without installing |
| Ubuntu, Debian, Mint, Pop!_OS | `Lyrics-Linux-x86_64.deb` |
| Fedora, openSUSE | `Lyrics-Linux-x86_64.rpm` |
| Arch, Manjaro, EndeavourOS, CachyOS | `Lyrics-Linux-x86_64.pkg.tar.zst` |
| Another Linux | `Lyrics-Linux-x86_64.tar.gz`, unpack it and run `./install.sh` |

`arm64` is for Linux computers with an ARM chip.

The first time, macOS and Windows ask whether you trust the app, because it is not signed with a certificate that costs money every year. [How to open it](docs/INSTALL.md) takes two clicks.""".replace("(docs/INSTALL.md)", f"({'https://github.com/' + build.repo() + '/blob/main/' if build.repo() else ''}docs/INSTALL.md)"))


if __name__ == "__main__":
    main()
