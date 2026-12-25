# Writing and beats

## What the format's films have in common (three reference films, studied frame by frame)

The very first word opens a condition. By the time the listener has heard the noun, something is moving. A small, plausible assumption creates the story. The next sentence puts it under pressure. The narrator is matter-of-fact and slightly amused. The world supplies the joke.

Write the last visual first. Then work backwards. What would somebody reasonably try? What would we see go wrong? What changes a single variable? Can a child describe the result with the sound off? If the next fact could be shuffled anywhere, connect it to the last action or cut it.

The three sampled reads average roughly 200–208 transcript tokens per minute including pauses. At that rate budget about 100 words for 30 s, 150 for 45 s, 200 for 60 s or 300 for 90 s. These are starting points. Time a real read, keep a breath after a consequence, and cut an entire tangent before speeding up a reveal. Do not force a minute. The references run 75–119 s.

## Choose a story shape

**Mechanism.** Begin with the crudest version that might work. Test it in the first few seconds. One change solves a visible failure and introduces another. Alternate building a part with looking inside one. Return to the ordinary scale for a real test. Delay the technical name until the viewer knows why the part exists. Give the last fix a payoff in a new condition. For a loop, dismantle or return the hero on the last connective and let frame zero start the condition again.

**Decision.** Put the viewer in motion. Show two intuitive choices and their consequences. Rewind or cut back to the same landmark. Change to a plan view for the comparison, then get close to the detail that resolves it. Play the alternate outcome as a dry visual joke. A clean ending can land better than a reset. For real-world advice verify the jurisdiction and each recommendation independently. Avoid turning a fictional counterexample into a guarantee.

**Behavior.** Give the character a specific want, a repeated route and a distinctive gait. Let a well-meant change produce a mess. Explain the mess with a brief view where the viewer cannot usually look. Return to the same setting, now changed. Raise the stakes using a different time of day or season. Lead into an apparently inexplicable action, show the anatomy or sensory trick, then replay the action with the new information. Keep a fictional setup distinct from animal care guidance.

## Sentence rhythm

- Open directly with “If you…” or “If a…”. Put the agent, verb and object in the first breath. Omit channel introductions, promises to explain, and calls to subscribe unless requested.
- A practical starting pattern is 6–14 words of setup, a short reversal, then an action. Vary it. A two-word reaction can be an entire beat. Use “but”, “so”, “until”, “except”, “now” when the logic needs them. Avoid a chain of interchangeable “then” sentences.
- Use ordinary verbs that give the animator something to do. Replace “causes instability” with what tips, how far, and what it hits. Let a simple physical comparison carry an unfamiliar concept.
- Use a number when the model can show scale, count, distance or a change. Save its label for the moment the number matters. Finish on proof, a payoff, or a spoken bridge that is grammatical when replayed.

## Bahasa Indonesia

For a short whose `short.json` says `"language": "id"` (the default of `node run.mjs new`). Write the narration the way
a friendly person would say it to one other person, not the way a textbook would print it.

- **Opening.** "Kalau kamu …", "Kalau ada …" or "Jika kamu …", then the agent, the verb and the object in the first
  breath, exactly like the English "If you …". Use "kamu" throughout; use "Anda" only if the user asks for a formal
  register, and keep one form for the whole short.
- **Short sentences, everyday verbs.** Setup of 6 to 12 words, then a short reversal, then the action. Prefer
  "dorong", "tarik", "jatuh", "kelihatan", "bisa" to long affixed or formal words ("memperlihatkan",
  "mempertimbangkan", "merupakan", "dapat"). A long word is slow to say, takes a wide caption and is the first thing
  a speech model mishears. Split a long clause with "tapi", "jadi", "sampai", "kecuali", "sekarang", "padahal"; avoid a
  chain of "yang … yang …".
- **Numbers as they are said**: "sembilan puluh", "dua ribu dua puluh enam", "satu koma lima", "lima belas persen".
  Never digits in `READ_THIS.txt`. The timing tool reads Indonesian number words and counts a spoken "90" or "2026"
  as the same words.
- **Spell every word as it will be said.** An acronym is written as it is pronounced; one foreign term is written
  one way everywhere (`READ_THIS.txt`, `SCRIPT.md`, `cue()`), in the form the user will actually say ("resleting" or
  "zipper", not both). Names and foreign words are the ones the speech model may mishear: list them in `SCRIPT.md`.
- **Cues use the spoken word with its affixes** ("menabrak", not "tabrak"), and a repeated word still needs
  `cue(word, n)`.
- **Length.** Plan about 130 words a minute as a starting estimate, then count the first recording (words divided by
  minutes) and correct the script before building a long scene.
- **Captions and labels.** Captions are one or two spoken words; prefer content words of 14 letters or fewer, because
  the self-check flags a caption wider than the frame. Yellow labels are one short word in capitals ("KEPALA",
  "LEHER", "90 DERAJAT").

## What five finished reference shorts do (measured)

Measured on five finished shorts of this format (66 to 115 s, 1080x1920, 60 frames a second), with the speech
transcribed, the shots counted and the camera motion measured frame by frame. Use the numbers as targets, not as
laws.

- **Length and pace.** 66 to 115 s, 16 to 28 narration lines, 198 to 220 words a minute; the voice is on for 96 to
  99 % of the film, so there is no silence to hide a weak scene in.
- **Open with a person's problem, not with the object.** "If you put a thief in a box...", "How to live in a shipping
  container": the first line names a situation, the first "but" comes within 8 s, and the object is explained only
  because the situation fails.
- **A chain, not a list.** Problem, "so you" fix, the name of the part ("that's the ..."), then the fix creates the
  next problem. Three to six links. The last line shows the real object or says "that's how it works".
- **One set and one person for scale.** The same place and the same person (or animal) the whole film; the object
  is built or changed inside that place. A person next to a big prop tells the viewer its size in the first frame.
- **The camera is never still.** In all five films no second of picture was still; 55 to 81 % of the seconds have a
  visible zoom, and a clear change of picture (new angle, macro cut-in, new place) comes 11 to 33 times a minute (median 19), that is
  every 2 to 6 s. A film that changes the picture only 3 times in 32 s (the first version of the example, 5.6 a
  minute) feels static next to them; the example now has 17 a minute.
- **Graphic language.** One new part is shown in yellow (a label, the part itself). Blue arrows mean the motion that
  is wanted, red or pink arrows the reaction or the problem. Small icons carry time: fast-forward (two triangles
  right) when time passes, rewind (two triangles left) when something is undone, a "SLOW MOTION" badge when a moment
  is stretched; "?" and "!" mark a doubt or a failure.
- **Captions.** One or two words, white with a thin dark rim, about two thirds down the frame.
- **Sound.** Narration carries the film; effects are sparse (about 13 to 19 strong ones a minute), each on a
  picture event (a pop-in, a hit, a cut), not a bed of constant noise.

Before building, check the script against these: is there a person with a problem in the first line, a chain of at
least three fixes, and a picture change planned for every second or third line?

## Worked example

The example short in this folder (`shorts/example/`) is this format on one object: why a zipper slider closes one
way and opens the other. Read its `voice/READ_THIS.txt` (the narration, 154 words, about 50 s), `SCRIPT.md` (the beats
and sources) and `scene.js` (every beat tied to a spoken word). It shows the shape in small: the person's problem first (a jacket sewn shut, then buttons that take a minute each),
the fix that creates the part (metal teeth), a convincing wrong
attempt (rows pushed straight together bump), the missing detail named after the viewer has seen the failure (head and
neck, half a tooth), a pull back to the real object, a cutaway that explains the hidden part, the reverse case, and a
return to the same jacket.

Before animating any script, check that the first failure, the fix and the hidden part each have a visible before and
after.
