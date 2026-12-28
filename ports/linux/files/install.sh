#!/bin/sh
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
# Installs Lyrics for you alone, without an administrator.
#
#   ./install.sh               into ~/.local
#   ./install.sh --uninstall   takes it away again. Settings, mods and songs stay
#   PREFIX=/usr/local sudo -E ./install.sh   for everybody on this computer
set -e
here=$(cd "$(dirname "$0")" && pwd)
prefix=${PREFIX:-$HOME/.local}
share=$prefix/share

refresh() {
  command -v update-mime-database >/dev/null 2>&1 && update-mime-database "$share/mime" >/dev/null 2>&1
  command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$share/applications" >/dev/null 2>&1
  command -v gtk-update-icon-cache >/dev/null 2>&1 && gtk-update-icon-cache -q -t -f "$share/icons/hicolor" >/dev/null 2>&1
  return 0
}

if [ "$1" = "--uninstall" ]; then
  rm -rf "$prefix/lib/lyrics"
  rm -f "$prefix/bin/lyrics" "$share/applications/lyrics.desktop" "$share"/applications/*-lyrics.localhost__wait-Default.desktop "$share/mime/packages/lyrics.xml" \
    "$share/metainfo/app.lyrics.show.metainfo.xml" "$share"/icons/hicolor/*/apps/lyrics.png
  refresh
  echo "Lyrics is gone. Settings, mods and songs are still in ${XDG_DATA_HOME:-$HOME/.local/share}/lyrics."
  exit 0
fi

# the libraries that it needs come with most desktops
missing=$(ldd "$here/bin/lyrics" 2>/dev/null | sed -n 's/^[[:space:]]*\([^ ]*\) => not found.*/\1/p')
if [ -n "$missing" ]; then
  echo "Some libraries are missing:"
  echo "$missing" | sed 's/^/  /'
  echo "This command installs them:"
  if command -v apt-get >/dev/null 2>&1; then echo "  sudo apt install libwebkit2gtk-4.1-0 libpulse0 libdbus-1-3 gstreamer1.0-plugins-good"
  elif command -v dnf >/dev/null 2>&1; then echo "  sudo dnf install webkit2gtk4.1 pulseaudio-libs dbus-libs gstreamer1-plugins-good"
  elif command -v pacman >/dev/null 2>&1; then echo "  sudo pacman -S webkit2gtk-4.1 libpulse dbus gst-plugins-good"
  elif command -v zypper >/dev/null 2>&1; then echo "  sudo zypper install libwebkit2gtk-4_1-0 libpulse0 libdbus-1-3 gstreamer-plugins-good"
  else echo "  (look for WebKitGTK 4.1, PulseAudio and D-Bus in the programs of your system)"; fi
  exit 1
fi

# (share/lyrics is not touched: that is where the app keeps your settings, mods and songs)
mkdir -p "$prefix/bin" "$prefix/lib" "$share"
rm -rf "$prefix/lib/lyrics.new"
cp -r "$here/lib/lyrics" "$prefix/lib/lyrics.new"
rm -rf "$prefix/lib/lyrics"
mv "$prefix/lib/lyrics.new" "$prefix/lib/lyrics"
for d in applications icons mime metainfo; do
  mkdir -p "$share/$d"
  cp -r "$here/share/$d/." "$share/$d/"
done
# (first next to it, then in its place: a program that runs cannot be written over)
cp "$here/bin/lyrics" "$prefix/bin/lyrics.new"
chmod 755 "$prefix/bin/lyrics.new"
mv -f "$prefix/bin/lyrics.new" "$prefix/bin/lyrics"
# the menu of the desktop does not always know ~/.local/bin
sed -i "s|^Exec=lyrics|Exec=\"$prefix/bin/lyrics\"|" "$share/applications/lyrics.desktop" "$share"/applications/*-lyrics.localhost__wait-Default.desktop
refresh
echo "Lyrics is installed. It is in the menu of your desktop, and in $prefix/bin/lyrics."
# one of these draws the show much faster than the engine that comes with the desktop
found=
for b in chromium google-chrome-stable google-chrome brave brave-browser microsoft-edge-stable vivaldi-stable vivaldi helium-browser thorium-browser; do
  command -v "$b" >/dev/null 2>&1 && found=$b && break
done
if [ -n "$found" ]; then echo "It uses $found to draw the show on the graphics card."
else
  echo "Tip: with Chromium, Chrome, Brave, Edge or Vivaldi on this computer the show runs much faster. Lyrics finds it by itself."
  command -v pacman >/dev/null 2>&1 && echo "  sudo pacman -S chromium"
  command -v dnf >/dev/null 2>&1 && echo "  sudo dnf install chromium"
fi
case ":$PATH:" in *":$prefix/bin:"*) ;; *) echo "($prefix/bin is not in your PATH, so in a terminal you have to write all of it.)" ;; esac
