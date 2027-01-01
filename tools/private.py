#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Looks for things that must never be in a public project: keys, tokens, passwords, names of private folders and addresses.

    python3 tools/private.py            all files that git would take
    python3 tools/private.py <folder>   all files in that folder, like something that was built

It runs after every push, and it stops a release. When it is wrong about a line, write  not-private  at the end of it.
"""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

LOOK = [
    ("a private key", r"-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----"),
    ("a GitHub token", r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})"),
    ("a key for an AI service", r"\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}"),
    ("a key for Amazon", r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b"),
    ("a key for Google", r"\bAIza[0-9A-Za-z_-]{35}\b"),
    ("a Slack token", r"\bxox[abposr]-[A-Za-z0-9-]{10,}"),
    ("a Stripe key", r"\b[rs]k_(?:live|test)_[A-Za-z0-9]{16,}"),
    ("a token of an npm, PyPI or Hugging Face account", r"\b(?:npm_[A-Za-z0-9]{36}|pypi-[A-Za-z0-9_-]{40,}|hf_[A-Za-z0-9]{30,})"),
    ("a signed token", r"\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"),
    ("a name and password in an address", r"https?://[^/\s:@\"'`{}$<>]+:[^/\s:@\"'`{}$<>]+@[\w.-]+"),
    ("a secret that is written out", r"(?i)\b(?:client[_-]?secret|api[_-]?key|access[_-]?token|refresh[_-]?token|auth[_-]?token|password|passwd)\b[\"']?\s*[:=]\s*[\"'][A-Za-z0-9+/_.=-]{12,}[\"']"),
    ("the home folder of somebody", r"(?:/Users/|/home/|C:\\+Users\\+)(?!(?:runner|you|me|user|name|shared)\b)[A-Za-z][\w.-]+"),
]
MAIL = re.compile(r"\b[\w.+-]+@(?!(?:users\.noreply\.github\.com|example\.(?:com|org)|localhost)\b)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[a-z]{2,}\b")
FILES = re.compile(r"(?:^|/)(?:\.env(?:\..+)?|id_(?:rsa|ed25519|ecdsa)|.+\.(?:pem|key|pk8|p12|pfx|keystore|jks|mobileprovision)|\.netrc|\.npmrc|\.pypirc|credentials(?:\.json)?|.*cookies?\.txt)$")
SKIP = re.compile(r"\.(?:woff2|png|jpg|jpeg|bmp|ico|mp3|wav|webm|mp4|wasm|bin|zip|gz)$")
PEOPLE = {"NOTICES.txt"}  # licenses have to name the people who made something, with their address
SELF = "tools/private.py"


def files(folder):
    """What git would take, or everything in a folder."""
    if folder == ROOT:
        r = subprocess.run(["git", "ls-files", "-co", "--exclude-standard", "-z"], cwd=ROOT, capture_output=True, text=True)
        if r.returncode == 0:
            return [n for n in r.stdout.split("\0") if n and os.path.isfile(os.path.join(ROOT, n))]
    out = []
    for base, dirs, names in os.walk(folder):
        dirs[:] = [d for d in dirs if d not in (".git", "target", "dist", "__pycache__", "node_modules")]
        out += [os.path.relpath(os.path.join(base, n), folder).replace(os.sep, "/") for n in names]
    return sorted(out)


def look(folder):
    found = []
    for n in files(folder):
        if FILES.search(n):
            found.append((n, 0, "a file that usually holds secrets", ""))
        path = os.path.join(folder, n)
        if os.path.getsize(path) > 95e6:
            found.append((n, 0, "a file that is too big for GitHub", ""))
        if SKIP.search(n) or n == SELF:
            continue
        with open(path, encoding="utf-8", errors="replace") as f:
            for i, line in enumerate(f, 1):
                if "not-private" in line:
                    continue
                for what, pattern in LOOK:
                    m = re.search(pattern, line)
                    if m:
                        found.append((n, i, what, m.group(0)))
                if os.path.basename(n) not in PEOPLE:
                    for m in MAIL.finditer(line):
                        found.append((n, i, "the mail address of somebody", m.group(0)))
    return found


def main():
    folder = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT
    found = look(folder)
    for n, i, what, text in found:
        # (the thing itself is not shown in full: what a machine writes can be read by others)
        print(f"{n}{':' + str(i) if i else ''}  {what}{': ' + text[:6] + '...' if text else ''}")
    if found:
        sys.exit(f"\n{len(found)} thing{'s' if len(found) > 1 else ''} should not be public. If a key was in here before, it is not enough to delete it: make a new one.")
    print(f"{len(files(folder))} files, nothing private in them")


if __name__ == "__main__":
    main()
