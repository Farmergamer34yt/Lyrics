# Put this project on GitHub

Afterwards the page **Releases** has the app for macOS, Windows, Linux and Android, and there is a website with all guides. From then on GitHub does it by itself: with every new version it tries the app, builds it for all systems, and puts the files online. All of it is free for a public project.

There are two ways. Both end in the same place.

| | |
|---|---|
| [One command](#one-command) | for Linux, macOS and Windows. It does everything, and repairs a project that does not work |
| [By hand](#by-hand-with-github-desktop) | with GitHub Desktop and a few clicks on the website |

## One command

### 1. Open a terminal in the folder of the project

The right folder is the one with `README.md` and `publish.py` in it.

| System | How |
|---|---|
| Linux | right click into the folder, **Open terminal here**. Or `cd ~/Downloads/Lyrics` |
| macOS | open **Terminal**, type `cd` and a space, drag the folder onto the window, press Enter |
| Windows | open the folder, click into the address bar, type `cmd`, press Enter |

### 2. Start it

```
python3 publish.py
```

On Windows it is `python publish.py`.

### 3. Get the tools, if they are missing

It needs `git` and `gh`, the command line tool of GitHub. When `gh` is missing, press Enter: it gets the tool from github.com and keeps it in this folder. Nothing else is installed.

`git` is part of Apple's free developer tools (`xcode-select --install`). On the other systems, or when you would rather have both the usual way:

| System | Command |
|---|---|
| Arch, Manjaro, EndeavourOS, CachyOS | `sudo pacman -S --needed git github-cli` |
| Ubuntu, Debian, Mint | `sudo apt install git gh` |
| Fedora | `sudo dnf install git gh` |
| macOS with Homebrew | `brew install git gh` |
| Windows | `winget install Git.Git GitHub.cli` |

### 4. Sign in, the first time

1. Press Enter at each question. The usual answer is the right one.
2. A code with eight characters appears. Copy it.
3. Press Enter. GitHub opens in your browser. Sign in, or make a free account.
4. Paste the code, press **Continue**, then **Authorize**.
5. Go back to the terminal.

The password goes to GitHub alone. The command never sees it.

### 5. Choose the project

- **Nothing on GitHub yet?** Type a name, or press Enter for `lyrics`.
- **Already there, but it does not work?** It shows the projects that have to do with lyrics. Type the number. That project becomes exactly this folder, and everything around it is repaired: the folder that was one level too deep, the website that was switched off, the main branch with another name. What was in it before stays in its history.

### 6. Read what it is going to do, and say yes

It shows the number of files and what changes. Type `y` and press Enter. Until then nothing has happened on GitHub.

### 7. Wait

It tells you when each part is ready:

| After about | What is there |
|---|---|
| 2 minutes | the code, and the finished versions for Windows and Linux on the page Releases |
| 5 minutes | the website, at `https://your-name.github.io/lyrics/`. On a Mac also the version for macOS, which is built on the spot |
| 30 minutes | the same files once more, built and tried by GitHub, and a few for other systems |

It says when all three versions are online. From then on you can close the window. GitHub goes on without you.

The finished versions for Windows and Linux are in the folder `dist` when the project came as a download with everything in it. A copy from GitHub does not have them. Then GitHub builds them.

### 8. Look whether everything works

```
python3 publish.py --status
```

goes through all of it and says `ok` or `MISSING` for each part, and what to do.

## By hand, with GitHub Desktop

1. Get [GitHub Desktop](https://desktop.github.com) for macOS or Windows and sign in. On Arch it is `github-desktop-bin` in the AUR.
2. Press **File**, **Add Local Repository**, and choose the folder with `README.md` in it. Not the one around it.
3. It says that this is not a repository yet. Press **create a repository**, leave everything as it is, and press **Create Repository**.
4. Is there a list of files on the left? Write *First version* into the field below it, and press **Commit to main**.
5. Press **Publish repository**. Pick a name such as `lyrics`, and take the check mark away from **Keep this code private**. Press **Publish**.
6. Open the project on github.com: **Repository**, **View on GitHub**.
7. Press **Settings**, **Pages**. Under **Source** choose **GitHub Actions**.
8. Press **Actions**, **Website**, **Run workflow**, and the green button. After about two minutes the website is there.
9. Under **Actions**, **Release** has been at work since step 5. After about half an hour the files are on the page **Releases**.

### Put the files into Releases by hand

When GitHub cannot build one of them, or when you don't want to wait:

1. The finished files are in the folder `dist`. `python3 install.py --package` builds the one for the system you are on: `Lyrics-macOS.dmg`, `Lyrics-Windows-setup.exe` or the ones for Linux.
2. Open your project on github.com and press **Releases** on the right, then **Draft a new release**. Is there one with this number already? Press the pencil next to it instead.
3. Press **Choose a tag**, type `v` and the number in the file `VERSION`, for example `v7.4`, and press **Create new tag**.
4. Type the title, for example *Lyrics 7.4*.
5. Drag the files onto the field **Attach binaries by dropping them here**, and wait until all of them are there.
6. Press **Publish release**.

### Two things that do not work

- **Dropping the folder onto the website of GitHub.** It takes only 100 files at a time, and leaves out folders that begin with a dot. The part that builds the app is in one of those.
- **Choosing the folder around it.** Then `README.md` and `.github` lie one level too deep, and GitHub shows and builds nothing.

## What GitHub does

| On the page Actions | What it does |
|---|---|
| **Release** | tries the page, all games and all mods in a browser, builds the app for all systems, installs it on real ones (Windows, Ubuntu, Debian, Fedora, Arch) and lets it check itself. Then it puts the files online |
| **Website** | builds the website out of the guides and puts it online |
| **Check** | the same tests for every other branch and every pull request |

When one system fails, the others get their files all the same. **Re-run failed jobs** adds the rest.

## When something is red

| What you see | What to do |
|---|---|
| A part has failed | `python3 publish.py --again` starts only the failed parts once more. Machines have bad days |
| *It could not be built on this Mac* | nothing to do, GitHub builds it. The reason is in `mac-build-report.txt`. Often it is an old version of Apple's tools: **System Settings**, **General**, **Software Update** |
| It fails again | the file `github-report.txt` in the folder has the reason. Read its last lines, or send it to somebody who helps |
| *GitHub has not started anything* | open the page **Actions** of your project. If there is a green button, press it. Then **Release**, **Run workflow** |
| The website says 404 | it needs a few minutes the first time. After that: **Settings**, **Pages**, **Source** has to be **GitHub Actions**, and the project has to be public |
| *refusing to allow an OAuth App to create or update workflow* | `gh auth refresh --hostname github.com --scopes repo,workflow`, then start again |
| *Support for password authentication was removed* | you used `git push` with your password. Use `python3 publish.py`, which signs in the right way |
| The page **Releases** has no file for one system | that part has failed: `python3 publish.py --status` |
| Downloads on the front page lead nowhere | there is no release yet. Wait until **Release** is green |

## A new version

1. Change what you want. `python3 build.py --serve` shows it.
2. Write what is new into `CHANGELOG.md`, under a heading with the new number.
3. Put the same number into the file `VERSION`, for example `7.6`.
4. Type `python3 publish.py` once more. In GitHub Desktop: **Commit to main**, then **Push origin**.

A number without a release makes a release. Everybody who has the app sees that there is a new version as soon as all files are online, and gets it with **Settings**, **About**, **Update**. Without a new number, everything is tried and the website is brought up to date, and nothing else.

When something was changed on the website of GitHub in the meantime, `publish.py` brings it into your folder first.

## Make it yours

1. **A line about it**: the gear next to *About* on the front page. Tick **Use your GitHub Pages website**. `publish.py` has filled in both.
2. **A picture for links**: Settings, General, **Social preview**. `docs/pictures/show.jpg` fits.
3. **Discussions**: Settings, General, Features. A good place for mods that people have made.
4. **Protect the main branch**: Settings, Rules, when more people work on it. When a rule there asks for a pull request, `publish.py` makes one by itself: it uploads a branch, opens the pull request and merges it. Leave *Required approvals* at 0 when you work alone, because GitHub does not let you approve your own.

## Downloads without a warning

macOS and Windows warn about a file from a browser when its maker is new to them. That has nothing to do with GitHub, and no setting there takes it away. This table says what does:

| | macOS | Windows | Costs | Work for you |
|---|---|---|---|---|
| [The lines for the terminal](INSTALL.md#with-one-line) | no warning | no warning | nothing | none: they are on the website and in the README already |
| [Microsoft Store](#windows-the-microsoft-store) | | no warning | nothing for one person | an evening, and a review by Microsoft |
| [Certificate from Apple](#macos-a-certificate-from-apple) | no warning | | 99 dollars a year | an hour |
| [Azure Artifact Signing](#windows-a-signature-for-the-files-on-github) | | your name instead of *Unknown publisher*. The blue window goes away when enough people have installed it | about 10 dollars a month | an evening |

Linux does not warn.

`python3 publish.py --sign` shows what is filled in already, asks for the values below, and hands them to GitHub. Secret ones go straight from you to the tool of GitHub. After that every release is signed by itself, and nothing else has to be changed. Never put any of these values into a file of the project.

### Android: the signature

Android puts a new version in the place of an old one only when both carry the same signature. So this project needs a key of its own, and it has to stay the same forever.

`python3 publish.py` takes care of it the first time:

1. It makes the key on your computer.
2. It gives it to your project on GitHub as the two secrets `ANDROID_KEY` and `ANDROID_CERT`. Nobody can read them there anymore, but GitHub can sign with them.
3. It keeps a copy in `~/.config/lyrics/android-signing`. Save that folder somewhere safe, for example on a USB stick. Never put it into the project.

Without the two secrets GitHub still builds the app, but leaves it out of the release. When the key is lost, a new one works as well, but everybody then has to uninstall the app once.

**Google wants to know who makes an app.** Google is bringing in a rule for phones that come with its services: apps should be registered by their maker, also when they do not come from the Play Store. It began in a few countries in September 2026, and more follow in 2027. An app that is not registered can still be installed, but the phone asks for a one-time setup and one day of patience. To spare people that, sign up in the [Android Developer Console](https://developer.android.com/developer-verification) and register the name `app.lyrics.show` together with your key.

### macOS: a certificate from Apple

1. Join the [Apple Developer Program](https://developer.apple.com/programs/enroll/). Apple looks at it for a day or two.
2. Open **Xcode**, **Settings**, **Accounts**. Add your Apple account, choose your team, then **Manage Certificates**, **+**, **Developer ID Application**.
3. Open **Keychain Access**, **My Certificates**. Right-click *Developer ID Application*, **Export**, and give the file a password.
4. On [account.apple.com](https://account.apple.com) open **Sign-In and Security**, **App-Specific Passwords**, and make one.
5. Start `python3 publish.py --sign`, choose **1**, and answer the questions.

GitHub then signs the app and lets Apple check it before every release.

*By hand:* Settings, Secrets and variables, Actions, **New repository secret**:

| Secret | What goes in |
|---|---|
| `APPLE_CERTIFICATE` | the `.p12` file as text: `base64 -i certificate.p12` |
| `APPLE_CERTIFICATE_PASSWORD` | the password you gave the file |
| `APPLE_SIGN_IDENTITY` | the name of the certificate, `Developer ID Application: Your Name (ABCDE12345)` |
| `APPLE_ID` | the address of your Apple account |
| `APPLE_TEAM_ID` | the ten letters and numbers of your team |
| `APPLE_APP_PASSWORD` | the app-specific password, not the one of your account |

### Windows: the Microsoft Store

The Store signs every app by itself, so people who get Lyrics there never see a warning. The version there also brings itself up to date.

1. Sign up as a developer on [storedeveloper.microsoft.com](https://storedeveloper.microsoft.com). For one person it is free.
2. In the [Partner Center](https://partner.microsoft.com/dashboard), **Apps and games**, **New product**, **MSIX or PWA app**, reserve a name. *Lyrics* alone is probably taken, so think of one of your own.
3. Open **Product management**, **Product identity**. The first three values below are there.
4. Start `python3 publish.py --sign`, choose **2**, and paste them.
5. Make a release. The page of the run (**Actions**, **Release**) has a file `microsoft-store` at the bottom. Unpack it: inside is `Lyrics-Windows-store.msix`.
6. In the Partner Center press **Start submission**, upload that file under **Packages**, and fill in the rest: text, pictures (`docs/pictures`), age rating. When it asks why the app needs *runFullTrust*, write that it is a desktop app that reads the media controls and the sound of Windows.
7. For every new version, upload the new file in the same place.

*By hand:* Settings, Secrets and variables, Actions, **Variables**, **New repository variable**:

| Variable | What goes in |
|---|---|
| `STORE_NAME` | Package/Identity/Name |
| `STORE_PUBLISHER` | Package/Identity/Publisher, begins with `CN=` |
| `STORE_SELLER` | Package/Properties/PublisherDisplayName |
| `STORE_TITLE` | the name that you have reserved |

### Windows: a signature for the files on GitHub

Microsoft signs files for people in the USA and Canada, and for companies in more countries. Before you pay: the signature shows your name right away, but the blue window only goes away when enough people have installed a file with it.

1. Make an account on [portal.azure.com](https://portal.azure.com) with a paid subscription. Your legal name and address have to stand in its billing account.
2. Search for **Artifact Signing Accounts**, press **Create**, and choose the plan *Basic*.
3. In the new account, **Access control (IAM)**, give yourself the role *Artifact Signing Identity Verifier*. Then **Identity validations**, **New**, **Public**, and follow the check of your ID.
4. **Certificate profiles**, **Create**, **Public Trust**, with the validated name.
5. Search for **App registrations**, **New registration**, any name. In it, **Certificates & secrets**, **Federated credentials**, **Add**, **GitHub Actions**: your name, the name of the project, *Branch*, `main`. So GitHub needs no password.
6. Back in the signing account, **Access control (IAM)**, give this app the role *Artifact Signing Certificate Profile Signer*.
7. Start `python3 publish.py --sign`, choose **3**, and paste the values.

*By hand,* in the same place:

| Variable | What goes in |
|---|---|
| `AZURE_TENANT_ID` | Directory (tenant) ID, from the page of the app registration |
| `AZURE_CLIENT_ID` | Application (client) ID, from the same page |
| `AZURE_SUBSCRIPTION_ID` | the ID of your subscription |
| `SIGN_ENDPOINT` | the account URI, for example `https://eus.codesigning.azure.net/` |
| `SIGN_ACCOUNT` | the name of the signing account |
| `SIGN_PROFILE` | the name of the certificate profile |

Projects with a free license can also ask [SignPath](https://signpath.org) for a signature that costs nothing. They look at every project by hand, and prefer those that many people use already.

## Nothing private

`python3 tools/private.py` looks through all files for keys, tokens, passwords, addresses of people and names of private folders. `publish.py` runs it first, and GitHub runs it before every release and stops when it finds something. Your commits carry an address of GitHub instead of your own.

When a real key was in a file that you have pushed, deleting it is not enough: make a new key.

## Your own version of the app

You may change it, give it another name and publish it ([LICENSE](../LICENSE)). Then please:

1. Change `ID` in `ports/common.py`, so that both apps can live on one computer.
2. Keep `LICENSE` and both `NOTICES.txt`. The parts that others have made ask for it.
3. Change the icon: draw a new `ports/icon.svg` and run `python3 tools/icon.py`. It makes every size for the app, the website and all three systems.
