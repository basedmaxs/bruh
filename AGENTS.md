# Why It Works Shorts

This folder makes vertical 3D "If you..." cause-and-effect shorts: the viewer is put into a small situation, a
convincing first attempt fails on screen, and one hidden detail changes the outcome. A hand-drawn look (ink lines
and flat paint drawn by the engine, people from person.js) on three.js models,
wide views, macro cutaways and a return to the same object, one or two lowercase words of caption at a time, yellow
labels on the parts that matter, the user's own voice and synthesised sound. 1080x1920 at 60 frames a second, 25 to
120 seconds (the length follows the story). Plain three.js in a browser, rendered to MP4. No image model, no account, no API key.

**For anything about a short (ideas, the script, the voice, the scene, the checks, a render, a fix), read the skill
first and follow it step by step:**

- `.claude/skills/why-it-works-shorts/SKILL.md` (the same text is in `.agents/skills/why-it-works-shorts/SKILL.md` when that folder exists)
- its `references/` folder: `writing.md`, `look.md`, `scene-api.md`, `review.md`
- its `agents/` folder: `picture-reviewer.md`, the second agent (Claude Code: `.claude/agents/picture-reviewer.md`)

**If the project is not installed yet** (`node run.mjs check` lists something as missing), read `INSTALL.md` and
follow it.

## Where things live

- `engine/`: the page that draws frames and the ink lines (`player.js`), the drawing helpers (`ink.js`), people
  (`person.js`), painted textures (`paint.js`), the time helpers (`timing.js`) and the starter scene. Shared by every short: do not rewrite it for one short.
- `shorts/<name>/`: one short: `voice/READ_THIS.txt` (the narration), `SCRIPT.md` (beats, sources, flags),
  `scene.js` (the world and the motion), `short.json`, the voice and its word times in `voice/`.
- `shorts/example/`: the working example (the zipper). Read it before the first short.
- `scripts/`: the tools behind `run.mjs`. `aiquest/`: tools shared by all AI Quest styles (stand-in voice, speech
  model, retake cleaner, FFmpeg). Do not edit `aiquest/`.
- `out/<name>/`: story, stills and sheets, the draft, the log of the last `make` and the finished `out/<name>/<name>.mp4`.

## Rules that always apply here

- Run everything through `node run.mjs <command>` from this folder. `node run.mjs` alone lists the commands. The
  project has its own Python environment and its own FFmpeg: never call `python`, `npx` or `ffmpeg` directly.
- The user approves the script before anything is built. Every fact has a source in `SCRIPT.md`; doubtful ones are flagged.
- Every beat is tied to a spoken word with `story.cue('word')`, never to a number of seconds.
- `node run.mjs selfcheck <name>` must print "0 problems", and you look at the stills, before the final render.
- Two agents work on a short: you build, the **picture reviewer** only looks. After the stills, and again on the finished
  file, run `node run.mjs review <name>` (`--video` for the mp4) and give the pack to the reviewer; fix every BLOCKER and
  MAJOR it reports and review again, until CLEAN or three rounds. Do not call a short finished before that.
- `node run.mjs make <name>` renders the final; `node run.mjs status <name>` shows how far it is. After it, look at
  three full-size frames (`node run.mjs frames <name> 5,17,30`).
- The stand-in voice is for drafts and tests only. Say so whenever a video carries it.
- Say what was not verified (you cannot hear the mix; the film was checked on stills).
- The reference films of the format are study material only. Never copy their topics, lines or shots.
- Write code with the file tools, never through a shell heredoc.

## Lessons

`LESSONS.md` in this folder holds what earlier fixes taught, one short rule per line. If it exists, read it before
you write a script or build a short, and follow it. AI Quest Studio adds a rule to it after every fix; outside the
studio, add one yourself when a fix could come back. It is not part of the zip, so an update never replaces it.

## AI Quest Studio

When a prompt says it comes from AI Quest Studio, follow the STUDIO RULES in that prompt: print its markers,
never ask a question in chat (stop with a marker instead), and write the results to the job files it names.
Where those rules and this file differ, the STUDIO RULES win. `studio.json` in this folder describes this style
to the studio; nothing else reads it.
