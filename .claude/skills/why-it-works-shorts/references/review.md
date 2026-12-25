# Picture review: the second agent's checklist

The first agent builds the short (script, voice, `scene.js`). The second agent, the **picture reviewer**
(`agents/picture-reviewer.md`), only looks: it reads the pictures of the short the way a viewer does, finds what is wrong,
and reports it with the time, what it sees, the likely cause in `scene.js` and a fix. It does not edit files. Two pairs of
eyes find different faults: the one who wrote the scene sees what it meant to draw, not what is on the screen.

## How the review runs

1. `node run.mjs review <name>` makes the pack: a picture every second at 720 px, review sheets (8 pictures each, the time
   and the caption on every picture), `out/<name>/REVIEW_PACK.md` (what is said and shown, second by second, plus measured
   hints) and `out/<name>/review.json`. `node run.mjs review <name> --video` does the same from the finished
   `out/<name>/<name>.mp4`: use it after the final render, because some faults only show there.
2. The reviewer opens **every** review sheet, in order. Where something looks wrong, it opens that second's single
   picture (`r_<seconds>s_f<frame>.jpg`) at full size, and when motion matters two pictures 0.2 s apart
   (`node run.mjs stills <name> 600,612 --width 1080 --name x`). It never reports from a thumbnail alone.
3. It writes the report in the format below. The builder fixes every BLOCKER and MAJOR, runs `review` again and sends
   the new pack back. Stop when the report says CLEAN, or after three rounds: then list what is left in the final
   report to the user.
4. Without sub-agents (a plain chat), do it as a separate pass: put the build aside, open this file, look at the sheets
   as a stranger, write the report, then fix.

## The report

```
REVIEW <name> round <n>: <CLEAN | n findings: a BLOCKER, b MAJOR, c MINOR>
1. [BLOCKER|MAJOR|MINOR] <time or range in s> <class A to H>
   Seen: what is on the picture (one sentence, concrete).
   Cause: the likeliest reason in scene.js or the engine (a variable, a position, an order of calls), or "not sure".
   Fix: the smallest change that removes it.
...
Not checked: what the reviewer could not judge (sound, motion between pictures, voice).
```

- **BLOCKER**: a viewer would say "that is broken": a missing or misplaced part, a part that passes through another, a
  label on the face or hiding the hero, a limb detached, a wrong state after a cut, a black or empty picture.
- **MAJOR**: it reads wrong or looks cheap: labels colliding, a hand not touching what it holds, two parts in the same
  colour that must be told apart, an overlay line that does not meet the thing it marks, a pop-in with no reason.
- **MINOR**: polish: a label a little long, a shot that could be one second shorter.
- Report only what the pictures show. No praise, no "looks good" lines, at most twelve findings (the worst first).

## The checklist (every item was a real fault in this project)

**A. Present, in the right place, in the right state**
- A part that should be on the screen is missing. Cause to look for: a group's position overwritten instead of added to
  (`group.position.x = shake` instead of `STAGE + shake`), a `visible` flag, a scale of 0, a part behind a thicker box.
- A part hidden behind another (a dark pocket drawn as a deep box in front of the bolt and spring it should show).
- Something appears with no reason (a pop in the middle of a shot) or disappears; something stays after its moment.
- State after a cut does not match before it (a door open in one shot and closed in the next, a key still in the lock).
- The thing the narration names is not what the picture shows at that word (a cue that lands early or late).

**B. People and animals**
- A limb that starts nowhere, a shoulder stump, an arm crossing the chest to reach something on the far side (turn the
  body side-on to the target, or use the other hand).
- An arm at full stretch looks like a stick or like pointing: bend the elbow by aiming the wrist closer.
- A hand that hovers instead of touching, a fist where a pinch is meant (a pinch is only readable when the thumb faces
  the camera), fingers that vanish behind the back of the hand.
- The face: eyes and nose too big or too far apart, a nose in profile that looks like a ball, a head cut by the frame edge
  with an arm floating from the edge.
- Feet that slide when the body moves; a person who pops into the picture; a person a different size from the props.

**C. Overlays (labels, arrows, icons, captions)**
- A label on a face, on a hand or on the part it explains; a label cut by the frame edge; two labels, or a label and the
  caption (caption band about y 1250 to 1400 of 1920) on top of each other; an icon under a label.
- A label that stays long after its word, or arrives before it.
- A dashed line, arrow or marker that does not meet what it marks: it was projected from a point in another plane
  (anchor it in the plane of the thing it marks).
- Text too small or too low-contrast to read on a phone.

**D. Camera and composition**
- The first picture (second 0) is the poster: is the hero in it, is it composed?
- The hero is too small, or so close that only a fragment shows (a shot must show enough of the mechanism to read it).
- Two shots in a row from the same angle and distance (a cut that changes nothing), or a long stretch with no new picture.
- The camera is inside or behind geometry; a scale reference is missing in a wide shot.

**E. Colour and readability**
- Two things the story needs to tell apart are the same colour (the key and the plug, both gold).
- Fades that pass through a muddy colour (grey to yellow goes brown: pass through a light mid-colour).
- A dark part lost on a dark background, ink lines lost, a shadow that hides the thing it falls on.

**F. Logic and physics**
- Parts that pass through each other without being meant to; a part that moves with nothing pushing it; a spring whose
  length does not change when it is pressed; sizes that cannot be (a door twice a person's height).
- A mechanism that would not work as drawn (the lifted part must touch the line it is said to reach).

**G. Technical**
- Flicker or a jump between two pictures 0.2 s apart (z-fighting, a part switching on and off), doubled ink lines,
  aliasing, a black or empty frame, a picture in the wrong aspect, a caption that disagrees with the voice.

**H. Density (use the measured hints)**
- The pack states how often the picture changes. The reference shorts change 11 to 33 times a minute; below about 8 is
  static. A quiet stretch is fine only when it is a chosen beat (the breath after a consequence).

## A worked report (from the first test pictures of the lock short, before the fixes)

```
REVIEW lock round 1: 3 findings: 2 BLOCKER, 1 MAJOR
1. [BLOCKER] 3.2 to 4.3 s  A
   Seen: the latch diagram shows a grey bar between door and frame but no spring and no bolt body; the door has a black box.
   Cause: the pocket is drawn as a box deeper than the door, so it covers the bolt and the spring that sit inside it.
   Fix: draw the pocket as a flat dark panel on the face and put bolt, spring and card in front of it.
2. [BLOCKER] 12.5 to 23 s  A
   Seen: below the grey housing the plug is missing: backdrop purple where a brass plate should be; no keyway.
   Cause: the plug group's x was set to the shake offset alone, dropping the stage offset, so it sits at x = 0.
   Fix: position.x = STAGE_X + shake(...).
3. [MAJOR] 3.2 s  C
   Seen: the label SPRING lies on the caption word "latch" and is cut by the left edge.
   Cause: placed 330 px below its anchor, and the anchor is near the left edge.
   Fix: fixed y near the top, x clamped to at least 300.
Not checked: sound, the motion between pictures.
```
