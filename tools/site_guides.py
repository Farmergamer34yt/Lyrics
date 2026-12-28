# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""The list of all guides, for the website (site.py) and for the one file with all of them (everything.py)."""
import html, re

# file, address, name in the list, one sentence
GUIDES = [
    ("Start", [
        ("docs/FIRST-STEPS.md", "first-steps", "First steps", "From nothing to your first game, in ten minutes."),
        ("docs/INSTALL.md", "install", "Install", "For macOS, Windows, Linux and the browser, and how to build it yourself."),
        ("docs/TROUBLESHOOTING.md", "troubleshooting", "When something does not work", "No words, no beat, a player that is not seen."),
        ("docs/FAQ.md", "questions", "Questions and answers", "What it costs, where the words come from, which players work."),
    ]),
    ("Use", [
        ("docs/USING.md", "show", "The show", "Keys, commands, the menu, and how a show is made."),
        ("docs/PLAYERS.md", "players", "Link your players", "Spotify, Apple Music, YouTube Music and more, on this computer and on your phone."),
        ("docs/SETTINGS.md", "settings", "Every setting", "What each of them does."),
        ("docs/GAMES.md", "games", "Games", "Controls, levels, controllers, up to four players."),
        ("docs/SHARING.md", "songs", "Songs for others", "Your own notes for a song, and files that friends open."),
    ]),
    ("Make", [
        ("docs/MODDING.md", "mods", "Make your own mod", "From a word that rains pizza to a whole game."),
        ("docs/REFERENCE.md", "reference", "Everything a mod can use", "Every name, every function, every event."),
        ("docs/names.md", "names", "Lists of names", "Backgrounds, letterings, themes, effects and the words that call for them."),
        ("docs/parts.md", "parts", "Parts of the app", "What a mod can change, and the file it lives in."),
    ]),
    ("Build", [
        ("docs/ARCHITECTURE.md", "how-it-works", "How it all fits together", "From a song to a show, part by part."),
        ("docs/PORTING.md", "systems", "How it sits on a system", "The windows for macOS, Windows and Linux, and new ones."),
        ("CONTRIBUTING.md", "contributing", "Working on Lyrics", "Change something, try it, send it."),
        ("docs/PUBLISHING.md", "publishing", "Put it on GitHub", "One command, or every step by hand."),
    ]),
    ("About", [
        ("CHANGELOG.md", "changes", "What is new", "Every version so far."),
        ("docs/PRIVACY.md", "privacy", "Privacy", "What stays on your device, what is sent, and to whom."),
        ("SECURITY.md", "security", "Safety", "How the app protects you, and how to report a problem."),
        ("docs/EVERYTHING.md", "everything", "Everything on one page", "All guides in one, to search or to print."),
    ]),
]


def slug(text):
    """The same names for headings as on GitHub, so that links work in both places."""
    text = re.sub(r"<[^>]+>|[`*]", "", html.unescape(text)).strip().lower()
    return re.sub(r"[^\w\- ]", "", text).replace(" ", "-")
