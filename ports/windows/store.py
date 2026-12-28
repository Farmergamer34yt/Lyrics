# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Makes the package for the Microsoft Store out of the finished app. Runs on Windows, with the tools of Microsoft:

    python ports/windows/store.py dist/Lyrics-Windows-portable.zip     makes dist/Lyrics-Windows-store.msix
    python ports/windows/store.py ... --try                            installs it here for a try, with a name for testing

The Store signs the package by itself, so a download from there never comes with a warning. What has to be filled in stands on
the page Product identity of the Partner Center, see docs/PUBLISHING.md:

    STORE_NAME        Package/Identity/Name                      12345Someone.LyricsShow
    STORE_PUBLISHER   Package/Identity/Publisher                 CN=01234567-89AB-CDEF-0123-456789ABCDEF
    STORE_SELLER      Package/Properties/PublisherDisplayName    Someone
    STORE_TITLE       the name that you have reserved            Lyrics Show
"""
import glob, os, re, shutil, subprocess, sys, zipfile
from xml.sax.saxutils import escape

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import common


def values(trial):
    if trial:
        return dict(NAME="Lyrics.Trial", PUBLISHER="CN=Lyrics", SELLER="Lyrics", TITLE="Lyrics")
    got = {k: os.environ.get("STORE_" + k, "").strip() for k in ("NAME", "PUBLISHER", "SELLER", "TITLE")}
    got["TITLE"] = got["TITLE"] or "Lyrics"
    missing = ["STORE_" + k for k, v in got.items() if not v]
    if missing:
        sys.exit("This is missing: " + ", ".join(missing) + ". docs/PUBLISHING.md says where it stands.")
    if not re.fullmatch(r"[A-Za-z0-9.-]{3,50}", got["NAME"]) or not got["PUBLISHER"].startswith("CN="):
        sys.exit("STORE_NAME or STORE_PUBLISHER does not look like the ones from the Partner Center.")
    return got


def number(version):
    """The Store wants four numbers, and the last one belongs to it."""
    return ".".join((version.split(".") + ["0"] * 3)[:3]) + ".0"


def stage(packed, folder, v):
    with zipfile.ZipFile(packed) as z:
        z.extractall(folder)
    app = os.path.join(folder, "Lyrics")
    text = open(os.path.join(HERE, "store", "AppxManifest.xml"), encoding="utf-8").read()
    for k, x in dict(v, VERSION=number(common.version())).items():
        text = text.replace(f"@{k}@", escape(x, {'"': "&quot;"}))
    with open(os.path.join(app, "AppxManifest.xml"), "w", encoding="utf-8") as f:
        f.write(text)
    os.makedirs(os.path.join(app, "store"))
    for n in glob.glob(os.path.join(HERE, "store", "*.png")):
        shutil.copy2(n, os.path.join(app, "store"))
    return app


def makeappx():
    kits = glob.glob(os.path.join(os.environ.get("ProgramFiles(x86)", ""), "Windows Kits", "10", "bin", "10.*", "x64", "makeappx.exe"))
    if not kits:
        sys.exit("makeappx.exe was not found. It is part of the Windows SDK: winget install Microsoft.WindowsSDK.10.0.26100")
    return max(kits, key=lambda p: [int(x) for x in re.findall(r"\d+", p.split("bin")[1])[:4]])


def main():
    packed = next((a for a in sys.argv[1:] if not a.startswith("-")), os.path.join(common.DIST, "Lyrics-Windows-portable.zip"))
    trial = "--try" in sys.argv
    folder = common.fresh(os.path.join(common.DIST, "try-store" if trial else "work-store"))
    app = stage(packed, folder, values(trial))
    out = os.path.join(common.DIST, "Lyrics-Windows-store.msix")
    # (makeappx also finds what is wrong with the manifest)
    subprocess.run([makeappx(), "pack", "/o", "/d", app, "/p", out], check=True)
    if trial:
        subprocess.run(["powershell", "-NoProfile", "-Command", f"Add-AppxPackage -Register '{os.path.join(app, 'AppxManifest.xml')}'"], check=True)
        print("installed for a try. Take it away with:  Get-AppxPackage Lyrics.Trial | Remove-AppxPackage")
    else:
        shutil.rmtree(folder)
    common.done(out)


if __name__ == "__main__":
    main()
