# The scene: `shorts/<name>/scene.js`

One JavaScript module per short, run in a browser with three.js. `node run.mjs new <name>` puts a starter scene there
that runs with any script: replace all of it with the short's own world. The example (`shorts/example/scene.js`) is
a complete short to learn from.

```js
import * as T from 'three'
import {group, box, rod, rounded, solid, outline, lights, aim, projected, label, pop, arrow, canvasTex, seeded, contact} from './ink.js'
import {keys, linear, ease, ramp, mix, pulse, spring} from './timing.js'

export function build(world, story) {          // may be async (to load a model)
  const {cue, cueEnd, line} = story
  const sun = lights(world, 6)
  const tBump = cue('bump'), tSlide = cue('slide')   // every beat comes from a spoken word
  // ... build the whole world here, once
  return {
    sounds: [[tBump, 'thud', 0.35], [tSlide, 'whoosh', 0.12]],
    music: 'pad',                                // 'pad', 'pulse' or 'none'
    pose(t, camera, f) { /* place everything for time t (seconds), from t alone */ },
    overlay(c, t, camera, inset, f) { /* labels, arrows, insets: a 1080 x 1920 canvas */ },
  }
}
```

## story

| Field | What it is |
|---|---|
| `story.cue(word, nth = 1, from = 0)` | Seconds when the word is spoken. A phrase works too: `cue('half a tooth')`. `nth`: its 2nd, 3rd... time; `from`: the first one after this time. A word that is not in `voice/READ_THIS.txt` stops the short with a clear error. |
| `story.cueEnd(word, nth, from)` | Seconds when the word (the last word of the phrase) ends. |
| `story.line(i)` | `{s, e, text}` of script line i (0 = the first line). |
| `story.words` | `[{w, line, s, e}]`, every spoken word. |
| `story.seconds`, `story.frames`, `story.fps` | Length (the last word plus `tail` in `short.json`, 1.2 s by default), 60 fps. |
| `story.standin` | true while the stand-in voice is used. |

Because times come from words, a new recording re-times the whole short by itself. Never write a time in seconds
for a beat; small offsets around a cue (`cue('bump') - 0.2`) are fine.

## Moving things: pure functions of t

- `keys(t, [[time, ...values], ...])`: eased segments, every key a rest. Equal values at two times make a hold.
- `linear(t, rows)`: straight segments: steady travel, an impact that arrives at full speed.
- `ease(t, a, b)` 0 to 1 eased; `ramp(t, a, b)` 0 to 1 straight; `pulse(t, a, b)` 0, 1, 0; `spring(t, start)` with overshoot;
  `mix(a, b, k)`.
- Compute every pose from t: position, rotation, visibility, colour. Never add to a value on each frame, never use
  `Math.random()` (use `seeded(n)`): frames are drawn out of order and must come out the same every time.
- To cut, switch the camera branch at a cue: `if (t < cue('inside') - 0.15) {wide} else {macro}`.

## Building

- `lights(world, span)` returns the sun (warm key, hemisphere fill, shadows). `aim(sun, [x, y, z], span)` moves the
  shadow box with the action: call it in `pose()` for close-ups (span about 1.5) and wide shots (span 5 to 8).
- Colours can be a number, a material, or for `solid` a list of materials (one per geometry group: a cylinder's side,
  top and bottom).
- `box(parent, [w, h, d], color, [x, y, z])`, `rounded(...)`, `rod(parent, a, b, radius, color)`,
  `solid(parent, geometry, colorOrMaterial, xyz, ink)`, `group(parent, xyz)`. Boxes get drawn edges; curved shapes
  get `outline(mesh, px)`, a contour of px pixels at 1080 wide (1.5 to 3). The engine's ink pass already draws every
  silhouette and fold, so `outline` is only for an extra-heavy line on the hero.
- The contour is dark. It disappears on a dark background: keep what is behind the hero mid-toned.
- `canvasTex(w, h, draw, [repeatX, repeatY])`: a texture drawn with the 2D canvas (wood grain, fabric, tiles, labels).
- `contact(parent, radius, [x, y, z])`: a soft patch under anything that rests on the ground.
- Parent each moving part to its real pivot (`group`). Gears by tooth count, wheels by distance / radius.
- More modules: put `parts.js` next to `scene.js` and `import {...} from './parts.js'`. Pictures or a model:
  `shorts/<name>/assets/<file>.glb|png|jpg|webp`, loaded from `'/assets/<file>'` (letters, digits, - and _ only).
  A model needs `GLTFLoader` from `three/addons/loaders/GLTFLoader.js`, awaited in `build`, with its credit in
  `SCRIPT.md`. Use only models and pictures the user may use.

## People: `person.js`

```js
import {person} from './person.js'
const man = person(world, {shirt: '#3b78c4', pants: '#5a606b', hair: '#6b4a33', skin: '#f1c8a0', look: 'open'})
// in pose(), from t:
man.set({pelvis: [0, .56, 0], yaw: 0, sit: true, lean: .1, side: 0, twist: 0, head: [turn, nod, tilt],
         hands: {L: [x, y, z], R: null}, feet: {L: null, R: null},
         grip: {R: .9}, pinch: {L: 1}, palm: {L: [1, 0, 0]}})
man.point([.12, .45, -.12])   // a point on the chest in world space (straps, labels, arrows)
man.hand('L'), man.head       // objects to attach things to or to project for labels
```

Faces +x. Standing pelvis height is 0.95, seated on a 0.5 m seat about 0.56. Hands and feet are world points (the
wrists and ankles); arms and legs bend to reach them, a hand left null hangs. `look`: 'open', 'wide', 'closed'.
Lean forward is positive, side leans to the person's right, twist turns the chest left. Several people: call it once
each with different colours.

Hands have two-joint fingers and a thumb. `grip` {L, R}: 0 open hand to 1 fist (default .25, relaxed). `pinch` {L, R}: 1
brings thumb and index finger together with the other fingers curled (a button, a thread). `palm` {L, R}: the world
direction the palm faces (default toward the body): `[0, 0, -1]` to grip a wall, `[0, 1, 0]` for an open palm up.
The wrist is the point you give, the fingertips land about 0.13 m (times the person's scale) beyond it along the
forearm, so aim the wrist short of the target. A pinch is only readable when the thumb faces the camera: pick the hand
and the palm direction for that (a person facing +x seen from +z pinches with the left hand, palm toward +x).
The face is a small dark eye with one highlight, thin brows and mouth, a small nose and a jaw: do not scale the head up.

## Painted textures: `paint.js`

`grass([rx, ry], base)`, `planks([rx, ry], base, boards, seams)`, `dirt`, `paving`, `fabric`, `plastic`, `metal`: each
returns a map. Use it with a white colour: `new T.MeshLambertMaterial({map: grass([8, 8])})`. Repeat counts are how
often the picture repeats across the surface.

## Overlay (labels, arrows, insets)

The overlay is a 2D canvas in a 1080 x 1920 design space at every output size. Captions are drawn after it.
- `projected(object, camera, [dx, dy, dz])` gives the screen point of a spot on a moving object: attach labels and
  arrows to it.
- `label(c, 'TEXT', x, y, size, color, scale)`: heavy yellow type with a dark lip. `pop(t, start)` makes it pop in.
- `arrow(c, [x1, y1], [x2, y2], color, width)`.
- `inset(camera2, x, y, w, h)`: a second live camera in an outlined rounded box (keep the main view's reaction).
- Keep labels clear of the caption band (y about 1250 to 1400) and inside x 60 to 1020.

## Sound

`sounds: [[seconds, type, gain], ...]`, gain 0 to 1 (0.2 is a normal effect, 0.07 a soft tick).
Types: tick click pop thud whoosh sweep ding chime zip splash crack rumble boing buzz rise. An unknown type is
silent and named in the log. `music: 'pad'` is a soft synthesised bed far under the voice, `'pulse'` the same with a
gentle beat, `'none'` silence. Compute repeated sounds (one tick per tooth, per step) from the same keys that move the
picture.

## Files of a short

| File | |
|---|---|
| `shorts/<name>/voice/READ_THIS.txt` | the narration, one sentence group per line: exactly what the voice says |
| `shorts/<name>/SCRIPT.md` | narration, beat table (cue word, what changes, camera, sound), sources, flags |
| `shorts/<name>/scene.js` | the world, the motion, the sounds |
| `shorts/<name>/short.json` | `{"tail": 1.2}`: seconds of picture after the last word |
| `shorts/<name>/voice/` | the voice (voice.mp3, voice_raw.mp3 or the stand-in standin.wav) and `words.json` |
| `out/<name>/` | story.json, stills and sheets, draft.mp4, make.log, the finished `<name>.mp4` |
