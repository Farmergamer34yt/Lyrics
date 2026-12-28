# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""What all ports need to build and pack the app: the page, what the listeners have learned, licenses, checksums."""
import base64, hashlib, json, os, shutil, subprocess, sys

PORTS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(PORTS)
DIST = os.path.join(ROOT, "dist")  # finished files for a release
sys.path.insert(0, ROOT)
sys.dont_write_bytecode = True
import build

ID = "app.lyrics.show"  # the name of the app for the system. A fork that is given to others should have its own
ABOUT = "Turns the music you play into a show of words"


def version():
    return build.version()


def run(args, quiet=False, secret="", **kw):
    """Runs a program and stops with what it said when it fails. secret: something that must never be shown."""
    r = subprocess.run([str(a) for a in args], capture_output=quiet, text=True, **kw)
    if r.returncode:
        said = f"\nThis did not work: {' '.join(map(str, args))}\n" + ((r.stdout or "") + (r.stderr or ""))[-4000:]
        sys.exit(said.replace(secret, "***") if secret else said)
    return r.stdout or ""


def page():
    """web/app.js out of src/."""
    try:
        build.check()
        build.build()
    except build.Trouble as e:
        sys.exit("The app could not be put together: " + str(e))


def finished(name):
    """The path of a package that came with the download and still belongs to this code, or "". --build does without it."""
    if "--build" in sys.argv:
        return ""
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import ready

    return ready.packages().get(name, "")


def put(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)


def models(folder):
    """What the listeners have learned travels as text, so that browsers can load it too. Here it becomes a plain file again."""
    for a, b in (("sync-model.js", "model.bin"), ("ears-model.js", "ears.bin")):
        with open(os.path.join(ROOT, "web", "listen", a), "rb") as f:
            put(os.path.join(folder, b), base64.b64decode(f.read().split(b'"]="', 1)[1].rsplit(b'";', 1)[0]))


def resources(folder, rust=True):
    """The part of the app that is the same on every system: web/, sync/ and the licenses."""
    # (listen/, sw.js and the manifest are for browsers only)
    left = shutil.ignore_patterns("listen", "sw.js", "manifest.webmanifest", ".DS_Store")
    shutil.copytree(os.path.join(ROOT, "web"), os.path.join(folder, "web"), ignore=left)
    models(os.path.join(folder, "sync"))
    for n in ("LICENSE", "NOTICES.txt"):
        shutil.copy2(os.path.join(ROOT, n), os.path.join(folder, n))
    if rust:
        shutil.copy2(os.path.join(PORTS, "NOTICES.txt"), os.path.join(folder, "NOTICES-window.txt"))


def cargo(package, target=""):
    """Builds one of the Rust ports and says where the program is."""
    if not shutil.which("cargo"):
        sys.exit("Rust is needed to build the app. It is free: https://rustup.rs")
    run(["cargo", "build", "--release", "--locked", "-p", package] + (["--target", target] if target else []), cwd=PORTS)
    where = subprocess.run(["cargo", "metadata", "--no-deps", "--format-version", "1"], cwd=PORTS, capture_output=True, text=True).stdout
    return os.path.join(json.loads(where)["target_directory"], *([target] if target else []), "release")


def fresh(folder):
    shutil.rmtree(folder, ignore_errors=True)
    os.makedirs(folder)
    return folder


# (the names of the files never change, so that an address like releases/latest/download/Lyrics-macOS.dmg always works)
def done(*files):
    """Says what was made, and keeps SHA256SUMS.txt in dist/ up to date."""
    for f in files:
        print(f"made dist/{os.path.basename(f)}, {os.path.getsize(f) / 1e6:.1f} MB")
    sums = []
    for n in sorted(os.listdir(DIST)):
        p = os.path.join(DIST, n)
        if os.path.isfile(p) and n != "SHA256SUMS.txt":
            with open(p, "rb") as f:
                sums.append(f"{hashlib.sha256(f.read()).hexdigest()}  {n}\n")
    put(os.path.join(DIST, "SHA256SUMS.txt"), "".join(sums).encode())
