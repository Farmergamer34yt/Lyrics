#!/usr/bin/env bash
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
# Puts the newest Lyrics on a Mac or on Linux:
#   curl -fsSL {{address}}install.sh | bash
# It downloads the file for this system from the releases of the project, compares it with the published checksum, and installs it.
# On a Mac it needs no password. On Linux the package manager asks for one.
set -euo pipefail

say() { printf '%s\n' "$*"; }
stop() { say "$*" >&2; exit 1; }

# (everything is inside of one function, so that a download that breaks off in the middle does nothing at all)
main() {
  local repo='{{repo}}' from file='' system sum want have
  from="${LYRICS_FROM:-https://github.com/$repo/releases/latest/download}"
  command -v curl >/dev/null || stop "This needs curl."
  work=$(mktemp -d "${TMPDIR:-/tmp}/lyrics.XXXXXX")
  trap 'rm -rf "$work"' EXIT

  system=$(uname -s)
  case "$system/$(uname -m)" in
    Darwin/*)
      [ "$(sw_vers -productVersion | cut -d. -f1)" -ge 15 ] || stop "Lyrics needs macOS 15 or newer. The version for browsers works here, too."
      file=Lyrics-macOS.dmg ;;
    Linux/x86_64 | Linux/amd64) file=Lyrics-Linux-x86_64 ;;
    Linux/aarch64 | Linux/arm64) file=Lyrics-Linux-arm64 ;;
    *) stop "There is no Lyrics for $system on $(uname -m) yet. The version for browsers works here, too." ;;
  esac
  if [ "$system" = Linux ]; then
    # (the name of the system decides, because some have the package manager of another one installed as well)
    case " $(. /etc/os-release 2>/dev/null && echo "${ID:-} ${ID_LIKE:-}") " in
      *" arch "*) [ "$file" = Lyrics-Linux-x86_64 ] && file=$file.pkg.tar.zst || file=$file.tar.gz ;;
      *" debian "* | *" ubuntu "*) file=$file.deb ;;
      *" fedora "* | *" rhel "* | *suse*) file=$file.rpm ;;
      *) file=$file.tar.gz ;;
    esac
  fi

  say "Getting $file"
  curl -fsSL --retry 3 -o "$work/sums" "$from/SHA256SUMS.txt" || stop "The list of checksums could not be loaded. Is there a finished release yet?"
  curl -fL --retry 3 --progress-bar -o "$work/$file" "$from/$file" || stop "$file could not be loaded."
  if command -v sha256sum >/dev/null; then sum="sha256sum"; else sum="shasum -a 256"; fi
  want=$(awk -v f="$file" '$2 == f || $2 == "*" f { print $1 }' "$work/sums")
  have=$($sum "$work/$file" | cut -d' ' -f1)
  if [ -z "$want" ] || [ "$want" != "$have" ]; then stop "The file is not the one that was published, so nothing was installed. Try again in a few minutes."; fi
  say "The checksum is right."

  if [ "$system" = Darwin ]; then mac; else linux; fi
}

# (so that the app knows where its next version comes from)
remember() { { mkdir -p "$1" && printf '%s\n' "$repo" > "$1/origin"; } 2>/dev/null || true; }

mac() {
  local to=/Applications
  disk="$work/disk"
  [ -w "$to" ] || { to="$HOME/Applications"; mkdir -p "$to"; }
  mkdir "$disk"
  hdiutil attach -quiet -nobrowse -readonly -mountpoint "$disk" "$work/$file" || stop "The disk image could not be opened."
  trap 'hdiutil detach -quiet "$disk" 2>/dev/null; rm -rf "$work"' EXIT
  codesign --verify --deep --strict "$disk/Lyrics.app" || stop "The app is damaged, so nothing was installed."
  # the one that runs has to close first, and the new one takes its place only when it is complete
  if pgrep -x Lyrics >/dev/null; then pkill -x Lyrics || true; sleep 1; fi
  rm -rf "$to/.Lyrics.new"
  ditto "$disk/Lyrics.app" "$to/.Lyrics.new"
  rm -rf "$to/Lyrics.app"
  mv "$to/.Lyrics.new" "$to/Lyrics.app"
  remember "$HOME/Library/Application Support/LyricsApp"
  say "Done. Lyrics is in $to"
  open "$to/Lyrics.app"
}

linux() {
  local up=''
  [ "$(id -u)" = 0 ] || up=sudo
  # (a package manager that works as a user of its own has to be able to read the file)
  chmod 755 "$work"
  case "$file" in
    *.deb) $up apt-get install -y "$work/$file" ;;
    *.rpm) if command -v dnf >/dev/null; then $up dnf install -y "$work/$file"; else $up zypper --non-interactive install --allow-unsigned-rpm "$work/$file"; fi ;;
    *.zst) $up pacman -U --noconfirm "$work/$file" ;;
    *) tar -xzf "$work/$file" -C "$work" && (cd "$work"/Lyrics-*/ && ./install.sh) ;;
  esac
  remember "${XDG_DATA_HOME:-$HOME/.local/share}/lyrics"
  say "Done. Lyrics is in the menu of your desktop, and the command is: lyrics"
}

# (what is started from here must not read the rest of this script. sudo asks for the password on the terminal itself)
main "$@" </dev/null; exit
