# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Installs Lyrics into ~/.local. Started by install.py in the main folder.

When the download brought a finished package along, that one is used and nothing has to be built.
"""
import os, shutil, subprocess, sys, tarfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import package
from package import common


def finished(work):
    """The finished package, unpacked, when there is one for this computer."""
    path = common.finished(f"Lyrics-Linux-{package.CHIP}.tar.gz")
    if not path:
        return ""
    with tarfile.open(path) as f:
        f.extractall(work, **({"filter": "data"} if hasattr(tarfile, "data_filter") else {}))
    files = os.path.join(work, next(n for n in os.listdir(work) if os.path.isdir(os.path.join(work, n))))
    try:
        said = subprocess.run([files + "/bin/lyrics", "--version"], capture_output=True, text=True).stderr
    except OSError as e:
        said = f"GLIBC {e}"
    if "GLIBC" in said:  # (this system is older than the one it was built on)
        print("The finished package is too new for this system, so Lyrics is built here.")
        return ""
    print("Installing the finished package that came with the download.")
    return files


def running():
    """Is Lyrics open right now?"""
    try:
        return subprocess.run(["pgrep", "-x", "-u", str(os.getuid()), "lyrics"], stdout=subprocess.DEVNULL).returncode == 0
    except OSError:
        return False


def main():
    script = HERE + "/files/install.sh"
    if "--uninstall" in sys.argv:
        sys.exit(subprocess.run(["sh", script, "--uninstall"]).returncode)
    work = common.fresh(os.path.join(common.DIST, "work-install"))
    files = finished(work)
    if not files:
        package.ready()
        common.page()
        files = package.stage(os.path.join(work, "files"))
        shutil.copy2(script, files + "/install.sh")
    program = os.path.join(os.environ.get("PREFIX") or os.path.expanduser("~/.local"), "bin", "lyrics")
    if os.path.exists(program) and running():  # the old version makes room, so that the new one opens afterwards
        try:
            subprocess.run([program, "--quit"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=8)
        except (OSError, subprocess.TimeoutExpired):
            pass
        for i in range(25):
            if not running():
                break
            time.sleep(0.2)
    bad = subprocess.run(["sh", files + "/install.sh"]).returncode
    shutil.rmtree(work)
    if bad:
        sys.exit(bad)
    if "--no-open" not in sys.argv and (os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY")):
        subprocess.Popen([program], start_new_session=True, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("""
  Ctrl-Alt-Shift-L   show / hide the show
  Ctrl-Alt-Shift-M   mini player
  Ctrl-Alt-Shift-S   save a snapshot
  Ctrl-Alt-Shift-P   play / pause   (arrows: next / previous song)

  Move the mouse for the bar at the bottom. Menu (or the M key) has everything.""")


if __name__ == "__main__":
    main()
