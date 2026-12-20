---
name: why-it-works-shorts
description: Why It Works Shorts. Make a vertical 3D explainer short in the "If you..." cause-and-effect format. The viewer is put into a small situation, a convincing first attempt fails on screen, and one missing detail (a hidden part, an offset, a reflex) changes the outcome; wide views, macro cutaways and a return to the same object; ink-outlined three.js models, one or two lowercase words of caption at a time, yellow labels, synthesised sound. Plain three.js in a browser, rendered to MP4 in this project folder; no image model and no API key. Covers pitching topics, the script, the voice (recording, raw recording with retakes, text-to-speech or the built-in stand-in), building the world in code tied to spoken words, the checks, sound and the final render. Use for "make a short", "pitch me ideas", "write the script", "why does X work", "what happens if you", "build the scene", "render the final", to set the project up or make its test video, or to continue a short in shorts/.
---

# Why It Works Shorts

Everything runs inside this project folder. The working example is "Why a zipper slider closes one way and opens the
other": scene, script and voice in `shorts/example/`. Every new short gets its own folder `shorts/<name>/` with its own
script, voice and scene. Three guides go with this file: `references/writing.md` (the script),
`references/look.md` (the picture, the camera, the captions, the sound) and `references/scene-api.md` (how a scene is
written). Read them all before the first short.

The format was studied from three reference films. They are study material only: never copy their topics, lines or
shots (`TOPICS_ALREADY_DONE.md` lists them), never use their footage, and never name their channel inside a short.

**Every command is `node run.mjs ...`, run from the project folder.** `node run.mjs` alone lists them all. The
project brings its own Python environment and its own FFmpeg: never call `python`, `npx` or `ffmpeg` yourself.
`<name>` below is the short's name: lower-case letters and digits, such as `umbrella`.

## How a short runs: three messages from the user, two stops

1. **"Set it up"** (INSTALL.md): check the computer, install what is missing after a yes, ask whether to make the
   test video and, on a yes, make the full example. Stop.
2. **"Pitch me ideas"**: section 1. Pitch, wait for the pick (a number is enough). Then section 2: research it, write
   the script, show the narration and the flags. **Stop.** The user records it, or asks for the stand-in voice.
3. **"Here is my recording"** (or "use the stand-in voice"): sections 3 to 7 **without stopping and without asking**:
   word times, scene, self-check, stills, draft, fixes, sound, final render, full-size frames. Say in one line what
   each stage produced. End with one report: the file, its length, what the checks found and what you fixed, and
   what you could not check (you cannot hear the mix; you looked at stills, not the moving film).

## 0. Before the first short

`node run.mjs check` must say everything is found. If not, follow INSTALL.md. If `LESSONS.md` exists, read it: it
holds rules earlier fixes taught.

## 1. Topic

- Pitch **10** ideas unless the user asks for another number. Each is one line: the situation ("If you..." or
  "If a...") and the surprising answer, plus one line on what the viewer will SEE fail and change. Mark each with
  its kind: **object**, **animal** or **what to do**.
- **Mix the three kinds** the format is built on (the three story shapes in `references/writing.md`). In a list of 10:
  at least 3 of each, so 4-3-3 in some order. Never a list of only objects.
  - **Object** (mechanism): an ordinary thing with one hidden part or offset that can be shown moving: a zipper
    slider, lock pins, a click pen, a toilet tank, a stair's rise, a key's cuts.
  - **Animal** (behavior): "If you were a..." or "If a ... lived in your garden": an animal with one strange ability
    or habit, a well-meant change that goes wrong, and the hidden body part or sense behind it, shown in a cutaway:
    why a woodpecker doesn't get a headache, how a gecko hangs from glass, why an owl turns its head so far.
  - **What to do** (decision): "If you're..." in a tense everyday situation with two choices the viewer would
    reasonably pick between, both played out, and the one detail that decides it: a tyre blowing out on the
    motorway, a car sliding on ice, a rip current at the beach, a dog running at you, a bee in the car while driving.
    The advice must come from an official or expert source (police, coast guard, a national safety body), say where
    it applies, and never promise that it always works.
- It must be buildable in code: rigid parts and simple shapes. A car, a road, a beach, a house are boxes and
  cylinders; an animal is a few rounded shapes with eyes (`references/look.md`), at most one or two simple figures
  per shot. Avoid topics whose explanation is chemistry, electricity or anything that cannot be drawn as parts or
  bodies moving.
- Never pitch what `TOPICS_ALREADY_DONE.md` lists. After the user picks, add the topic to its second list.
- Check the key facts with a quick search before pitching anything you are unsure of.

## 2. Script

Read `references/writing.md`. The strict parts:

- Second person, present tense. The first words open a condition: "If you...". Something moves before the noun is
  finished. No greeting, no "in this video", no call to subscribe.
- A convincing wrong attempt first, its failure shown, then the missing detail. Name a part only after the viewer has
  seen why it is needed. Save the last surprise for the end; finish on proof, a payoff or a return to the opening.
- 25 to 60 seconds. At about 200 words a minute that is 85 to 200 words; 35 to 45 seconds is the sweet spot.
- Ordinary verbs the animator can show. Every sentence must change something on screen. A number only when the model
  can show it.
- Write `shorts/<name>/voice/READ_THIS.txt` (`node run.mjs new <name>` makes the folder): one sentence group per line,
  exactly what will be spoken, nothing else. Numbers as they are said.
- Write `shorts/<name>/SCRIPT.md`: the narration, a beat table (cue word, what changes on screen, camera, sound),
  the sources for every fact, and the flags: anything simplified or uncertain.
- Show the user the narration and the flags, then stop. Tell them: record it quick and clear (any phone is fine,
  retakes are fine), or use a text-to-speech file, or ask for the stand-in voice for a draft.

## 3. Voice and word times

Four kinds of voice, the user chooses:
- A clean recording or a text-to-speech file: `shorts/<name>/voice/voice.mp3` (or .wav, .m4a, .flac).
- A raw recording with retakes: `shorts/<name>/voice/voice_raw.mp3`. It is cleaned by itself (best take of every line).
- `node run.mjs voice <name>` times the recording lying there (`node run.mjs voice <name> <file>` copies a file into
  place first, `--raw` for a read with retakes). It prints `VOICE TIMED`. If it prints `MISSING LINES` or
  `LINES THAT DO NOT MATCH THE SCRIPT`, tell the user which lines and stop: never build on a voice that skipped lines.
- The stand-in voice, for drafts and tests only: `node run.mjs standin <name>`. Its first use downloads 338 MB: say
  so first. A video with the stand-in voice is a draft, never one to publish: say that in the report.

Both write `shorts/<name>/voice/words.json` and `out/<name>/story.json` (frames and captions). The captions are made
from the words by themselves.

## 4. The scene: `shorts/<name>/scene.js`

Read `references/look.md` and `references/scene-api.md`, and read `shorts/example/scene.js` once.

- **Build the actual object and its setting**, not a symbol of it: the real parts that cause the effect, sized and
  jointed so they really work (teeth that interleave, a pin that drops into a groove). Work the geometry out on paper
  first (does part A really clear part B at the tightest point?), then build it.
- **A world, not a void:** three depth planes (something cropped at the front, the hero with its shadow and its own
  colour, repeated landmarks behind) and a few props. Paint every big surface with `paint.js` (grass, planks, dirt,
  paving, fabric, plastic, metal) or `canvasTex`.
- **The drawn look is automatic:** the engine draws the navy lines and flat shading on every frame. Use plain
  materials and bright, warm mid-tones (`references/look.md`); never black or glossy surfaces.
- **People come from `person.js`** (real proportions, clothes, hair, a drawn face), posed in `pose()` with
  `man.set({...})`. Never build a person from loose balls and sticks.
- **Tie every beat to a spoken word** with `story.cue('word')`. Show the action while the words are said: when the
  narration says it bumps, it bumps on "bump".
- **The shots:** the first second already moves. Alternate a wide view (the whole object in its place), a close
  demonstration and a cutaway (peel or move a cover, keep an outer edge in frame for scale). Return to the opening
  object at the end. Hard cuts are fine at a new idea; a camera that settles as the important thing happens.
- **Text:** captions come by themselves. Yellow labels (`label`) for the rare word that names a part or a number,
  with an arrow from the label to the part, clear of the caption band.
- **Sound:** list the effects in `sounds` at their cues (an impact, a click, a whoosh on a big camera move) and
  compute repeated ones from the motion. Not every caption gets a sound.

## 5. Checking

1. `node run.mjs selfcheck <name>`: poses the short every quarter second. It must print `SELF-CHECK: 0 problems`
   (a cue word missing from the script, a crash, a caption too wide, a sound outside the short). `STILL:` lines name
   stretches where nothing moves for 2.5 s or more: make something move there.
2. `node run.mjs stills <name> --every 1.5` and **look at every sheet** it names (`out/<name>/a_sheet1.jpg`...). Look
   for: the hero too small or cut off (pull the camera back), parts passing through each other, a label off the edge
   or on the caption, something blocking the hero, ink lines lost on a dark background, a cue that lands before or
   after the action. Look closer with `node run.mjs stills <name> 600,1200 --width 1080 --name b`.
3. Fix in `scene.js`, then check again. Repeat until the sheets show what the narration says.
4. `node run.mjs draft <name>`: the whole short at 360x640 with sound in under a minute (`out/<name>/draft.mp4`).
   Look at its sheet `out/<name>/draft_sheet.jpg` (two frames a second): it shows the motion at a glance. Fix
   anything new.

## 6. Render

- `node run.mjs make <name>`: voice, story, self-check, sound, the 1080x1920 render at 60 fps, the mix (-14 LUFS)
  and a check of the finished file. It prints `STEP 1/8` to `STEP 8/8` and ends with `DONE out/<name>/<name>.mp4`
  or `FAILED at:`. `node run.mjs status <name>` shows how far it is.
- Then look at three full-size frames of the finished file: `node run.mjs frames <name> <s1,s2,s3>` (the first
  failure, the cutaway, the ending). Small sheets hide faults.
- Report: the file, its length, the voice used (say "stand-in voice: draft only" when it was), what the checks found
  and what you fixed, and what you did not check.

## 7. Changing a finished short

Change the script: edit `READ_THIS.txt`, then run `voice` or `standin` again: the scene follows the new word times
because every beat is a cue. A cue word that left the script shows in the self-check. Change the picture: edit
`scene.js`, check stills, render again.

## 8. AI Quest Studio

When a prompt says it comes from AI Quest Studio, its STUDIO RULES win over this file: markers instead of questions,
results written to the files it names, and the final render handed over with `::render make <name>`.

## 9. Rules. Every one of these came from a real mistake.

- A close-up that shows three teeth explains nothing. A macro shot still shows enough of the mechanism to see the
  pattern (six to ten repeats of a part), and the hero fills about half the frame.
- The ink contour is dark: on a near-black background it vanishes. Keep what is behind the hero mid-toned.
- A label must stay inside x 60 to 1020 and clear of the caption band (y about 1250 to 1400). Check it on the sheet.
- Nothing decorative in front of the hero in a wide shot: a prop at the front edge must not cover the object.
- Work out the tightest clearance of moving parts on paper before rendering (with bevels and rotations). Parts that
  pass through each other at one point look broken even in a fast shot.
- A cutaway keeps context: the outer edge, the fabric, the hand. A floating part in a void explains nothing.
- The first frame moves. A short whose first second is a still is a short people scroll past.
- Every beat comes from `cue()`. A beat written in seconds drifts as soon as the real voice arrives.
- Look at the stills before you render the final, every time. The self-check finds crashes, not ugly frames.
- Check every direction of travel on two frames 0.2 s apart (`stills <name> 600,612`): the street, road and wheels
  move against the way the vehicle drives. A background sliding the wrong way reads as driving backwards.
- Build vehicles, rooms and furniture at real size around `person.js` (a car roof about 1.45 m above the cabin floor,
  a seat about 0.5 m high) and finished: a whole body with doors, wheels, lights and windows. An open frame of rods
  looks unfinished; cut away a part only when the shot needs to see inside.
- Few sound effects, and few noisy ones: whoosh, sweep, rumble, zip and splash are filtered noise and become a sandy
  hiss when repeated. The self-check allows at most four, 3 s apart; use thud, click, pop, tick and ding for the rest.
- A word that appears twice in the narration needs `cue(word, n)` or `cue(word, 1, after)`: the first match may be a
  line earlier, and every beat after it then lands in the wrong place.
- Clamp a label by its measured width (not only its centre) and keep its arrow inside the frame; check the arrow's
  far end lands on the part, after the clamp.
- In a cutaway, hide everything between the camera and the mechanism (near panels, glass, skirts), not only the
  cover; frame two or three whole repeats of the part, above the caption band.
- Whatever slides under a floor or cover must stay below its underside all the way, turns included; make covers thin
  over an open pit. A rail sits one wheel radius under the wheel, never through its centre.
- Parts that look alike but belong to different units (wheels of neighbouring steps) must not touch or line up by
  accident; give them their own gauge or mark the ones you mean.
- A highlight added for one shot (a tint, a glow) is switched off in every other shot.
- A walking figure's feet step the same way the body moves, on a floor, with arms swinging; a background figure
  moves a little (sway, head turns), never a frozen statue staring at the camera.
- Fine repeated detail (ribs, grooves, slats) can drown in ink lines up close: put it on layer 1 (`mesh.layers.set(1)`)
  so the ink pass skips it, and colour it by height so it still reads.
- Write code with the file tools, never through a shell heredoc.
