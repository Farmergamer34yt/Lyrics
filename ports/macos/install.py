# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Builds Lyrics.app on this Mac and puts it into the Applications folder. Started by install.py in the main folder.

    --no-open    do not open the app afterwards
"""
import os, plistlib, shutil, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import app
from app import common, quiet

HOME = os.path.expanduser("~")
DESK = os.path.join(HOME, "Desktop")
WORK = HOME + "/Library/Application Support/LyricsApp/build"
APP = HOME + "/Applications/Lyrics.app"


def report(name, text, what):
    """A file on the Desktop that says what went wrong."""
    with open(os.path.join(DESK if os.path.isdir(DESK) else HOME, name), "w") as f:
        f.write(text)
    print(f"{what}\nThe reason is on your Desktop in {name}. Attach it when you report the problem.")


def window():
    """The window around the page. When it cannot be built on this Mac, older ones are tried, if there are any."""
    first = app.window(WORK, [app.ME])
    if not first:
        return True
    older = os.environ.get("LYRICS_OLDER", "")
    for n in sorted(os.listdir(older), reverse=True) if os.path.isdir(older) else []:
        if n.endswith(".swift") and not app.window(WORK, [app.ME], os.path.join(older, n)):
            report("lyrics-window-error.txt", first, "Note: the new window could not be built here, so the app uses an older one. Mods made by other people may\nstay off in it. Everything else works.")
            return True
    errors = [l for l in first.splitlines() if "error:" in l]
    print("\nThe build failed, so nothing was installed. First errors:\n")
    print("\n".join(errors[:15]) or first[-3000:])
    report("lyrics-build-error.txt", first, "")
    return False


def move_settings():
    """An app that is there under another name for the system: its settings, words, scores and songs come along."""
    try:
        with open(APP + "/Contents/Info.plist", "rb") as f:
            old = plistlib.load(f)["CFBundleIdentifier"]
    except Exception:
        return
    if old == common.ID or not old or "/" in old:
        return
    for a in ("WebKit", "Caches"):
        was, now = f"{HOME}/Library/{a}/{old}", f"{HOME}/Library/{a}/{common.ID}"
        if os.path.isdir(was) and not os.path.exists(now):
            shutil.copytree(was, now, symlinks=True, ignore_dangling_symlinks=True)
    r = quiet(["defaults", "export", old, "-"])
    if r.returncode == 0 and quiet(["defaults", "read", common.ID]).returncode:
        quiet(["defaults", "import", common.ID, "-"], input=r.stdout)


def main():
    app.ready()
    os.makedirs(WORK, exist_ok=True)
    print(f"Building Lyrics {common.version()} (about a minute the first time)...")
    common.page()
    if not window():
        sys.exit(1)
    for what, why in app.listeners(WORK, [app.ME]):
        report(f"lyrics-{what.split()[-1]}-error.txt", why, f"Note: {what} will not work, its listener could not be built. Everything else does.")
    app.icon(WORK)
    new = app.bundle(WORK)
    quiet(["pkill", "-x", "Lyrics"])
    time.sleep(0.5)
    move_settings()
    # the old app is only taken away when the new one is complete
    os.makedirs(os.path.dirname(APP), exist_ok=True)
    shutil.rmtree(APP, ignore_errors=True)
    shutil.move(new, APP)
    quiet(["touch", APP])
    register = "/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister"
    if os.path.exists(register):
        quiet([register, "-f", APP])
    if "--no-open" not in sys.argv:
        quiet(["open", APP])
    print("\nDone. Lyrics.app is in your Applications folder" + ("." if "--no-open" in sys.argv else " and should be opening now."))
    print("""
  Option-Command-L           show / hide the show
  Option-Command-R           start / stop recording a clip (Movies > Lyrics Clips)
  Control-Option-Command-M   mini player (floating corner window)
  Control-Option-Command-S   save a snapshot
  Control-Option-Command-P   play / pause      (arrows: next / previous track)
  Control-Option-Command-D   move the show to your other display

  Move the mouse for the bar at the bottom. Menu (or the M key) has everything: styles, games, songs, mods, players,
  settings and help. For two to four players: Games, Hit the beat, Play together.

First run: macOS will ask to let Lyrics control Spotify, Music or your browser (click OK), and for
permission to hear system audio for beat sync and Auto sync (one time). Recording clips asks separately
for screen recording only when you first record.
""")


if __name__ == "__main__":
    main()
