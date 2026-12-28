# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Makes the packages for a release, for the kind of processor it runs on:

    dist/Lyrics-Linux-<chip>.deb      Debian, Ubuntu, Mint, Pop!_OS
    dist/Lyrics-Linux-<chip>.rpm      Fedora, openSUSE
    dist/Lyrics-Linux-<chip>.pkg.tar.zst   Arch, Manjaro, EndeavourOS, CachyOS
    dist/Lyrics-Linux-<chip>.tar.gz   everything else: unpack it and run ./install.sh

What it needs is in docs/INSTALL.md. A package runs on systems that are as new as the one it was built on, or newer.
"""
import datetime, os, platform, re, shutil, subprocess, sys, tarfile, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import common

CHIP = {"x86_64": "x86_64", "amd64": "x86_64", "aarch64": "arm64", "arm64": "arm64"}.get(platform.machine(), platform.machine())
DEB = {"x86_64": "amd64", "arm64": "arm64"}.get(CHIP, CHIP)
RPM = {"arm64": "aarch64"}.get(CHIP, CHIP)
WEB = "https://github.com/" + common.build.repo() if common.build.repo() else "https://github.com"
LONG = "Lyrics follows the music that plays on this computer, finds the words, puts them in time and makes a moving show out of them."


def ready():
    """The libraries that the app is built against."""
    need = ["webkit2gtk-4.1", "gtk+-3.0", "libpulse-simple", "dbus-1"]
    if not shutil.which("pkg-config") or any(subprocess.run(["pkg-config", "--exists", n]).returncode for n in need):
        how = {
            "apt-get": "sudo apt install build-essential pkg-config libwebkit2gtk-4.1-dev libpulse-dev libdbus-1-dev libayatana-appindicator3-dev",
            "dnf": "sudo dnf install gcc pkgconf-pkg-config webkit2gtk4.1-devel pulseaudio-libs-devel dbus-develel libayatana-appindicator-gtk3-devel",
            "pacman": "sudo pacman -S --needed base-devel webkit2gtk-4.1 libpulse dbus libayatana-appindicator",
            "zypper": "sudo zypper install gcc pkgconf webkit2gtk3-devel libpulse-devel dbus-1-devel libayatana-appindicator3-devel",
        }
        sys.exit("Some libraries are missing that the app is built with. This command gets them:\n  " + next((v for k, v in how.items() if shutil.which(k)), "(WebKitGTK 4.1, PulseAudio and D-Bus with their files for developers)"))


def stage(folder):
    """The app the way it lies on a computer: bin/, lib/ and share/."""
    program = os.path.join(common.cargo("lyrics"), "lyrics")
    common.resources(os.path.join(folder, "lib", "lyrics"))
    f = os.path.join(HERE, "files")
    today = datetime.date.today().isoformat()
    for a, b in (
        (program, "bin/lyrics"),
        (f + "/lyrics.desktop", "share/applications/lyrics.desktop"),
        (f + "/lyrics.xml", "share/mime/packages/lyrics.xml"),
        (f + "/app.lyrics.show.metainfo.xml", "share/metainfo/app.lyrics.show.metainfo.xml"),
        *((f"{HERE}/icons/{n}", f"share/icons/hicolor/{n[:-4]}x{n[:-4]}/apps/lyrics.png") for n in os.listdir(HERE + "/icons")),
    ):
        with open(a, "rb") as x:
            data = x.read()
        if a.endswith("metainfo.xml"):
            data = data.replace(b"@VERSION@", common.version().encode()).replace(b"@DATE@", today.encode())
        common.put(os.path.join(folder, b), data)
    # On Wayland a window of a browser has a name of its own, and the desktop looks for the icon under that name
    with open(f + "/lyrics.desktop", encoding="utf-8") as x:
        text = x.read().split("\n[Desktop Action", 1)[0]
    for maker in ("chrome", "chromium", "brave", "msedge", "vivaldi"):
        name = maker + "-lyrics.localhost__wait-Default"
        t = "\n".join(l for l in text.splitlines() if not l.startswith(("Actions=", "MimeType=", "Keywords=", "StartupWMClass=")))
        common.put(os.path.join(folder, "share/applications", name + ".desktop"), f"{t}\nNoDisplay=true\nStartupWMClass={name}\n".encode())
    for base, _, names in os.walk(folder):
        os.chmod(base, 0o755)
        for n in names:
            os.chmod(os.path.join(base, n), 0o644)
    os.chmod(folder + "/bin/lyrics", 0o755)
    return folder


def made(folder, kind):
    """Leaves a note in the app about what brought it here, so that it knows which file has the next version (shared/src/update.rs)."""
    common.put(os.path.join(folder, "lib/lyrics/made"), kind.encode())
    os.chmod(os.path.join(folder, "lib/lyrics/made"), 0o644)


def oldest(program):
    """The oldest C library that the program runs with."""
    with open(program, "rb") as f:
        found = {tuple(map(int, v.split(b"."))) for v in re.findall(rb"GLIBC_(\d+\.\d+)", f.read())}
    return ".".join(map(str, max(found)))


def deb(files, work, out):
    root = common.fresh(os.path.join(work, "deb"))
    shutil.copytree(files, root + "/usr")
    made(root + "/usr", "deb")
    size = sum(os.path.getsize(os.path.join(b, n)) for b, _, l in os.walk(root) for n in l) // 1024
    os.makedirs(root + "/usr/share/doc/lyrics")
    shutil.copy2(os.path.join(common.ROOT, "LICENSE"), root + "/usr/share/doc/lyrics/copyright")
    common.put(root + "/DEBIAN/control", f"""Package: lyrics
Version: {common.version()}
Architecture: {DEB}
Maintainer: Joriel Fairbanks <lyrics@users.noreply.github.com>
Installed-Size: {size}
Depends: libc6 (>= {oldest(root + "/usr/bin/lyrics")}), libwebkit2gtk-4.1-0 (>= 2.40), libgtk-3-0t64 | libgtk-3-0, libpulse0, libdbus-1-3
Recommends: libayatana-appindicator3-1, gstreamer1.0-plugins-good, xdg-utils, curl | wget, chromium | google-chrome-stable | brave-browser | microsoft-edge-stable
Section: sound
Priority: optional
Homepage: {WEB}
Description: {common.ABOUT}
 {LONG}
""".encode())
    common.run(["dpkg-deb", "--root-owner-group", "-Zxz", "--build", root, out], quiet=True)


def rpm(files, work, out):
    # (rpmbuild does not like spaces in the names of folders)
    top = tempfile.mkdtemp(prefix="lyrics-rpm-")
    shutil.copytree(files, top + "/usr")
    made(top + "/usr", "rpm")
    spec = os.path.join(top, "lyrics.spec")
    common.put(spec, f"""Name: lyrics
Version: {common.version()}
Release: 1
Summary: {common.ABOUT}
License: MIT
URL: {WEB}
Requires: (webkit2gtk4.1 or libwebkit2gtk-4_1-0)
Requires: (pulseaudio-libs or libpulse0)
Recommends: gstreamer1-plugins-good
Recommends: (curl or wget)
Suggests: chromium
AutoReqProv: yes
%global __os_install_post %{{nil}}
%global debug_package %{{nil}}
%global _build_id_links none

%description
{LONG}

%install
mkdir -p %{{buildroot}}/usr
cp -r {top}/usr/. %{{buildroot}}/usr/

%files
/usr/bin/lyrics
/usr/lib/lyrics
/usr/share/applications/*.desktop
/usr/share/mime/packages/lyrics.xml
/usr/share/metainfo/app.lyrics.show.metainfo.xml
/usr/share/icons/hicolor/*/apps/lyrics.png
""".encode())
    common.run(["rpmbuild", "-bb", "--quiet", "--target", RPM, "--define", f"_topdir {top}", spec], quiet=True)
    found = [os.path.join(b, n) for b, _, l in os.walk(top + "/RPMS") for n in l]
    shutil.move(found[0], out)
    shutil.rmtree(top)


def arch(files, work, out):
    """The kind of package that pacman takes: the files, and two lists in front of them."""
    root = common.fresh(os.path.join(work, "arch"))
    shutil.copytree(files, root + "/usr")
    made(root + "/usr", "arch")
    os.makedirs(root + "/usr/share/licenses/lyrics")
    shutil.copy2(os.path.join(common.ROOT, "LICENSE"), root + "/usr/share/licenses/lyrics/LICENSE")
    # (Arch wants no folder lib64 or share/doc of another kind, and all of this is in the right place already)
    size = sum(os.path.getsize(os.path.join(b, n)) for b, _, l in os.walk(root) for n in l)
    needs = ["webkit2gtk-4.1", "gtk3", "libpulse", "dbus", "hicolor-icon-theme"]
    more = [
        "chromium: draws the show much faster",
        "libayatana-appindicator: symbol next to the clock",
        "gst-plugins-good: songs from files with the engine that is built in",
        "xdg-utils: opens links and folders",
    ]
    info = [
        ("pkgname", "lyrics"), ("pkgbase", "lyrics"), ("pkgver", common.version() + "-1"), ("pkgdesc", common.ABOUT), ("url", WEB),
        ("builddate", int(datetime.datetime.now().timestamp())), ("packager", "Joriel Fairbanks"), ("size", size), ("arch", RPM), ("license", "MIT"),
        *(("depend", n) for n in [f"glibc>={oldest(root + '/usr/bin/lyrics')}", *needs]), *(("optdepend", n) for n in more),
    ]
    common.put(root + "/.PKGINFO", "".join(f"{k} = {v}\n" for k, v in info).encode())
    names = [".PKGINFO", "usr"]
    if shutil.which("bsdtar"):
        # checksums of every file, for "pacman -Qkk"
        with open(root + "/.MTREE", "wb") as f:
            kinds = "!all,use-set,type,uid,gid,mode,time,size,md5,sha256,link"
            r = subprocess.run(["bsdtar", "-czf", "-", "--format=mtree", "--options=" + kinds, "--uid", "0", "--gid", "0", *names], cwd=root, stdout=subprocess.PIPE, env={**os.environ, "LANG": "C"})
            f.write(r.stdout)
        names.insert(0, ".MTREE")

    def plain(i):
        i.uid = i.gid = 0
        i.uname = i.gname = "root"
        return i

    with tarfile.open(work + "/arch.tar", "w") as t:
        for n in names:
            t.add(os.path.join(root, n), n, filter=plain)
    common.run(["zstd", "-19", "-q", "-f", work + "/arch.tar", "-o", out], quiet=True)


def tar(files, work, out):
    name = f"Lyrics-{common.version()}"
    made(files, "tar")
    with tarfile.open(out, "w:gz", compresslevel=9) as t:

        def plain(i):
            i.uid = i.gid = 0
            i.uname = i.gname = "root"
            if i.name.endswith("/install.sh"):
                i.mode = 0o755
            return i

        t.add(files, name, filter=plain)
        t.add(HERE + "/files/install.sh", name + "/install.sh", filter=plain)


def main():
    ready()
    common.page()
    os.makedirs(common.DIST, exist_ok=True)
    work = common.fresh(os.path.join(common.DIST, "work-linux"))
    files = stage(os.path.join(work, "files"))
    made = []
    for kind, make, tool in (("deb", deb, "dpkg-deb"), ("rpm", rpm, "rpmbuild"), ("pkg.tar.zst", arch, "zstd"), ("tar.gz", tar, "")):
        if tool and not shutil.which(tool):
            print(f"note: {tool} is not here, so there is no .{kind}")
            continue
        out = os.path.join(common.DIST, f"Lyrics-Linux-{CHIP}.{kind}")
        make(files, work, out)
        made.append(out)
    shutil.rmtree(work)
    common.done(*made)


if __name__ == "__main__":
    main()
