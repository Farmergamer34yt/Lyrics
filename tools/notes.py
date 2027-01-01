#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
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


def lines():
    """The lines for the terminal, when it is known where the website is."""
    owner, _, name = build.repo().partition("/")
    if not name:
        return ""
    site = f"https://{owner.lower()}.github.io/" + ("" if name.lower() == f"{owner.lower()}.github.io" else f"{name}/")
    return f"""## With one line, and without a warning

Open the terminal, paste the line for your computer, and press Enter. It gets the newest version, compares it with `SHA256SUMS.txt` and installs it.

**Mac and Linux**

```
curl -fsSL {site}install.sh | bash
```

**Windows** (Terminal or PowerShell)

```
irm {site}install.ps1 | iex
```

"""


def main():
    v = build.version()
    # (publish.py puts a few finished packages online right away, until GitHub has built all of them)
    first = "**GitHub is building all of these files once more, and a few for other systems.** The ones that are here already were built at home. In about half an hour the ones from GitHub take their place.\n\n" if "--first" in sys.argv else ""
    print(f"""{first}{new(v)}

{lines()}## Which file?

| Your computer | File |
|---|---|
| Mac (macOS 15 or newer) | `Lyrics-macOS.dmg` |
| Windows 10 or 11 | `Lyrics-Windows-setup.exe`, or `Lyrics-Windows-portable.zip` without installing |
| Ubuntu, Debian, Mint, Pop!_OS | `Lyrics-Linux-x86_64.deb` |
| Fedora, openSUSE | `Lyrics-Linux-x86_64.rpm` |
| Arch, Manjaro, EndeavourOS, CachyOS | `Lyrics-Linux-x86_64.pkg.tar.zst` |
| Another Linux | `Lyrics-Linux-x86_64.tar.gz`, unpack it and run `./install.sh` |
| Phone or tablet with Android 10 or newer | `Lyrics-Android.apk` |

`arm64` is for Linux computers with an ARM chip.

macOS and Windows warn about files from a browser when their maker is new to them. [Why that is, and where to click](docs/INSTALL.md#why-macos-and-windows-warn).""".replace("(docs/", f"({'https://github.com/' + build.repo() + '/blob/main/' if build.repo() else ''}docs/"))


if __name__ == "__main__":
    main()
