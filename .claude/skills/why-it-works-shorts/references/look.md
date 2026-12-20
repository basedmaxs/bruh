# Look and movement

## A world you can turn over

Build enough of the scene to survive the planned camera moves. Pick three depth planes. At the front, crop a bench edge or passing curb. At the action plane, give the hero a silhouette, a shadow and an identifying color. Beyond it, repeat landmarks with variations. Keep the detail legible at 270 px wide. Use short runs of seams, screw heads, little scuffs, stripes, grass tufts, lit windows or gravel. The viewer should know what the world is made of before the narrator says it.

The drawn look comes from the engine, not from each scene. Every frame goes through an ink pass that draws dark navy
lines (#1d2030, about 3.4 px at 1080) wherever depth or surface direction jumps: silhouettes, folds, seams, where an
arm crosses the body. Every lit material (Lambert, Phong, Standard) is turned into flat toon shading with three soft
steps. So build with plain materials and let the engine draw: no glossy plastic, no bloom. The colour does the rest:

- Paint every big surface with a texture from `paint.js` (grass blades, planks, dirt, paving, fabric, plastic, metal).
  A flat untextured floor or wall looks like a 3D render; the painted detail is what makes it look drawn.
- Bright, slightly warm mid-tones: lawn #7dc15a, wood #c1844f, sky #5ca9d6, paving #cdb79a, fabric navy #2f4f9c,
  skin #f1c8a0. Keep what sits behind the hero mid-toned so its line shows. Avoid black surfaces: they swallow lines.
- People come from `person.js`: real proportions (about 1.75 m), T-shirt, trousers, shoes with white soles, hair, ears,
  a drawn face. Never a toy figure with a ball head. Give the hero a shirt colour that differs from the set behind.
- Busy sets: the reference rooms always hold a few props (a plant, cushions, a bowl, a sign). An empty set reads as a test.
- A scene can tune the drawing with `look` in what build() returns: `{ink: 3.4, toon: true, normalEdge: 0.35,
  depthEdge: 0.012}`; `ink: 0` turns the lines off.

These palettes are working choices sampled by eye.

| Set | Fields | Hero and contrast | Continuity |
|---|---|---|---|
| Workbench | oak #BC8A67, lawn #92A65F, timber #876D52 | copper #DE8747, slate #374357, wire red #C34D39 | Keep grain direction, screws and an off-center prop through the macro dive |
| Night street | indigo #192C72, asphalt #555F85, cool windows #283759 | orange #FF863D, charcoal #212332, panes #FFE4A1 | Keep travel direction, light pools and following distance recognizable from above |
| Habitat | earth #9E6B49, grass #A2C865, water #679DCD | dark fur #533A2F, teal #49B4B0, gold #FFC33F | Keep the fence and shoreline through the section view and day change |

## Choreography

- Fit the subject and its next destination in the shot. Leave room toward the movement. Start on action. Use a 35–45° vertical field of view as a working lens. Key both camera position and target. Orbit around a named hinge or contact point. Let the camera settle as the important event happens. Try a 24–60 frame move then tune to the spoken clause. A short hard cut is fine for a new possibility or location.
- To explain an internal process, keep an exterior edge in frame as a scale cue, peel a cover or fade a real mesh, then animate the part beneath. Show thickness and a back wall. Use a second camera inside a rounded inset when losing the main view would hide a simultaneous reaction.
- For a mechanism, parent each part to its real pivot. Constrain gears by tooth count, wheels by distance divided by radius, and links by attachment points. Put the impulse on contact. Slow rapid motion before adding direction arrows. Speed symbols can compress assembly. Clear them when a new claim begins.
- For a route, lay out the roads in meters. Parameterize travel by distance along a curve. Aim each vehicle along its tangent, articulate the front wheels and place headlights on the vehicle. Sample the same path for a growing ribbon, using a small vertical offset to avoid flicker. Retain the same landmark across a top view and the return to eye height.
- For living actors, block the spine, pelvis, limb segments and head around a proportioned skeleton. Offset the gaze before turning. Plant each stance foot until lift-off and carry weight over it. Pin hands to what they hold. For animals, use species-specific gait and limb order, waterline, tail lag and recovery strokes. Prefer a suitable rigged model for close performances. Test a complete stride in isolation.
- Without a model file, build the animal from rounded shapes (`rounded`, `rod`, `solid` in `ink.js`): a body, a head
  with two large dark eyes and a white glint, legs or fins as rods parented at their hips, a tail as two or three
  linked segments that lag the body. Exaggerate the one body part the short is about (the woodpecker's tongue, the
  gecko's toe pads) and give it the yellow label. A car is a box body, a smaller cabin box, four cylinder wheels that
  turn with distance and two warm headlight discs. Keep proportions friendly and simple, never realistic.
- **Crowds.** Use as many figures as the story needs; do not thin a crowded story to two people. Build each figure
  with `person()` (different shirt, trousers, hair and skin colours, a few different heights) and drive the group from
  one small function of the index `i` and time: the same walk or reaction, started a few frames apart, with a slightly
  different speed or direction. Put the figures that carry the story (the one who acts, the one who reacts) in front,
  posed individually, and let the rest of the crowd move simply behind them. Keep a clear gap around the hero and
  its label, never let a front figure block the hero, and keep every figure a full body (no floating heads). Check
  the sheets: a crowd that all moves in step looks like a copy; one that moves at random looks like noise.
- Make the world remember consequences. Keep the wet trail, reset it explicitly, or show time passing. Change lighting, sky and window emission together. Fake cutaways that erase all surrounding context break the explanation.

## Two text layers

The white caption is quiet and punctual. Center the completed group horizontally. White glyph center is typically near y=1313, about 68.4% of 1920. Use a bold geometric sans, lowercase, near-black outline, no box. The kit uses Poppins 600 at 84 px, baseline 1344, an 11 px centered stroke painted behind the fill. Reserve the full phrase width and reveal each token at its onset. Scale the incoming word about 82%, 95%, 101%, 100% over the first four frames. Use one or two words. Keep the first word anchored when the second arrives. Match natural pauses and hold a key word longer. Do not animate an entire sentence at once.

Colored type explains the drawing. One term, number, question mark, red cross or green check can live above a part. Use a very heavy face such as Montserrat 900, warm yellow #FFC335 with a near-black lip, or a semantic color. Scale a unit line down. Limit the time it competes with the caption. When the label carries the exact noun, consider leaving a brief gap in the caption. Connect arrows, rings and measurement bars to the moving object's projected position, or build them in the world for proper occlusion. Clip the tip to the actual edge. Check that icons stay legible on a phone.

## Sound

Start the read almost immediately. Use conversational emphasis and small pauses around reversals. Keep music light, low and cleared for use. Give each scene a recognizable sound, such as a motor hum, street roll or water taps. Add a small click, splash, knock or pitch drop on contact. Cut the bed briefly for a reveal. Do not punctuate every caption. Listen once on a phone speaker for consonants and once without the image for distracting edits. Compose sound cues at the same frame rate as motion.

## How the reference films are paced (study points, not a cut list)

- Something is already moving in frame 0. The first failure lands within 3 to 8 seconds. By about 10 seconds there is
  a second view (overhead, a section, an inset) that shows what the first view could not.
- The middle alternates: a close demonstration, a wider proof, a return to the close evidence with one new fact.
- Two of the three films end on their opening set with motion running across the end; one ends somewhere new on a
  punchline. Do not force a loop. Pick the ending by the story: back on the opening object, changed or proven, for a
  mechanism; somewhere new on a punchline for a decision, a warning or an animal.
- Caption groups change every 10 to 25 frames; a partly revealed pair can sit left of centre until its second word
  arrives.
