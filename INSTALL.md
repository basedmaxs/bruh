# Install the Why It Works Shorts skill (instructions for the agent)

The user has `why-it-works-shorts-free-v1.0.zip` in a folder and asked you to set it up. Do these steps in order. Work only inside this
folder, and run every command from it.

**First: is this an update?** If `.claude/skills/why-it-works-shorts/SKILL.md` already exists in this folder, the user
has the skill and is installing a newer zip. Then do NOT unpack over the folder (it would wipe their shorts and the
rules they added). Go to "Updating an older project" at the end of this file instead.

1. **Unpack** the zip into this folder, so that `.claude/skills/why-it-works-shorts/SKILL.md`, `run.mjs` and
   `package.json` sit here.
   - Windows PowerShell: `Expand-Archive -Path why-it-works-shorts-free-v1.0.zip -DestinationPath . -Force`
   - macOS / Linux: `unzip -o why-it-works-shorts-free-v1.0.zip`
2. **Check the computer:** `node run.mjs check`. Show the user the list it prints: what is found, what is missing.
3. **Missing Node.js or Python? Install them yourself.** The project needs Node.js 20.19 or newer, Python 3.10,
   3.11 or 3.12 (3.13 and newer do not work: install 3.12 next to it) and a Chrome, Edge or Chromium browser
   (Windows always has Edge). Nothing else: FFmpeg comes with the project. The user may never have heard of these
   tools, so do not hand them a command to run.
   - Say which are missing and that they cost nothing, and ask once: "Install these for you?".
   - After a yes, run the command for their system, one tool at a time:
     - Windows: `winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements`,
       `winget install --id Python.Python.3.12 -e --accept-package-agreements --accept-source-agreements`,
       and only if no browser was found: `winget install --id Google.Chrome -e --accept-package-agreements --accept-source-agreements`.
       Windows may show its own "allow this app to make changes" window; tell the user to click Yes.
     - macOS: `brew install node`, `brew install python@3.12`, `brew install --cask google-chrome`.
     - Linux: the same packages with the system's package manager.
   - If Node.js itself is missing, `run.mjs` cannot run yet: install Node.js first, then run the check.
   - Run `node run.mjs check` again. A tool you just installed can still show as missing because this terminal
     has the old PATH. Then ask the user to close the agent, open it again in this folder and type
     `Follow INSTALL.md.` You carry on from this step.
   - Only if the install command itself is not available or fails: give the user the download page
     (https://nodejs.org, https://www.python.org/downloads/, https://www.google.com/chrome/) and wait.
4. **Ask once more, for the project's own packages.** Say exactly what `setup` will add (three.js, playwright-core
   and two fonts in `node_modules`, about 40 MB, and a Python environment in `.venv` with the speech-to-text, the
   stand-in voice and FFmpeg, about 0.5 GB) and ask "Install these?". Only after a yes: `node run.mjs setup`. It ends
   with `SETUP DONE`. Then run `node run.mjs check` once more and show the list: every line must say "found" (the two
   lines marked "optional" are models that download by themselves when they are first used).
5. **Ask whether to make the test video.** Ask the user one yes-or-no question (use your question tool with a Yes
   and a No button if you have one, otherwise ask in the chat):

   > Everything is installed. Shall I make the test video now? It is the full example short, "Why a zipper slider
   > closes one way and opens the other": 50 seconds, with the computer stand-in voice and sound. It takes about
   > 3 minutes with a graphics card (15 to 25 minutes without one) and shows that everything works on your computer.

   - **On yes:** `node run.mjs example`. This is the real thing: it reads the example's voice timing, writes the
     captions, runs the self-check, makes the sound, renders all 3,000 frames at 1080x1920 and 60 frames a second,
     mixes and checks the file. It prints `STEP 1/7` to `STEP 7/7` and its last line starts with
     `DONE out/example/example.mp4` or `FAILED at:`. `node run.mjs status example` shows how far it is. When it ends,
     tell the user the file, its length and how long it took, and open it if you can. Then look at three full-size
     frames of it yourself (`node run.mjs frames example 3,19,25`) and say what you saw. The example's voice is a
     computer stand-in: say that too.
   - **If it fails:** run `node run.mjs example --test` (six stills, no sound). If that works, the drawing is fine
     and the fault is in the sound or encoding step: read the lines above `FAILED at:` in `out/example/make.log` and
     fix it. If it also fails, run `node run.mjs check` and report what it says.
   - **On no:** do not render anything. Say they can ask for it later with "make the test video".
6. **Say how fast this computer is:** `node run.mjs speed` (under a minute). One line for the user: a graphics card
   (fast) or software drawing (works, about eight times slower), and the estimate it prints for a whole short.
7. **Tell the user what to type next:** `Use the Why It Works Shorts skill. Pitch me 10 ideas for a short.`

From now on, in this folder: for anything about a short, read `.claude/skills/why-it-works-shorts/SKILL.md` and
follow it. `CLAUDE.md` and `AGENTS.md` in this folder tell future sessions the same.

## Updating an older project

The folder already holds the user's project and `why-it-works-shorts-free-v1.0.zip` lies in it. The update replaces what came in the old
zip, keeps what is theirs, and backs up every file it replaces.

1. **Unpack the new zip into a new folder `_update/` inside the project folder.** Never over the project itself.
   - Windows PowerShell: `Expand-Archive -Path why-it-works-shorts-free-v1.0.zip -DestinationPath _update -Force`
   - macOS / Linux: `unzip -o why-it-works-shorts-free-v1.0.zip -d _update`
2. **Run `node _update/run.mjs update`** from the project folder. Every file that is in the new zip replaces the old
   one (the old copy goes to `_backup/<today's date>/` first); `TOPICS_ALREADY_DONE.md` is kept; the user's shorts in
   `shorts/<name>/`, their recordings, `out/` and `LESSONS.md` are never touched. Read what it prints under `TO MERGE`.
3. **Do the merges it lists:** carry over what the user added to the old `SKILL.md` or to `engine/` (compare with the
   copy in `_backup/<date>/`), and show the user what you carried over.
4. `node run.mjs setup`, then `node run.mjs check`: every line must say "found". Then `node run.mjs selfcheck <name>`
   for each of the user's shorts. Report the results.

## Optional: render on GitHub Actions (no graphics card needed)

A free GitHub runner has no graphics card, so one machine renders slowly. `.github/workflows/render.yml` splits the
render into up to 20 parallel parts (about 7 minutes for the 50 s example instead of 15 to 40). It installs everything
it needs by itself: Node 22, Python 3.12, FFmpeg (from pip, no apt) and the node packages; Chrome is already on the
runner. Push this folder to a repository (the short's folder `shorts/<name>/` with its voice file must be committed;
`out/` and `node_modules/` are not), open the Actions tab, choose "render", "Run workflow" and type the short's name.
The finished mp4 is the artifact "final". Chrome's sandbox is switched off automatically when `CI` is set (or as root,
or with `NO_SANDBOX=1`), because it cannot start on these runners.
