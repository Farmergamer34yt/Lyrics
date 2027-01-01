# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Makes the files for a release. Works on Windows and on Linux, with the same result:

    dist/Lyrics-Windows-setup.exe      the installer
    dist/Lyrics-Windows-portable.zip   the same without installing: unpack it anywhere and start Lyrics.exe

What it needs is in docs/INSTALL.md.

    --keep           also leaves the app as a folder: dist/app-windows
    --from FOLDER    packs an app that is finished, for example one that was signed in between
"""
import glob, os, shutil, subprocess, sys, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import common

TARGET = "x86_64-pc-windows-gnu"
GCC = "x86_64-w64-mingw32-gcc"


def nsis():
    """makensis, also where the installer for Windows puts it."""
    places = [os.path.join(os.environ.get(v, ""), "NSIS", "makensis.exe") for v in ("ProgramFiles(x86)", "ProgramFiles")]
    return shutil.which("makensis") or next((p for p in places if os.path.isfile(p)), None)


def ready(packs_only=False):
    windows = os.name == "nt"
    if not packs_only and not shutil.which(GCC):
        sys.exit(
            "The C compiler MinGW-w64 is needed.\n  "
            + ("winget install BrechtSanders.WinLibs.POSIX.UCRT   (then open a new window)" if windows else "sudo apt install gcc-mingw-w64-x86-64 nsis")
        )
    if not nsis():
        sys.exit("NSIS makes the installer, and it is missing.\n  " + ("winget install NSIS.NSIS" if windows else "sudo apt install nsis"))
    if not packs_only and shutil.which("rustup") and TARGET not in subprocess.run(["rustup", "target", "list", "--installed"], capture_output=True, text=True).stdout:
        # (a compiler that knows Windows without being asked, like one from another source, is fine as well)
        root = subprocess.run(["rustc", "--print", "sysroot"], cwd=common.PORTS, capture_output=True, text=True).stdout.strip()
        if not os.path.isdir(os.path.join(root, "lib", "rustlib", TARGET, "lib")):
            common.run(["rustup", "target", "add", TARGET])


def stage(folder):
    """The app the way it lies on a computer."""
    built = common.cargo("lyrics-windows", TARGET)
    common.resources(folder)
    os.rename(os.path.join(folder, "LICENSE"), os.path.join(folder, "LICENSE.txt"))
    shutil.copy2(os.path.join(built, "Lyrics.exe"), folder)
    # (build/webview2-com-sys-HASH/out up to Cargo 1.99, build/webview2-com-sys/HASH/out after that)
    loader = [p for p in glob.glob(os.path.join(built, "build", "webview2-com-sys*", "**", "WebView2Loader.dll"), recursive=True) if os.path.basename(os.path.dirname(p)) == "x64"]
    if not loader:
        sys.exit("WebView2Loader.dll was not found. Delete the folder ports/target and try again.")
    shutil.copy2(max(loader, key=os.path.getmtime), folder)
    return folder


def main():
    given = os.path.abspath(sys.argv[sys.argv.index("--from") + 1]) if "--from" in sys.argv else ""
    ready(packs_only=bool(given))
    os.makedirs(common.DIST, exist_ok=True)
    work = common.fresh(os.path.join(common.DIST, "work-windows"))
    if given:
        files = shutil.copytree(given, os.path.join(work, "Lyrics"))
    else:
        common.page()
        files = stage(os.path.join(work, "Lyrics"))
    if "--keep" in sys.argv:
        keep = os.path.join(common.DIST, "app-windows")
        shutil.rmtree(keep, ignore_errors=True)
        shutil.copytree(files, keep)
    zipped = os.path.join(common.DIST, "Lyrics-Windows-portable.zip")
    with zipfile.ZipFile(zipped, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for n in common.build.files_in(files):
            z.write(os.path.join(files, n), "Lyrics/" + n)
    full = ".".join((common.version().split(".") + ["0"] * 4)[:4])
    dash = "/" if os.name == "nt" else "-"
    setup = os.path.join(common.DIST, "Lyrics-Windows-setup.exe")
    common.run([nsis(), dash + "V2", f"{dash}DVERSION={common.version()}", f"{dash}DVERSION_FULL={full}", f"{dash}DFILES={files}", f"{dash}DOUT={setup}", "setup.nsi"], cwd=HERE)
    shutil.rmtree(work)
    common.done(setup, zipped)
    return setup


if __name__ == "__main__":
    main()
