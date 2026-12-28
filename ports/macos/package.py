# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Makes the disk image for a release: dist/Lyrics-macOS.dmg, for Macs with Apple chips and with Intel chips.

Without anything else the app is signed without a name. macOS then asks once before it opens it, see docs/INSTALL.md.
With an Apple developer account it can be signed and notarized. These variables do that, and in GitHub they are secrets:

    APPLE_SIGN_IDENTITY    the name of the certificate, "Developer ID Application: ..."
    APPLE_ID, APPLE_TEAM_ID, APPLE_APP_PASSWORD    the account that asks Apple to look at the app

    --any    when it cannot be built for both kinds of chips on this Mac, build it for the one that is in here. When the
             window cannot be built at all, take an older one from the folder in LYRICS_OLDER, if there is one
"""
import os, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import app
from app import common


def main():
    app.ready()
    common.page()
    os.makedirs(common.DIST, exist_ok=True)
    work = common.fresh(os.path.join(common.DIST, "work-macos"))
    both, now = ["arm64", "x86_64"], os.path.join(HERE, "main.swift")
    ways = [(both, now)]
    if "--any" in sys.argv:
        older = os.environ.get("LYRICS_OLDER", "")
        ways += [([app.ME], now)] + [(both, os.path.join(older, n)) for n in sorted(os.listdir(older), reverse=True) if n.endswith(".swift")] if os.path.isdir(older) else [([app.ME], now)]
    for chips, source in ways:
        why = app.window(work, chips, source)
        why = f"The window could not be built from {os.path.basename(source)}:\n{why}" if why else "\n".join(f"{a}: {b}" for a, b in app.listeners(work, chips))
        if not why:
            break
        print(why)
    if why:
        sys.exit(1)
    if len(chips) < 2:
        print(f"Only for Macs with this chip: {app.ME}")
    if source != now:
        print("With an older window. Mods that other people have made may stay off in it")
    app.icon(work)
    name = os.environ.get("APPLE_SIGN_IDENTITY", "").strip()
    made = app.bundle(work, name or "-")
    common.run(["codesign", "--verify", "--deep", "--strict", made])
    stage = common.fresh(os.path.join(work, "image"))
    shutil.move(made, stage + "/Lyrics.app")
    os.symlink("/Applications", stage + "/Applications")
    out = os.path.join(common.DIST, "Lyrics-macOS.dmg")
    if os.path.exists(out):
        os.remove(out)
    common.run(["hdiutil", "create", "-volname", "Lyrics", "-srcfolder", stage, "-fs", "HFS+", "-format", "UDZO", "-ov", out], quiet=True)
    if name:
        common.run(["codesign", "--force", "--timestamp", "-s", name, out])
        who = [os.environ.get(k, "").strip() for k in ("APPLE_ID", "APPLE_TEAM_ID", "APPLE_APP_PASSWORD")]
        if all(who):
            common.run(["xcrun", "notarytool", "submit", out, "--apple-id", who[0], "--team-id", who[1], "--password", who[2], "--wait"], secret=who[2])
            common.run(["xcrun", "stapler", "staple", out])
    shutil.rmtree(work)
    common.done(out)


if __name__ == "__main__":
    main()
