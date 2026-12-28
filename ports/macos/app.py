# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Builds Lyrics.app. install.py puts it into the Applications folder of this Mac, package.py makes a disk image of it."""
import array, math, os, platform, plistlib, shutil, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import common

SYSTEM = "15.0"  # the oldest macOS it runs on: recording clips needs this one
ME = "arm64" if platform.machine() == "arm64" else "x86_64"
CHIP = {"arm64": ["-mcpu=apple-m1"], "x86_64": ["-march=x86-64-v3"]}  # every Mac that runs macOS 15 has at least this
PACK = common.ID + ".pack"


def quiet(args, **kw):
    return subprocess.run(args, capture_output=True, text=True, **kw)


def ready():
    """Apple's compiler comes with the free command line tools."""
    if quiet(["xcrun", "--find", "swiftc"]).returncode:
        quiet(["xcode-select", "--install"])
        sys.exit("\nApple's free developer tools are not installed yet. A window should have opened: click Install,\nwait for it to finish, then run this again.\n")


def target(chip):
    return f"{chip}-apple-macos{SYSTEM}"


def join(parts, to):
    """One program for both kinds of chips."""
    if len(parts) == 1:
        return shutil.copy2(parts[0], to)
    common.run(["xcrun", "lipo", "-create", *parts, "-output", to], quiet=True)


def window(work, chips, source=os.path.join(HERE, "main.swift")):
    """The window around the page. Gives "" when it was built, otherwise what the compiler said."""
    made = []
    for chip in chips:
        out = os.path.join(work, "Lyrics-" + chip)
        r = quiet(["xcrun", "swiftc", "-O", "-swift-version", "5", "-target", target(chip), source, "-o", out])
        if r.returncode:
            return r.stdout + r.stderr
        made.append(out)
    join(made, os.path.join(work, "Lyrics"))
    return ""


def listener(work, name, flags, model, answer, chips):
    """One of the two listeners. A few seconds of a plain tone show whether it works. Gives "" when all is well."""
    d, made = os.path.join(work, "sync"), []
    for chip in chips:
        out = os.path.join(work, f"{name}-{chip}")
        r = quiet(["xcrun", "clang", "-O3", "-target", target(chip), *CHIP[chip], *flags, "-w", os.path.join(common.ROOT, "listeners", name + ".c"), "-o", out])
        if r.returncode:
            return r.stderr
        made.append(out)
    join(made, os.path.join(d, name))
    tone = array.array("h", [int(8000 * math.sin(i // 2 / 48000 * 2 * math.pi * 220)) for i in range(288000)])
    common.put(os.path.join(d, "try.pcm"), tone.tobytes())
    job = "pcm try.pcm 48000 2\nseg 0 144000 0\ndur 10\n" + ("timed 0\nline 1\nw 0 0 17 0\n" if name == "lyricsync" else "")
    common.put(os.path.join(d, "try.job"), job.encode())
    try:
        r = quiet(["./" + name, model, "try.job"], cwd=d, timeout=60)
    except Exception as e:
        return str(e)
    finally:
        for n in ("try.job", "try.pcm"):
            if os.path.exists(os.path.join(d, n)):
                os.remove(os.path.join(d, n))
    return "" if r.returncode == 0 and r.stdout.startswith(answer) else f"It was built, but did not answer ({r.returncode}). {r.stderr}"


def listeners(work, chips):
    """Both listeners. Gives a list of (what does not work, why)."""
    os.makedirs(os.path.join(work, "sync"), exist_ok=True)
    common.models(os.path.join(work, "sync"))
    out = []
    for what, name, flags, model, answer in (("Auto sync", "lyricsync", [], "model.bin", "info"), ("the band", "ears", ["-ffast-math"], "ears.bin", "b 0 ")):
        why = listener(work, name, flags, model, answer, chips)
        why and out.append((what, why))
    return out


def icon(work):
    s = os.path.join(work, "AppIcon.iconset")
    os.makedirs(s, exist_ok=True)
    for size in (16, 32, 128, 256, 512):
        for k, tail in ((1, ""), (2, "@2x")):
            quiet(["sips", "-s", "format", "png", "-z", str(size * k), str(size * k), os.path.join(common.PORTS, "icon.png"), "--out", f"{s}/icon_{size}x{size}{tail}.png"])
    quiet(["iconutil", "-c", "icns", s, "-o", os.path.join(work, "AppIcon.icns")])


def info():
    return {
        "CFBundleIdentifier": common.ID,
        "CFBundleName": "Lyrics",
        "CFBundleDisplayName": "Lyrics",
        "CFBundleExecutable": "Lyrics",
        "CFBundlePackageType": "APPL",
        "CFBundleShortVersionString": common.version(),
        "CFBundleVersion": str(int(time.time())),
        "LSMinimumSystemVersion": SYSTEM,
        "LSApplicationCategoryType": "public.app-category.music",
        "CFBundleIconFile": "AppIcon",
        "NSHighResolutionCapable": True,
        "NSHumanReadableCopyright": "Copyright (c) 2026 Joriel Fairbanks. MIT License. Licenses of others: Lyrics.app/Contents/Resources/NOTICES.txt",
        "NSAudioCaptureUsageDescription": "Lyrics listens to your music to sync the visuals to the beat and the lyrics to the singing. The sound never leaves this computer.",
        "NSAppleEventsUsageDescription": "Lyrics reads what Spotify, Apple Music or a music site in your browser is playing and controls playback.",
        # files that end in .lyrpack open with a double click
        "UTExportedTypeDeclarations": [{
            "UTTypeIdentifier": PACK,
            "UTTypeDescription": "Lyrics pack",
            "UTTypeConformsTo": ["public.data"],
            "UTTypeIconFile": "AppIcon",
            "UTTypeTagSpecification": {"public.filename-extension": ["lyrpack"], "public.mime-type": ["application/x-lyrpack"]},
        }],
        "CFBundleDocumentTypes": [{"CFBundleTypeName": "Lyrics pack", "CFBundleTypeRole": "Viewer", "LSHandlerRank": "Owner", "CFBundleTypeIconFile": "AppIcon", "LSItemContentTypes": [PACK]}],
    }


def bundle(work, identity="-"):
    """Puts everything into work/Lyrics.app and signs it. "-" is a signature without a name, which is enough for this Mac."""
    app = os.path.join(work, "Lyrics.app")
    shutil.rmtree(app, ignore_errors=True)
    os.makedirs(app + "/Contents/MacOS")
    shutil.copy2(os.path.join(work, "Lyrics"), app + "/Contents/MacOS/Lyrics")
    common.resources(app + "/Contents/Resources", rust=False)
    for n in ("lyricsync", "ears"):
        if os.path.exists(os.path.join(work, "sync", n)):
            shutil.copy2(os.path.join(work, "sync", n), app + "/Contents/Resources/sync/" + n)
    if os.path.exists(os.path.join(work, "AppIcon.icns")):
        shutil.copy2(os.path.join(work, "AppIcon.icns"), app + "/Contents/Resources/AppIcon.icns")
    with open(app + "/Contents/Info.plist", "wb") as f:
        plistlib.dump(info(), f)
    sign = ["codesign", "--force", "-s", identity]
    if identity != "-":
        sign += ["--timestamp", "--options", "runtime", "--entitlements", os.path.join(HERE, "lyrics.entitlements")]
    inside = [app + "/Contents/Resources/sync/" + n for n in ("lyricsync", "ears")]
    for path in [p for p in inside if os.path.exists(p)] + [app]:  # from the inside out
        common.run([*sign, path], quiet=True)
    return app
