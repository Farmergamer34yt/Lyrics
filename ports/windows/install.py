# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Installs Lyrics. Started by install.py in the main folder.

When the download brought a finished installer along, that one is used and nothing has to be built.
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import package


def main():
    setup = (os.name == "nt" and package.common.finished("Lyrics-Windows-setup.exe")) or package.main()
    if os.name != "nt":
        sys.exit("The installer is ready, but this is not Windows.")
    if "--uninstall" in sys.argv:
        sys.exit("Use Settings, Apps to take Lyrics away.")
    subprocess.run([setup, "/S"], check=True)
    program = os.path.join(os.environ["LOCALAPPDATA"], "Programs", "Lyrics", "Lyrics.exe")
    if "--no-open" not in sys.argv:
        subprocess.Popen([program])
    print("""
Lyrics is installed and in the Start menu.

  Ctrl-Alt-Shift-L   show / hide the show
  Ctrl-Alt-Shift-M   mini player
  Ctrl-Alt-Shift-S   save a snapshot
  Ctrl-Alt-Shift-P   play / pause   (arrows: next / previous song)

  Move the mouse for the bar at the bottom. Menu (or the M key) has everything.""")


if __name__ == "__main__":
    main()
