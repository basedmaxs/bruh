# Why It Works Shorts

Version 1.0 (18 December 2026). Give Claude Code (or Antigravity) this folder and it makes vertical 3D
"If you..." shorts: the viewer is put into a small situation, a convincing first try fails on screen, and one hidden
detail changes everything. A hand-drawn look (dark ink lines, flat painted colour, people with real proportions)
on 3D worlds built in code, wide views and macro cutaways, a return to the same
object at the end, one or two words of caption at a time, yellow labels on the parts that matter, and sound effects.
You pick the idea and record the voice. The agent does the rest.

This is the free edition. It has the whole style except one thing: the full edition has a second agent review
every draft against the format and for mistakes, and loops until that reviewer has nothing left to fix.

**Agent, if you were asked to set this up or install it: open `INSTALL.md` and follow it step by step.**

The zip contains the skill, the whole project and one finished short as a working example ("Why a zipper slider
closes one way and opens the other", 50 seconds) with a computer voice as a stand-in.

## What you need

| | |
|---|---|
| **Claude Code or Antigravity** | Claude Code runs on a paid Claude plan. |
| **Node.js 20.19 or newer, Python 3.10 to 3.12, Chrome or Edge** | You do not have to install them yourself: the agent checks which are missing and installs them, after it asks. Windows already has Edge. No FFmpeg install is needed: the project brings its own. |
| **A graphics card helps** | Measured on a GTX 1080: about 3 seconds of rendering per second of video (the 50-second zipper example in about 2.5 minutes). Without a graphics card it works about eight times slower. |
| **Your voice** | A phone recording is fine, also one with retakes. A text-to-speech file works too. A built-in stand-in voice makes drafts. |
| **Disk space** | About 0.5 GB for the tools, plus about 500 MB the first time a voice is timed (the speech model) and about 340 MB the first time the stand-in voice is used. |

No API key and no image generator: the world, the textures, the sound effects and the music bed are all made in code.

Made and tested on Windows. macOS and Linux are not tested.

## Install (3 steps)

1. Make a new, empty folder and put `why-it-works-shorts-free-v1.0.zip` in it.
2. Open Claude Code in that folder.
3. Type the first prompt below.

## The three prompts

**1. Set it up**
```
Set up the skill from the zip in this folder.
```
The agent unpacks the zip, follows the install guide inside it (`INSTALL.md`), lists what is on your computer and
installs what is missing after you say yes. Then it asks whether to make the test video. Say yes: it builds the full
example short in about 2 minutes, so you see that everything works before you start.

**2. Ideas and script**
```
Use the Why It Works Shorts skill. Pitch me 10 ideas for a short.
```
Answer with the number you like. The agent checks the facts, writes the script with a source for every fact, flags
anything simplified, and stops. Record the script (quick and clear) and put the file in the folder, or ask for the
stand-in voice to see a draft first.

**3. Make the short**
```
My recording is voice.mp3. Make the short.
```
The voice can be any of four things. Tell the agent which one you have:

- **A clean recording** of the script (mp3, wav, m4a or flac).
- **A raw recording with retakes and mistakes**: say "it has retakes". The project keeps the best take of every
  line and cuts the rest.
- **A text-to-speech file** of the script.
- **No recording yet**: say "use the stand-in voice". It makes a draft with a computer voice (the first time it
  downloads 338 MB). Never publish a short with the stand-in voice.

The agent builds the world in code, checks stills, makes a quick draft, fixes what is wrong, renders the final and
looks at it. Your short is `out/<name>/<name>.mp4`, 1080x1920 at 60 frames a second.

**If something looks wrong**, say it in plain words:
```
At 12 seconds the label covers the slider.
```

## Every beat follows the voice

The scene is written against the words of the script, not against seconds: "the tips bump on the word bump".
Swap the stand-in for your recording, or change a line and record it again, and the picture re-times itself.

## What is in the zip

```
.claude/skills/why-it-works-shorts/   the skill: SKILL.md and references/ (writing, look, scene)
.agents/skills/why-it-works-shorts/   the same skill for Antigravity
AGENTS.md, CLAUDE.md, INSTALL.md       what the agent reads when it opens the folder
TOPICS_ALREADY_DONE.md                 topics not to pitch again (your shorts are added to it)
NOTICES.md                             the licences of the packages, fonts and voice model
run.mjs                                one command for everything: node run.mjs
engine/                                the page that draws frames, the drawing and timing helpers, a starter scene
scripts/                               render, captions, sound, voice timing, sheets
aiquest/                               the stand-in voice, the speech model, the retake cleaner and FFmpeg
shorts/example/                        the example: script, sources, scene and stand-in voice
shorts/lock/                           a second example (why only the right key opens a lock): a person's problem, a chain of fixes, a cut-away of the mechanism, a person at the end; render it with `node run.mjs lock`
studio.json, studio/                   for AI Quest Studio
```

## Fair use of this

- Real explanations only, with sources. The agent flags what it simplified.
- The example is there to render, study and take apart. Do not upload it as your own video.
- Keep `NOTICES.md` in every copy you share.

## If something breaks

- **The agent cannot find `node` or `python` right after installing them:** close the agent, open it again in the
  folder and type `Follow INSTALL.md.`
- **"python" opens the Microsoft Store (Windows):** that is not Python. Let the agent install Python 3.12.
- **"No Chrome, Edge or Chromium was found":** install Google Chrome, or set `CHROME_PATH` to a Chrome, Edge or
  Chromium program.
- **A render seems stuck:** ask the agent "what does `node run.mjs status <name>` say?".
- **The agent does not seem to know the skill:** start a new conversation in the folder, or tell it
  "Read AGENTS.md and the skill file it names."

## Versions

- **1.0 (18 December 2026):** The first version. Works with AI Quest Studio.
