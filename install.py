#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Installs Lyrics on the computer it runs on, for you alone. No administrator is needed.

    python3 install.py               install it. A finished package in dist/ is used, otherwise it is built from this folder
    python3 install.py --build       build it in any case
    python3 install.py --no-open     the same, but do not open the app
    python3 install.py --package     make the files for a release instead, in dist/
    python3 install.py --uninstall   take it away again (Linux; on Windows use Settings, Apps, on a Mac the bin)

What each system needs is in docs/INSTALL.md. The work is done by ports/<system>/install.py and package.py.
"""
import os, runpy, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SYSTEM = {"darwin": "macos", "win32": "windows", "linux": "linux"}.get(sys.platform)


def main():
    if sys.version_info < (3, 8):
        sys.exit("Python 3.8 or newer is needed.")
    if not SYSTEM:
        sys.exit("There is no port for this system yet. The browser version works everywhere: python3 build.py --serve")
    sys.dont_write_bytecode = True
    what = "package.py" if "--package" in sys.argv else "install.py"
    path = os.path.join(ROOT, "ports", SYSTEM, what)
    sys.path.insert(0, os.path.dirname(path))
    runpy.run_path(path, run_name="__main__")


if __name__ == "__main__":
    main()
