#!/usr/bin/env python3
# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
"""Puts this folder on GitHub: the code, the website, and a release for macOS, Windows and Linux. A project that is there
already is repaired.

    python3 publish.py             asks what it has to know, shows what it is going to do, and asks once more before it does it
    python3 publish.py my-name     the same, for the project with this name
    python3 publish.py --status    says what works on GitHub and what is missing. It changes nothing
    python3 publish.py --again     starts the parts once more that have failed on GitHub
    python3 publish.py --sign      downloads without a warning from macOS and Windows: what it takes, and where to fill it in

The finished packages in dist/ go into the release right away. On a Mac the version for macOS is built on the spot and goes
along. GitHub then builds all of them once more on its own machines.

It uses git and the command line tool of GitHub (https://cli.github.com). When one is missing it gets it, and it starts the
sign-in of GitHub in your browser. It never sees your password. Nothing on GitHub is ever deleted: what was in a project
before stays in its history. The way without a terminal, and every step in words: docs/PUBLISHING.md
"""
import base64, hashlib, json, os, platform, re, shlex, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True
sys.path[:0] = [ROOT, os.path.join(ROOT, "tools")]
import build, ready

HUB = "https://github.com"
ABOUT = "Turns the music you play into a show of words, and into games. For macOS, Windows, Linux and the browser."
TOPICS = ["lyrics", "music", "music-visualizer", "karaoke", "rhythm-game", "spotify", "mods", "webgl", "rust", "swift"]
MARK = "Published with publish.py"
REPORT = "github-report.txt"
MACLOG = "mac-build-report.txt"
NEEDED = ("README.md", "VERSION", ".github/workflows/release.yml", ".github/workflows/pages.yml", ".github/workflows/check.yml", "src/parts.txt")
WAIT = float(os.environ.get("LYRICS_WAIT", "15"))  # seconds between two looks at GitHub
CALL = os.environ.get("LYRICS_CALL", "python3 publish.py")  # what the person types to start this again
MAC = sys.platform == "darwin"
STEPS = 6 if MAC else 5


class Stop(Exception):
    """Ends it with a sentence that says what to do."""


# ----- talking to the person, to git and to GitHub
def say(text=""):
    print(text, flush=True)


def step(n, text):
    say(f"\n[{n}/{STEPS}] {text}")


def yes(question, usual=False):
    if "--yes" in sys.argv:
        return usual
    a = input(f"{question} [{'Y/n' if usual else 'y/N'}] ").strip().lower()
    return usual if not a else a in ("y", "yes")


def run(*args, live=False):
    """(did it work, what it said). live: the person sees it and can answer."""
    try:
        r = subprocess.run(args, cwd=ROOT, capture_output=not live, text=True, encoding="utf-8", errors="replace")
    except OSError as e:
        return False, str(e)
    return r.returncode == 0, ((r.stdout or "") + ("\n" + r.stderr if r.stderr else "")).strip()


def git(*args, fine=False):
    # (settings of this computer that would leave files out, ask for a signature, or break up a big upload do not count here)
    ok, said = run("git", "-c", "core.excludesFile=", "-c", "commit.gpgsign=false", "-c", "http.postBuffer=157286400", *args)
    if not ok and not fine:
        raise Stop(f"git {args[0]} did not work:\n{said}")
    return said if not fine else (ok, said)


def api(path, method="GET", raw=None, **fields):
    """Asks GitHub. (did it work, the answer)"""
    args = ["gh", "api", "-X", method, "-H", "Accept: application/vnd.github+json", path]
    for k, v in fields.items():
        for x in v if isinstance(v, list) else [v]:
            args += ["-F" if isinstance(x, (bool, int)) else "-f", f"{k}{'[]' if isinstance(v, list) else ''}={str(x).lower() if isinstance(x, bool) else x}"]
    try:
        r = subprocess.run(args, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    except OSError as e:
        return False, str(e)
    try:
        return r.returncode == 0, json.loads(r.stdout) if r.stdout.strip() else {}
    except ValueError:
        return r.returncode == 0, (r.stdout + r.stderr).strip()


def fetch(url, to=os.devnull, *more):
    """Gets something from the internet with curl, which every system has. (did it work, what it said)"""
    return run("curl", "-sSL", "--retry", "2", "-m", "600", "-o", to, *more, url)


def look(url):
    """The number that a website answers with, 0 when it does not."""
    said = fetch(url, os.devnull, "-w", "%{http_code}")[1]
    m = re.match(r"\d{3}", said)
    return int(m.group()) if m else 0


def tidy(path):
    home = os.path.expanduser("~")
    return "~" + path[len(home) :] if path.startswith(home + os.sep) else path


def few(names, n=6):
    names = list(names)
    return ", ".join(names[:n]) + (f" and {len(names) - n} more" if len(names) > n else "")


# ----- 1. git and gh
def how_to_get(tools):
    """The command that installs what is missing here, and what to say when there is none."""
    has = shutil.which
    if has("pacman") and sys.platform.startswith("linux"):
        return ["sudo", "pacman", "-S", "--needed", *[{"gh": "github-cli"}.get(t, t) for t in tools]]
    for name, words in (("apt", ["install"]), ("dnf", ["install"]), ("zypper", ["install"])):
        if has(name) and sys.platform.startswith("linux"):
            return ["sudo", name, *words, *tools]
    if has("brew"):
        return ["brew", "install", *tools]
    if has("winget"):
        return ["winget", "install", "--source", "winget", *[{"git": "Git.Git", "gh": "GitHub.cli"}[t] for t in tools]]
    return None


def own_gh():
    """gh in a folder of this project, straight from GitHub. It needs no administrator, and nothing else is installed."""
    system = {"darwin": "macOS", "linux": "linux", "win32": "windows"}.get(sys.platform)
    chip = {"x86_64": "amd64", "amd64": "amd64", "arm64": "arm64", "aarch64": "arm64"}.get(platform.machine().lower())
    if not system or not chip or not shutil.which("curl"):
        return False
    home = os.path.join(ROOT, "dist", "gh")
    shutil.rmtree(home, ignore_errors=True)
    os.makedirs(home)
    page = f"{HUB}/cli/cli/releases"
    ok, said = fetch(f"{page}/latest", os.devnull, "-w", "%{url_effective}")
    m = re.search(r"/tag/v([\d.]+)", said)
    if not ok or not m:
        return False
    name = f"gh_{m.group(1)}_{system}_{chip}" + (".tar.gz" if system == "linux" else ".zip")
    sums, pack = os.path.join(home, "sums.txt"), os.path.join(home, name)
    for n, to in ((f"gh_{m.group(1)}_checksums.txt", sums), (name, pack)):
        if not fetch(f"{page}/download/v{m.group(1)}/{n}", to, "-f")[0]:
            return False
    with open(pack, "rb") as f, open(sums, encoding="utf-8") as g:
        if f"{hashlib.sha256(f.read()).hexdigest()}  {name}" not in g.read().splitlines():
            say("  The download was damaged.")
            return False
    shutil.unpack_archive(pack, home)
    os.remove(pack)
    program = "gh.exe" if system == "windows" else "gh"
    for base, _, names in os.walk(home):
        if program in names:
            os.chmod(os.path.join(base, program), 0o755)
            os.environ["PATH"] = base + os.pathsep + os.environ["PATH"]
            return run("gh", "--version")[0]
    return False


def tools():
    step(1, "The tools: git and gh")
    for base, _, names in os.walk(os.path.join(ROOT, "dist", "gh")):  # (from the last time)
        if {"gh", "gh.exe"} & set(names):
            os.environ["PATH"] += os.pathsep + base
    missing = [t for t in ("git", "gh") if not shutil.which(t)]
    if missing == ["gh"]:
        say("  gh is missing, the tool that GitHub has made for working from here.")
        if yes("  Get it from github.com now? It only goes into this folder.", True) and own_gh():
            missing = []
    if missing:
        command = how_to_get(missing)
        if not command:
            where = {"git": "https://git-scm.com", "gh": "https://cli.github.com" + (", press Download for Mac" if MAC else "")}
            raise Stop("\n".join(["Please install this first, open a new terminal, and start again:"] + [f"  {t}: {where[t]}" for t in missing]))
        say(f"  {' and '.join(missing)} {'is' if len(missing) < 2 else 'are'} missing. This gets {'it' if len(missing) < 2 else 'them'}:\n    {' '.join(command)}")
        if not yes("  Run it now?", True) or not run(*command, live=True)[0]:
            old = "\nIf pacman says that a file was not found, bring the system up to date first: sudo pacman -Syu" if "pacman" in command else ""
            raise Stop("Run the command above, open a new terminal, and start again." + old)
        missing = [t for t in missing if not shutil.which(t)]
        if missing:
            raise Stop("Installed. Now open a new terminal and start again.")
    say("  Both are here.")


# ----- 2. the account
def account():
    step(2, "Your account on GitHub")
    if not run("gh", "auth", "status", "--hostname", "github.com")[0]:
        for k in ("GH_TOKEN", "GITHUB_TOKEN"):
            if os.environ.get(k):
                raise Stop(f"The variable {k} is set in this terminal, but GitHub does not accept it.\nType  unset {k}  and start again.")
        say("  You are not signed in yet. This is what happens next:")
        say("    1. A code with eight characters appears here. Copy it.")
        say("    2. Press Enter. GitHub opens in your browser. Sign in there, or make a free account.")
        say("    3. Paste the code, press Continue, then Authorize.")
        say("    4. Come back to this window.\n")
        if not run("gh", "auth", "login", "--hostname", "github.com", "--git-protocol", "https", "--web", "--scopes", "workflow", live=True)[0]:
            raise Stop("The sign-in did not work. Start again to try it once more.")
    # files that tell GitHub what to do need a permission of their own
    ok, said = run("gh", "api", "-i", "user")
    if not ok:
        raise Stop("GitHub does not answer. Is there a connection to the internet?\n" + said[-600:])
    can = re.search(r"^x-oauth-scopes:(.*)$", said, re.M | re.I)
    if can and not {"repo", "workflow"} <= {x.strip() for x in can.group(1).split(",")}:
        say("  GitHub has to allow one more thing: changing the files that build the app. The steps are the same as for signing in.")
        if not run("gh", "auth", "refresh", "--hostname", "github.com", "--scopes", "repo,workflow", live=True)[0]:
            raise Stop("Without this permission GitHub refuses the project. Start again to try it once more.")
    ok, me = api("user")
    if not ok:
        raise Stop(f"GitHub does not say who you are: {me}")
    say(f"  You are {me['login']}.")
    return me


# ----- 3. the project
def where_it_is():
    """owner/name when this folder is connected to a project already."""
    if not os.path.isdir(os.path.join(ROOT, ".git")):
        return ""
    ok, url = git("config", "--get", "remote.origin.url", fine=True)
    m = re.search(r"github\.com[:/]([\w.-]+/[\w.-]+?)(?:\.git)?/?$", url if ok else "")
    return m.group(1) if m else ""


def clean(name):
    return re.sub(r"[^\w.-]+", "-", name, flags=re.A).strip("-.")[:90]


def choose(me):
    """(owner/name, what GitHub knows about it or None when it is new)"""
    step(3, "The project")
    named = [a for a in sys.argv[1:] if not a.startswith("-")]
    full = where_it_is()
    if named:
        full = named[0] if "/" in named[0] else f"{me['login']}/{clean(named[0])}"
    elif full and not api(f"repos/{full}")[0]:
        full = ""  # (it was never made, or it is gone)
    if not full:
        ok, mine = api("user/repos?affiliation=owner&sort=pushed&per_page=100")
        near = [r for r in mine if re.search(r"lyric", f"{r['name']} {r.get('description') or ''}", re.I)] if ok and isinstance(mine, list) else []
        if near:
            say("  You have these already:")
            for i, r in enumerate(near, 1):
                say(f"    {i}  {r['name']}  ({'private' if r['private'] else 'public'}, last changed {(r.get('pushed_at') or '')[:10]})")
            say(f"    {len(near) + 1}  make a new one")
            a = "1" if "--yes" in sys.argv else input("  Which one should become this folder? Type the number. [1] ").strip() or "1"
            if a.isdigit() and 1 <= int(a) <= len(near):
                full = near[int(a) - 1]["full_name"]
            elif a != str(len(near) + 1):
                raise Stop("That number is not in the list. Nothing was changed.")
        if not full:
            a = "" if "--yes" in sys.argv else input("  What should the new project be called? [lyrics] ")
            full = f"{me['login']}/{clean(a) or 'lyrics'}"
    ok, repo = api(f"repos/{full}")
    if not ok:
        if full.split("/")[0].lower() != me["login"].lower():
            raise Stop(f"There is no project {full}, or you are not allowed to change it.")
        return full, None
    full = repo["full_name"]  # (a renamed project answers under its new name)
    if repo.get("archived"):
        raise Stop(f"{full} is archived. Open {HUB}/{full}/settings, scroll down, press Unarchive, and start again.")
    if not (repo.get("permissions") or {}).get("push", True):
        raise Stop(f"You are not allowed to change {full}.")
    say(f"  {HUB}/{full}")
    return full, repo


# ----- 4. what is going to happen
def site_of(full):
    owner, name = full.split("/")
    return f"https://{owner.lower()}.github.io/" + ("" if name.lower() == f"{owner.lower()}.github.io" else f"{name}/")


def tree_of(commit):
    return git("rev-parse", commit + "^{tree}")


def inside(a, b):
    """Is everything of commit a in commit b already?"""
    return bool(a and b) and git("merge-base", "--is-ancestor", a, b, fine=True)[0]


def commit_of(name):
    ok, said = git("rev-parse", "-q", "--verify", name, fine=True)
    return said if ok else ""


def folder(me, full):
    """Makes this folder one that git knows, and connects it with the project."""
    if not os.path.isdir(os.path.join(ROOT, ".git")):
        git("init", "-q")
        git("symbolic-ref", "HEAD", "refs/heads/main")
    branch = git("symbolic-ref", "-q", "--short", "HEAD", fine=True)[1]
    if branch != "main" and commit_of("HEAD"):
        raise Stop(f"This folder is on the branch {branch or '(none)'}. Only main is published. Type  git switch main  and start again.")
    git("symbolic-ref", "HEAD", "refs/heads/main")
    # an address that shows nothing about you, and the sign-in of gh. Both count for this folder alone
    if not git("config", "--local", "user.email", fine=True)[0]:
        git("config", "--local", "user.name", me["login"])
        git("config", "--local", "user.email", f"{me['id']}+{me['login']}@users.noreply.github.com")
    git("config", "--local", "--replace-all", f"credential.{HUB}.helper", "")
    git("config", "--local", "--add", f"credential.{HUB}.helper", "!" + shlex.quote((shutil.which("gh") or "gh").replace(os.sep, "/")) + " auth git-credential")
    git("config", "--local", "core.autocrlf", "false")
    if where_it_is().lower() != full.lower():
        git("remote", "rename", "origin", "before", fine=True)
        git("remote", "add", "origin", f"{HUB}/{full}.git")


def together(base, mine):
    """Brings what was changed on GitHub in the meantime into this folder, when both changes fit together."""
    git("add", "-A")
    if tree_of(mine) != git("write-tree"):
        git("commit", "-q", "-m", f"Lyrics {build.version()}", "-m", MARK)
        mine = commit_of("HEAD")
    ok, said = git("merge", "-q", "-m", "Changes from GitHub", "-m", MARK, base, fine=True)
    if not ok:
        git("merge", "--abort", fine=True)
        return mine
    names = git("diff", "--name-only", mine, "HEAD").splitlines()
    if names:
        say(f"  These were changed on GitHub, and are in this folder now, too: {few(names)}")
    return commit_of("HEAD")


# the lines that install the app, in the guides. They have to carry the address of this website
LINES = re.compile(r"https://[\w.-]+\.github\.io/(?:[\w.-]+/)?(?=install\.(?:sh|ps1))")


def lines_in_guides(full):
    changed = False
    for n in ["README.md"] + ["docs/" + n for n in sorted(os.listdir(os.path.join(ROOT, "docs"))) if n.endswith(".md") and n != "EVERYTHING.md"]:
        path = os.path.join(ROOT, n)
        with open(path, encoding="utf-8", newline="") as f:
            old = f.read()
        new = LINES.sub(site_of(full), old)
        if new != old:
            changed = True
            with open(path, "w", encoding="utf-8", newline="") as f:
                f.write(new)
    if changed:
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "everything.py")], cwd=ROOT, stdout=subprocess.DEVNULL)


def prepare(me, full, repo):
    """Everything on this computer: a commit with exactly this folder, on top of what GitHub has. Returns what is different."""
    bad = [n for n in NEEDED if not os.path.isfile(os.path.join(ROOT, n))]
    if bad:
        raise Stop(f"Parts of the project are missing here: {few(bad)}\nUnpack the download once more, and start publish.py from there.")
    try:
        build.check()
    except build.Trouble as e:
        raise Stop(f"The app cannot be put together: {e}")
    folder(me, full)
    lines_in_guides(full)
    if subprocess.run([sys.executable, os.path.join(ROOT, "tools", "private.py")], cwd=ROOT).returncode:
        raise Stop("There is something private in the folder (see above). Take it out and start again. Nothing was published.")
    base = ""  # what GitHub has. Empty for a new project, and for one without anything in it
    if repo:
        ok, said = git("fetch", "-q", "--prune", "origin", fine=True)
        if not ok:
            raise Stop(f"The project could not be fetched from GitHub:\n{said}")
        base = commit_of(f"refs/remotes/origin/{repo['default_branch']}")
    mine = commit_of("HEAD")
    if base and mine and not inside(base, mine):
        mine = together(base, mine)
    git("add", "-A")
    tree, over = git("write-tree"), []
    if not base or inside(base, mine):
        parents = [mine] if mine else []
    else:
        parents = [base, mine] if mine and git("merge-base", base, mine, fine=True)[0] else [base]
        # what was changed on the website of GitHub since the last time, and would be replaced now
        last = git("log", base, f"--grep=^{MARK}", "-1", "--format=%H")
        if last and last != base:
            there = set(git("diff", "--name-only", last, base).splitlines())
            over = sorted(there & set(git("diff", "--name-only", base, tree).splitlines()))
    if len(parents) == 1 and tree_of(parents[0]) == tree:
        new = parents[0]
    else:
        new = git("commit-tree", tree, *[x for p in parents for x in ("-p", p)], "-m", f"Lyrics {build.version()}", "-m", MARK)
    git("update-ref", "refs/heads/main", new)
    git("reset", "-q")
    rows = [l.split("\t") for l in git("diff", "--name-status", "-M", base, new).splitlines()] if base else []
    return {
        "new": new,
        "base": base,
        "over": over,
        "files": len(git("ls-tree", "-r", "--name-only", new).splitlines()),
        "added": sum(r[0][0] in "AC" for r in rows),
        "changed": sum(r[0][0] in "MT" for r in rows),
        "moved": sum(r[0][0] == "R" for r in rows),
        "gone": [r[1] for r in rows if r[0][0] == "D"],
        "deep": bool(base) and not git("ls-tree", "-r", "--name-only", base, ".github/workflows/"),
    }


def show_plan(full, repo, d, public, packages):
    say("\n  This is what happens now:")
    if not repo:
        say(f"    - A new public project: {HUB}/{full}\n      Everybody can see it. {d['files']} files.")
    elif d["base"] and d["new"] == d["base"]:
        say(f"    - {full} has these {d['files']} files already. Only what is around them is checked and repaired.")
    else:
        say(f"    - {full} becomes exactly this folder: {d['files']} files.")
        if d["base"]:
            say(f"      {d['added']} new, {d['changed']} changed, {d['moved']} moved, {len(d['gone'])} taken out" + (f" ({few(d['gone'], 4)})" if d["gone"] else ""))
            say("      Nothing is lost. What is there now stays in the history of the project.")
        if d["deep"]:
            say("      (GitHub did not build anything so far, because the folder .github was missing or lay too deep. That is repaired.)")
        if d["over"]:
            say(f"      These were changed on GitHub after the last time and are replaced by the ones here: {few(d['over'])}")
    say(f"    - The website: {site_of(full)}" if public else "    - No website: for a private project GitHub wants a paid account")
    if repo and not lacking(full):
        say(f"    - Version {build.version()} is out already and stays as it is. Only the code and the website change.")
        return
    say(f"    - The page Releases gets version {build.version()}:")
    for system, mark in SYSTEMS.items():
        files = few(n for n in packages if n.startswith(mark))
        if system == "macOS" and MAC:
            files = "Lyrics-macOS.dmg, built on this Mac in a few minutes"
        say(f"        {system:<9}{files or 'built by GitHub, in about half an hour'}")
    if not android_there(full, repo):
        say("    - The app for Android gets a signature: a key is made on this computer and kept as a secret of the project on GitHub")
    say("    - GitHub then tries the app, builds it once more for all systems, and puts these files into the release")


# ----- 5. doing it
def settings(full, repo, public):
    """Everything around the code that has to be switched on. Returns the sentences about what only the person can do."""
    left = []
    ok, a = api(f"repos/{full}/actions/permissions")
    if ok and (not a.get("enabled") or a.get("allowed_actions") != "all"):
        api(f"repos/{full}/actions/permissions", "PUT", enabled=True, allowed_actions="all")
        say("  Actions are switched on.")
    repo = repo or {}
    repo.get("topics") or api(f"repos/{full}/topics", "PUT", names=TOPICS)
    repo.get("description") or api(f"repos/{full}", "PATCH", description=ABOUT)
    repo.get("homepage") or not public or api(f"repos/{full}", "PATCH", homepage=site_of(full))
    api(f"repos/{full}/private-vulnerability-reporting", "PUT")
    if public and not website_on(full):
        left.append(f"Switch on the website: {HUB}/{full}/settings/pages, Source, GitHub Actions. Then once more: {CALL}")
    return left


def website_on(full):
    ok, p = api(f"repos/{full}/pages")
    if not ok:
        ok, p = api(f"repos/{full}/pages", "POST", build_type="workflow")
        ok and say("  The website is switched on.")
    elif p.get("build_type") != "workflow":
        ok = api(f"repos/{full}/pages", "PUT", build_type="workflow")[0]
        ok and say("  The website now comes from GitHub Actions. It was set to a branch before.")
    if ok:
        # GitHub lets only one branch publish the website, and remembers the name it had back then
        env = f"repos/{full}/environments/github-pages"
        known, e = api(env)
        if known and (e.get("deployment_branch_policy") or {}).get("custom_branch_policies"):
            api(env + "/deployment-branch-policies", "POST", name="main")
    return ok


def wants_pull(full):
    """The rule for main that says: only through a pull request. None when there is no such rule (or none that applies to everybody)."""
    ok, rules = api(f"repos/{full}/rules/branches/main")
    found = [x.get("parameters") or {} for x in rules if x.get("type") == "pull_request"] if ok and isinstance(rules, list) else []
    return found or None


def push(full):
    """Brings the folder to main. Returns the commit that main is at afterwards."""
    if commit_of("refs/remotes/origin/main") == commit_of("HEAD"):
        return commit_of("HEAD")
    if wants_pull(full):
        return pull(full)
    for way in ((), ("-c", "http.version=HTTP/1.1")):
        ok, said = git(*way, "push", "-q", "-u", "origin", "main", fine=True)
        if ok:
            return commit_of("HEAD")
        if not re.search(r"RPC failed|HTTP 4\d\d|HTTP 5\d\d|unexpected disconnect|timed out|hung up", said):
            break
        say("  The upload broke off. Once more, in another way.")
    if "workflow" in said and "scope" in said:
        raise Stop("GitHub wants one more permission. Type this, follow it, and start again:\n  gh auth refresh --hostname github.com --scopes repo,workflow")
    if "through a pull request" in said:
        return pull(full)
    if "GH013" in said or "push protection" in said.lower():
        raise Stop(f"GitHub has a rule against this upload. It says:\n{said[-1500:]}")
    if "protected branch" in said:
        raise Stop(f"The branch main is protected. Open {HUB}/{full}/settings/rules and {HUB}/{full}/settings/branches, take the rule away, and start again.")
    raise Stop(f"The upload did not work:\n{said[-1500:]}")


def pull(full):
    """The way around by the front door: a branch, a pull request, and that one is merged into main. For projects with a rule for main."""
    v, owner = build.version(), full.split("/")[0]
    branch, title = f"lyrics-{v}", f"Lyrics {v}"
    say(f"  The branch main only takes pull requests, so this goes by way of the branch {branch}.")
    for way in ((), ("-c", "http.version=HTTP/1.1")):
        # (the branch belongs to this command. One that was left over from the last try is replaced)
        ok, said = git(*way, "push", "-q", "--force", "origin", f"HEAD:refs/heads/{branch}", fine=True)
        if ok:
            break
    if "workflow" in said and "scope" in said:
        raise Stop("GitHub wants one more permission. Type this, follow it, and start again:\n  gh auth refresh --hostname github.com --scopes repo,workflow")
    if not ok:
        raise Stop(f"The branch {branch} could not be uploaded:\n{said[-1500:]}")
    ok, there = api(f"repos/{full}/pulls?state=open&base=main&head={owner}:{branch}")
    p = there[0] if ok and isinstance(there, list) and there else None
    if not p:
        ok, p = api(f"repos/{full}/pulls", "POST", title=title, head=branch, base="main", body=MARK)
        if not ok:
            raise Stop(f"The pull request could not be made: {why(p)}\nThe branch {branch} is online. Make it here: {HUB}/{full}/compare/main...{branch}")
    page = p.get("html_url") or f"{HUB}/{full}/pull/{p['number']}"
    say(f"  The pull request: {page}")
    rules = wants_pull(full) or []
    ok, said = api(f"repos/{full}/pulls/{p['number']}/reviews")
    approved = ok and isinstance(said, list) and any(x.get("state") == "APPROVED" for x in said)
    if not approved and max([x.get("required_approving_review_count") or 0 for x in rules] or [0]) > 0:
        raise Stop(f"""The rule for main also wants somebody else to approve the pull request, and GitHub does not let you approve your own.
Two ways to go on:
  - Somebody else with access opens {page} and approves it. Then start this again.
  - Or open {HUB}/{full}/settings/rules, click the rule, set "Required approvals" to 0, press Save changes, and start this again.""")
    hows = [m for m in ("merge", "squash", "rebase") if all(m in (x.get("allowed_merge_methods") or [m]) for x in rules)] or ["merge"]
    waited, end = False, time.time() + 60 * 60
    while True:
        for how in list(hows):
            texts = {} if how == "rebase" else {"commit_title": title, "commit_message": MARK}
            ok, m = api(f"repos/{full}/pulls/{p['number']}/merge", "PUT", merge_method=how, **texts)
            if ok:
                break
            if re.search(r"(merge commits|squash merges|rebase merges|linear history).*(not allowed|required|must not)|must not contain merge", why(m), re.I) and len(hows) > 1:
                hows.remove(how)  # (the project does not want this kind)
                continue
            break
        if ok:
            break
        ok, now = api(f"repos/{full}/pulls/{p['number']}")
        if ok and now.get("merged"):
            break
        state = now.get("mergeable_state") if ok else ""
        ok, tests = api(f"repos/{full}/commits/{commit_of('HEAD')}/check-runs?per_page=100")
        tests = (tests.get("check_runs") or []) if ok and isinstance(tests, dict) else []
        failed = [t["name"] for t in tests if t.get("conclusion") in ("failure", "timed_out", "cancelled")]
        # GitHub thinks for a moment about every new pull request. And a rule can ask for the tests first
        early = time.time() < end - 59 * 60
        if state == "dirty" or time.time() > end or not (early or re.search(r"status check|expected|in progress", why(m), re.I)) or (failed and not early):
            raise Stop(f"GitHub does not merge the pull request yet: {why(m)}" + (f"\nThese tests did not go well: {few(failed)}" if failed else "") + f"\nOpen {page}, look at what it says at the bottom, and press Merge there. Then start this again.")
        if not waited and not early:
            say("  The rule wants the tests to go well first. That takes up to half an hour. Leave this window open.")
            waited = True
        time.sleep(min(WAIT * 2, 15))
    # main has the same files now, in a commit of its own
    git("fetch", "-q", "--prune", "origin")
    new = commit_of("refs/remotes/origin/main")
    if tree_of(new) != tree_of("HEAD"):
        raise Stop(f"The pull request is merged, but main is not the same as this folder. Somebody changed it meanwhile. Start again: {CALL}")
    git("update-ref", "refs/heads/main", new)
    git("reset", "-q")
    api(f"repos/{full}/git/refs/heads/{branch}", "DELETE")
    say("  It is merged into main.")
    return new


def why(answer):
    return str(answer.get("message") if isinstance(answer, dict) else answer)[:400]


def assets(full):
    """The files in the release of this version. None when there is no such release."""
    ok, r = api(f"repos/{full}/releases/tags/v{build.version()}")
    return {a["name"] for a in r.get("assets", [])} if ok else None


def release(full, packages):
    """Finished packages go online, so that there is something to download from the first minute on. Those that are there stay."""
    v, there = "v" + build.version(), assets(full)
    missing = [p for n, p in packages.items() if n not in (there or ())]
    if not missing:
        return
    say(f"  Uploading {few(os.path.basename(p) for p in missing)} ({sum(os.path.getsize(p) for p in missing) / 1e6:.0f} MB) ...")
    if there is None:
        notes = os.path.join(ROOT, "dist", "notes.md")
        env = dict(os.environ, LYRICS_REPO=full, PYTHONIOENCODING="utf-8")
        text = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "notes.py"), "--first"], cwd=ROOT, env=env, capture_output=True, text=True, encoding="utf-8").stdout
        with open(notes, "w", encoding="utf-8") as f:
            f.write(text)
        ok, said = run("gh", "release", "create", v, *missing, "--repo", full, "--target", "main", "--title", f"Lyrics {build.version()}", "--notes-file", notes)
        os.remove(notes)
    else:
        ok, said = run("gh", "release", "upload", v, *missing, "--repo", full)
    if not ok and not {os.path.basename(p) for p in missing} <= (assets(full) or set()):  # (GitHub can have been faster)
        say(f"  That did not work, so this waits for GitHub to build it. ({said[-300:]})")


def mac_version(full):
    """Builds the version for macOS on this Mac. When that does not work, GitHub does it."""
    name, log = "Lyrics-macOS.dmg", os.path.join(ROOT, MACLOG)
    if name in ready.packages() and ready.made_for().get(name) == full:
        return say("  It was built already.")
    say("  Building it, for Apple chips and Intel chips. This takes a few minutes.")
    env = dict(os.environ, LYRICS_REPO=full, LYRICS_OLDER=os.path.join(ROOT, "dist", "mac"), PYTHONDONTWRITEBYTECODE="1", PYTHONUNBUFFERED="1")
    with open(log, "w", encoding="utf-8") as f:
        p = subprocess.Popen([sys.executable, os.path.join(ROOT, "ports", "macos", "package.py"), "--any"], cwd=ROOT, env=env, stdout=f, stderr=subprocess.STDOUT)
        began, told = time.time(), 0
        while p.poll() is None:
            time.sleep(0.2)
            if time.time() - began > told + 30:
                told += 30
                say(f"    still at it ({told // 60}:{told % 60:02})")
    if p.returncode or not os.path.isfile(os.path.join(ready.DIST, name)):
        say("  It could not be built on this Mac. No harm done: GitHub builds it, in about half an hour.")
        return say(f"  The reason is in the file {MACLOG}, in the folder {tidy(ROOT)}.")
    with open(log, encoding="utf-8") as f:
        text = f.read()
    one, old = "Only for Macs" in text, "With an older window" in text
    old or os.remove(log)  # (then it says why)
    ready.add(name, full)
    say("  Built." + (" It only runs on Macs with the same kind of chip as this one, until GitHub has built the one for all." if one else "") + (f" With an older window around it, because the new one could not be built here. {MACLOG} says why." if old else ""))


def show_release(full):
    """What is on the page Releases right now, system by system. True when all are there."""
    have = assets(full) or set()
    say(f"\n  On the page Releases, version {build.version()}:")
    for system, mark in SYSTEMS.items():
        files = sorted(n for n in have if n.startswith(mark))
        say(f"    {'ok' if files else 'waits':<7}{system:<9}{', '.join(files) or 'GitHub builds it, in about half an hour'}")
    page = f"{HUB}/{full}/releases"
    say(f"  {page}")
    if have and MAC and sys.stdout.isatty() and "--yes" not in sys.argv:
        run("open", page)
    return all(any(n.startswith(m) for n in have) for m in SYSTEMS.values())


SYSTEMS = {"macOS": "Lyrics-macOS", "Windows": "Lyrics-Windows", "Linux": "Lyrics-Linux", "Android": "Lyrics-Android"}
FILES = {"macOS": "Lyrics-macOS.dmg", "Windows": "Lyrics-Windows-setup.exe", "Linux": "Lyrics-Linux-x86_64.tar.gz", "Android": "Lyrics-Android.apk", "Checksums": "SHA256SUMS.txt"}


def lacking(full):
    """What is not in the newest release yet, by the name of the system."""
    have = assets(full) or set()
    return {k: n for k, n in FILES.items() if n not in have}


# ----- watching GitHub at work
SIGN = {"success": "ok", "skipped": "--", "neutral": "--", "failure": "FAILED", "cancelled": "stopped", "timed_out": "FAILED", "startup_failure": "FAILED"}
BAD = ("failure", "timed_out", "startup_failure", "cancelled")


def runs(full, commit="", old=()):
    """The newest run of each workflow. old: numbers of runs that do not count any more."""
    ok, r = api(f"repos/{full}/actions/runs?per_page=30" + (f"&head_sha={commit}" if commit else "&branch=main"))
    last = {}
    for x in (r.get("workflow_runs") or []) if ok and isinstance(r, dict) else []:
        if x["name"] in ("Release", "Website") and x["id"] not in old:
            last.setdefault(x["name"], x)
    return last


def jobs(full, one):
    ok, r = api(f"repos/{full}/actions/runs/{one['id']}/jobs?per_page=60")
    return r.get("jobs", []) if ok and isinstance(r, dict) else []


def watch(full, commit, old=(), want=("Release", "Website")):
    """Tells about every job when it is done. True when all went well."""
    seen, began = {}, time.time()
    say(f"  Watching {HUB}/{full}/actions. The website takes about 2 minutes, the release about 30.")
    say("  You can close this window or press Ctrl and C: GitHub goes on without you.\n")
    while True:
        last = runs(full, commit, old)
        for one in last.values():
            for j in jobs(full, one):
                if j["status"] == "completed" and seen.get(j["id"]) != j["conclusion"]:
                    seen[j["id"]] = j["conclusion"]
                    say(f"    {SIGN.get(j['conclusion'], j['conclusion']):<8}{re.sub(r'^Check / ', '', j['name'])}")
        late = time.time() - began > 180
        if last and all(x["status"] == "completed" for x in last.values()) and (late or set(want) <= set(last)):
            return all(x["conclusion"] == "success" for x in last.values())
        if not last and late:
            say("    GitHub has not started anything. Open the page above: there may be a button that allows it.")
            return False
        if time.time() - began > 3 * 3600:
            return False
        time.sleep(WAIT)


def report(full, commit=""):
    """What went wrong, in a file that can be sent to somebody who helps."""
    out, short = [f"Lyrics {build.version()}, {HUB}/{full}, {time.strftime('%Y-%m-%d %H:%M')}, {platform.platform()}"], []
    for one in runs(full, commit).values():
        for j in jobs(full, one):
            if j.get("conclusion") in BAD:
                part = next((s["name"] for s in j.get("steps") or [] if s.get("conclusion") in BAD), "")
                short.append(f"{j['name']}" + (f", at the step \"{part}\"" if part else ""))
                ok, log = api(f"repos/{full}/actions/jobs/{j['id']}/logs")
                lines = [re.sub(r"^\S+Z ", "", l) for l in str(log).splitlines()]
                stop = next((i for i, l in enumerate(lines) if l.startswith("##[error]")), len(lines))
                out += ["", f"===== {one['name']}: {j['name']} | {part}", j.get("html_url", ""), *lines[max(0, stop - 60) : stop + 3]]
    if short:
        with open(os.path.join(ROOT, REPORT), "w", encoding="utf-8") as f:
            f.write("\n".join(out) + "\n")
    return short


def again(full, commit=""):
    n = 0
    for one in runs(full, commit).values():
        if one.get("conclusion") in BAD:
            n += api(f"repos/{full}/actions/runs/{one['id']}/rerun-failed-jobs", "POST")[0] or api(f"repos/{full}/actions/runs/{one['id']}/rerun", "POST")[0]
    return n


def status(full, repo):
    """What works and what does not. Changes nothing."""
    fix = []

    def line(ok, good, bad="", how=""):
        say(f"  {'ok' if ok else 'MISSING':<9}{good if ok else bad}")
        ok or not how or how in fix or fix.append(how)

    mend = f"{CALL}   repairs this"
    line(not repo["private"], "The project is public", "The project is private: no website, and nobody can download anything", mend)
    ok, files = api(f"repos/{full}/contents/.github/workflows?ref={repo['default_branch']}")
    names = {x["name"] for x in files} if ok and isinstance(files, list) else set()
    line({"check.yml", "pages.yml", "release.yml"} <= names, "The parts that build the app are in the right place", "The folder .github/workflows is not at the top of the project, so GitHub builds nothing", mend)
    line(repo["default_branch"] == "main", "The main branch is called main", f"The main branch is called {repo['default_branch']}, but it has to be main", mend)
    ok, a = api(f"repos/{full}/actions/permissions")
    line(not ok or bool(a.get("enabled")), "Actions are on", "Actions are switched off", mend)
    ok, p = api(f"repos/{full}/pages")
    line(ok and p.get("build_type") == "workflow", "The website is switched on", "The website is switched off, or set to a branch", mend)
    code = look(site_of(full))
    line(code == 200, f"The website answers: {site_of(full)}", f"The website does not answer ({code or 'no connection'}): {site_of(full)}", "The website needs a few minutes the first time. If it stays like this: " + mend)
    now = runs(full)
    ok, r = api(f"repos/{full}/releases/latest")
    line(ok, f"The newest release is {r.get('tag_name', '')[1:]} with {len(r.get('assets', []))} files" if ok else "", "There is no release yet", mend)
    if ok:
        less = lacking(full)
        busy = any(x["status"] != "completed" for x in now.values())
        for system, n in FILES.items():
            line(system not in less, f"  {system}: {n}", f"  {system}: {n} is not in it" + (", but GitHub is still at work" if busy else ""), "" if busy else mend)
    for name, one in now.items():
        busy = one["status"] != "completed"
        line(busy or one["conclusion"] == "success", f"{name}: {'at work right now' if busy else 'went well'}", f"{name}: {one['conclusion']}, {one['html_url']}", f"{CALL} --again   starts what has failed on GitHub")
    if not fix:
        return say("\nEverything works." if not any(x["status"] != "completed" for x in now.values()) else "\nSo far everything works. GitHub is still building.")
    say("\nWhat to do:\n  " + "\n  ".join(fix))
    if report(full):
        say(f"What went wrong is in {tidy(os.path.join(ROOT, REPORT))}. Send it along when you ask somebody for help.")


def finish(full, commit, public, old=(), want=("Release", "Website")):
    good = watch(full, commit, old, want) if want else True
    if not good:
        short = report(full, commit)
        if short:
            say("\n  This did not work:\n    " + "\n    ".join(short))
            say(f"  The reason is in the file {tidy(os.path.join(ROOT, REPORT))}.")
            if yes("  Machines have bad days. Start only these parts once more?", True) and again(full, commit):
                time.sleep(WAIT)
                good = watch(full, commit, old, want)
                good or report(full, commit)
    if good and os.path.exists(os.path.join(ROOT, REPORT)):
        os.remove(os.path.join(ROOT, REPORT))
    # (a green run is not enough: what counts is what people can download)
    gone = [k for k in lacking(full) if k in SYSTEMS]
    say("\n" + ("Done. Everything is online:" if good and not gone else "This is online:"))
    say(f"  The project   {HUB}/{full}")
    if public:
        say(f"  The website   {site_of(full)}" + ("" if look(site_of(full)) == 200 else "   (give it a few minutes)"))
    if api(f"repos/{full}/releases/latest")[0]:
        say(f"  Downloads     {HUB}/{full}/releases/latest")
    if gone:
        say(f"\nNot on the page Releases yet: {few(gone)}.")
    if good and gone:
        say(f"See why:  {CALL} --status")
    if not good:
        if not gone:
            say("\nAll versions can be downloaded all the same. Only what GitHub wanted to add is missing.")
        say(f"What works and what does not:  {CALL} --status\nThe reason is in the file {REPORT}, in the folder {tidy(ROOT)}. Send it along when you ask somebody for help.")
    return good


# ----- the signature for Android
def android_there(full, repo):
    ok, said = run("gh", "secret", "list", "--repo", full) if repo else (True, "")
    return ok and {"ANDROID_KEY", "ANDROID_CERT"} <= {l.split("\t")[0].split(" ")[0] for l in said.splitlines()}


def android_key(full, repo):
    """Android takes a new version only when it carries the same signature as the old one. So the key for it is made once, on this
    computer. GitHub gets it as a secret, which nobody can read there anymore, and a copy stays here, outside of the project."""
    if android_there(full, repo):
        return True
    import tempfile

    sys.path.insert(0, os.path.join(ROOT, "ports", "android"))
    from package import fresh_key

    folder = os.path.join(os.path.expanduser("~"), ".config", "lyrics", "android-signing", full.replace("/", "-"))
    key, cert = os.path.join(folder, "key.pk8"), os.path.join(folder, "cert.pem")
    try:
        if not (os.path.isfile(key) and os.path.isfile(cert)):
            os.makedirs(folder, mode=0o700, exist_ok=True)
            with tempfile.TemporaryDirectory(dir=folder) as t:
                a, b = os.path.join(t, "key.pk8"), os.path.join(t, "cert.pem")
                fresh_key(a, b)
                os.replace(a, key)
                os.replace(b, cert)
        say("  The signature for Android:")
        for name, path in (("ANDROID_KEY", key), ("ANDROID_CERT", cert)):
            with open(path, "rb") as f:
                keep(full, name, base64.b64encode(f.read()).decode())
        say(f"    A copy is in {tidy(folder)}. Keep it, and never put it into the project: without it nobody can update the app.")
        return True
    except (OSError, subprocess.SubprocessError, Stop) as e:
        say(f"  The signature for Android could not be made, so there is no app for Android this time. ({str(e)[:200]})")
        return False


# ----- downloads without a warning
def ask(text, looks, example):
    """A value that is not secret. looks: what it has to look like."""
    while True:
        a = input(f"  {text}: ").strip().strip("\"'")
        if not a:
            raise Stop("Stopped. What was filled in before stays.")
        if re.fullmatch(looks, a):
            return a
        say(f"    That does not look right. It looks like this: {example}")


def keep(full, name, value=None, secret=True):
    """Hands a value to GitHub. Without one, the tool of GitHub asks for it: it is typed blind, and this program never sees it."""
    if value is None:
        say(f"  {name}: GitHub asks for it now. Paste it and press Enter. You will not see it.")
        ok = run("gh", "secret", "set", name, "--repo", full, live=True)[0]
        said = ""
    else:
        r = subprocess.run(["gh", "secret" if secret else "variable", "set", name, "--repo", full], input=value, capture_output=True, text=True, encoding="utf-8")
        ok, said = r.returncode == 0, r.stderr
    if not ok:
        raise Stop(f"GitHub did not take {name}. {said.strip()[-300:]}")
    say(f"    {name} is filled in.")


def certificates(full):
    names = lambda kind: {l.split("\t")[0].split()[0] for l in run("gh", kind, "list", "--repo", full)[1].splitlines() if l.strip()}
    secrets, plain = names("secret"), names("variable")
    apple, shop, azure = "APPLE_CERTIFICATE" in secrets, "STORE_NAME" in plain, "SIGN_ACCOUNT" in plain
    say(f"""
  macOS and Windows warn about a file from a browser when its maker is new to them. Three things change that:

    1  macOS: a certificate from Apple. The warning is gone completely.
       Costs 99 dollars a year: https://developer.apple.com/programs/enroll/{"      (filled in)" if apple else ""}
    2  Windows: the Microsoft Store. The warning is gone completely, for the version from the Store.
       Free for one person: https://storedeveloper.microsoft.com{"      (filled in)" if shop else ""}
    3  Windows: a signature for the files on GitHub, with Azure Artifact Signing. The file then carries your name, and
       Windows stops warning after enough people have installed it. About 10 dollars a month.{"      (filled in)" if azure else ""}

  Until then there are the lines for the terminal, without a warning: {site_of(full)}#one-line
  Every step in words: {HUB}/{full}/blob/main/docs/PUBLISHING.md#downloads-without-a-warning""")
    pick = input("\n  Which one do you want to fill in? Type the number, or only Enter to stop. ").strip()
    if pick == "1":
        apple_values(full)
    elif pick == "2":
        say("\n  These four stand in the Partner Center, on the page of your app: Product management, Product identity.")
        keep(full, "STORE_NAME", ask("Package/Identity/Name", r"[A-Za-z0-9.-]{3,50}", "12345Someone.LyricsShow"), secret=False)
        keep(full, "STORE_PUBLISHER", ask("Package/Identity/Publisher", r"CN=.+", "CN=01234567-89AB-CDEF-0123-456789ABCDEF"), secret=False)
        keep(full, "STORE_SELLER", ask("Package/Properties/PublisherDisplayName", r".{1,256}", "Someone"), secret=False)
        keep(full, "STORE_TITLE", ask("The name that you have reserved", r".{1,256}", "Lyrics Show"), secret=False)
        say("\n  With every release there now also is a package for the Store: microsoft-store, at the bottom of the page of the run.")
    elif pick == "3":
        number = r"[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}"
        say("\n  The guide says where each of these comes from. None of them is a password.")
        for name, text in (("AZURE_TENANT_ID", "Directory (tenant) ID"), ("AZURE_SUBSCRIPTION_ID", "Subscription ID"), ("AZURE_CLIENT_ID", "Application (client) ID")):
            keep(full, name, ask(text, number, "01234567-89ab-cdef-0123-456789abcdef"), secret=False)
        keep(full, "SIGN_ENDPOINT", ask("Account URI of the signing account", r"https://[a-z0-9]+\.codesigning\.azure\.net/?", "https://eus.codesigning.azure.net/"), secret=False)
        keep(full, "SIGN_PROFILE", ask("Name of the certificate profile", r"[A-Za-z0-9-]{5,100}", "lyrics-profile"), secret=False)
        # (this one comes last: it switches signing on)
        keep(full, "SIGN_ACCOUNT", ask("Name of the signing account", r"[A-Za-z][A-Za-z0-9-]{2,23}", "lyricssigning"), secret=False)
    else:
        return say("  Nothing was changed.")
    v = "v" + build.version()
    if assets(full) and yes(f"\n  Version {build.version()} is online already. Build it once more now, with this?", True):
        # (a release without its list of checksums counts as not finished, so everything is built again. The files stay until then)
        run("gh", "release", "delete-asset", v, "SHA256SUMS.txt", "--repo", full, "--yes")
        ok, said = run("gh", "workflow", "run", "release.yml", "--repo", full, "--ref", "main")
        say(f"  GitHub is building it, in about half an hour. Look at it with:  {CALL} --status" if ok else f"  That did not work: {said[-300:]}")
    else:
        say("  It counts from the next release on.")


def apple_values(full):
    say("""
  You need a certificate of the kind Developer ID Application, as a .p12 file:
    a. Xcode, Settings, Accounts, your team, Manage Certificates, +, Developer ID Application
    b. Keychain Access, My Certificates, right-click the certificate, Export, and give the file a password""")
    path = os.path.expanduser(input("  Drag the .p12 file into this window and press Enter: ").strip().strip("\"'").replace("\\ ", " "))
    if not os.path.isfile(path):
        raise Stop("There is no such file. Nothing was filled in.")
    with open(path, "rb") as f:
        data = f.read()
    if data[:1] != b"\x30" or len(data) > 40000:
        raise Stop("That is not a .p12 file. Nothing was filled in.")
    found = re.findall(r'"(Developer ID Application: .+? \([A-Z0-9]{10}\))"', run("security", "find-identity", "-v", "-p", "codesigning")[1]) if MAC else []
    if len(set(found)) == 1:
        who = found[0]
        say(f"  The certificate is: {who}")
    else:
        who = ask("The name of the certificate", r"Developer ID Application: .+ \([A-Z0-9]{10}\)", "Developer ID Application: Your Name (ABCDE12345)")
    keep(full, "APPLE_CERTIFICATE_PASSWORD")
    keep(full, "APPLE_ID", ask("The address of your Apple account", r"[^@\s]+@[^@\s]+\.\w+", "you@example.com"))
    keep(full, "APPLE_TEAM_ID", who[-11:-1])
    say("  Now an app-specific password, not the one of your account. https://account.apple.com, Sign-In and Security, App-Specific Passwords")
    keep(full, "APPLE_APP_PASSWORD")
    keep(full, "APPLE_CERTIFICATE", base64.b64encode(data).decode())
    # (this one comes last: it switches signing on)
    keep(full, "APPLE_SIGN_IDENTITY", who)
    say("\n  You can delete the .p12 file now, or keep it in a safe place. It must never go into the project.")


def main():
    if sys.version_info < (3, 8):
        raise Stop("Python 3.8 or newer is needed.")
    if {"-h", "--help"} & set(sys.argv):
        return say(__doc__)
    tools()
    me = account()
    full, repo = choose(me)
    if {"--status", "--again", "--sign"} & set(sys.argv):
        if not repo:
            raise Stop(f"There is no project {full} yet. This makes it: {CALL}")
        if "--sign" in sys.argv:
            return certificates(full)
        if "--again" in sys.argv:
            if not again(full):
                return say("  Nothing has failed. There is nothing to start again.")
            time.sleep(WAIT)
            return finish(full, "", not repo["private"])
        return status(full, repo)
    d = prepare(me, full, repo)
    public = not (repo and repo["private"])
    if not public:
        say("\n  This project is private. The website and downloads for everybody need a public one.")
        say("  Public means: everybody can see all files, also those that were in it earlier.")
        public = yes("  Make it public?")
        open_up = public
    else:
        open_up = False
    packages = ready.packages()
    show_plan(full, repo, d, public, packages)
    if not yes("\n  Go ahead?", "--yes" in sys.argv):
        raise Stop("Nothing was changed on GitHub.")

    step(4, "Putting it online")
    if not repo:
        ok, r = api("user/repos", "POST", name=full.split("/")[1], description=ABOUT, homepage=site_of(full), private=False, has_wiki=False)
        if not ok:
            raise Stop(f"The project could not be made: {r.get('message') if isinstance(r, dict) else r}")
    elif open_up:
        ok, r = api(f"repos/{full}", "PATCH", private=False)
        if not ok:
            raise Stop(f"GitHub did not make it public. Do it here, at the bottom of the page, and start again: {HUB}/{full}/settings")
    left = settings(full, repo, public)
    android_key(full, repo) or left.append(f"Give Android its signature. Start this again: {CALL}")
    now = push(full)
    d["base"], d["new"] = (now if d["new"] == d["base"] else d["base"]), now
    say(f"  {d['files']} files are online.")
    if repo and repo["default_branch"] != "main":
        api(f"repos/{full}", "PATCH", default_branch="main")
        say(f"  The main branch is main now. The old one, {repo['default_branch']}, is still there.")
    if left and public:  # (some things only work when there is something in the project)
        time.sleep(min(WAIT, 3))
        left = [] if website_on(full) else left
    ok, flows = api(f"repos/{full}/actions/workflows")
    for w in (flows.get("workflows") or []) if ok and isinstance(flows, dict) else []:
        if w["path"].endswith(("/release.yml", "/pages.yml", "/check.yml")) and w["state"] != "active":
            api(f"repos/{full}/actions/workflows/{w['id']}/enable", "PUT")
    release(full, {n: p for n, p in packages.items() if not n.startswith(SYSTEMS["macOS"])})
    for l in left:
        say(f"  One thing is left for you: {l}.")
    if MAC and not lacking(full):
        step(5, "The version for macOS")
        say("  It is online already.")
    elif MAC:
        step(5, "The version for macOS")
        mac_version(full)
        release(full, ready.packages())
    if show_release(full):
        say("\n  All versions are online. You can stop here and close this window.")
    elif not {k for k in lacking(full) if k in SYSTEMS} - {"Android"}:
        say("\n  macOS, Windows and Linux are online. The one for Android comes from GitHub in about half an hour. You can close this window.")

    step(STEPS, "GitHub tries everything, and builds it once more")
    old, want = (), ("Release", "Website")
    if d["new"] == d["base"]:  # (a push that brings nothing new starts nothing)
        now = runs(full, d["new"])
        fine = {n for n, x in now.items() if x["status"] != "completed" or x["conclusion"] == "success"}
        busy = any(x["status"] != "completed" for x in now.values())
        if not busy:
            want = [n for n, wrong in (("Release", lacking(full)), ("Website", public and look(site_of(full)) != 200)) if n not in fine or wrong]
            old = {x["id"] for x in now.values()}
            for n in want:
                run("gh", "workflow", "run", {"Release": "release.yml", "Website": "pages.yml"}[n], "--repo", full, "--ref", "main")
            want or say("  Everything is built already.")
    time.sleep(min(WAIT, 5))
    finish(full, d["new"], public, old, want)


if __name__ == "__main__":
    try:
        main()
    except Stop as e:
        sys.exit("\n" + str(e))
    except (KeyboardInterrupt, EOFError):
        sys.exit(f"\n\nStopped here. What is online stays there, and GitHub finishes what it has begun.\nGo on:  {CALL}\nSee how it is going:  {CALL} --status")
