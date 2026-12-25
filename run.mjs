// One entry point for everything, the same on Windows, macOS and Linux. Run it from the project folder:
//
//   node run.mjs check                      list what is installed and what is missing (changes nothing)
//   node run.mjs setup                      install the project's packages (Node packages, .venv)
//   node run.mjs setup --steps              only the project's own step (find a browser to draw with): no npm, no pip
//   node run.mjs speed [--software]         which graphics device draws the frames, and how long a video takes here
//                                           (--software: measure without the graphics card)
//   node run.mjs example                    make the example video (the zipper) from start to finish
//   node run.mjs example --test             fault finder: six stills of the example, no voice step, no sound
//   node run.mjs new <name>                 start a new short (letters and digits, e.g. umbrella)
//   node run.mjs standin <name>             computer stand-in voice + word times, for drafts and tests
//   node run.mjs voice <name> [file] [--raw]
//                                           time a real voice. With no file: the one in shorts/<name>/voice/
//                                           (voice.mp3 = a clean read or a text-to-speech file, voice_raw.mp3 = a read
//                                           with retakes, which is cleaned first). A file you name is copied there.
//   node run.mjs stills <name> <frames | --every 1.5> [--width 540] [--name a] [--no-sheets]
//   node run.mjs review <name> [--video]       the pack for the picture reviewer: a picture a second, sheets, hints (--video: from the finished mp4)
//                                           check stills (frame numbers 30,120,210 or one every so many seconds),
//                                           tiled on sheets: out/<name>/<name>_sheet1.jpg ... (<name> = --name, default a)
//   node run.mjs selfcheck <name>           pose the short at every quarter second and print what is wrong
//   node run.mjs draft <name>               the whole short at 360x640 with sound, fast: out/<name>/draft.mp4
//   node run.mjs make <name>                the whole chain to out/<name>/<name>.mp4 at 1080x1920 (log: out/<name>/make.log)
//   node run.mjs status <name>              the last lines of that log and STATE: RUNNING, FINISHED or FAILED
//   node run.mjs frames <name> <seconds>    full-size frames of the finished video, e.g. frames zipper 5,17,30
//   node run.mjs serve <name>               a local page to scrub the short frame by frame (silent; Ctrl+C stops it)
//   node run.mjs sound <name>               only the effects and music: out/<name>/fx.wav
//   node run.mjs sheet <out.jpg> <columns> <cell width> <pictures...>     tile any pictures into one sheet
//   node run.mjs py <script.py> [args]      run a tool in scripts/ with the project's own Python
//   node _update/run.mjs update             bring an older project up to this version (see INSTALL.md)
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {create} from './aiquest/run-lib.mjs'
import {findBrowser} from './scripts/browser.mjs'

const cwd0 = process.cwd()
const root = path.dirname(fileURLToPath(import.meta.url))
process.chdir(root)
const k = create(root, {pyMin: 10, pyMax: 12})

const EXAMPLE = 'example'
const SLUG_HINT = 'lower-case letters and digits, starting with a letter'
const STANDIN_SPEED = '1.1' // the format reads at about 200 words a minute
const TYPICAL_SECONDS = 60
const AUDIO = ['.mp3', '.wav', '.m4a', '.flac', '.ogg', '.opus', '.aac', '.aif', '.aiff', '.wma', '.mp4', '.mov', '.webm', '.mka']
const rel = (p) => path.relative(root, p).split(path.sep).join('/')
const readJson = (f) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'))
  } catch {
    return null
  }
}
const sha = (data) => crypto.createHash('sha1').update(data).digest('hex').slice(0, 16)

/* The language of a short's narration: "language" in shorts/<name>/short.json. Indonesian ("id") when it is not */
/* there, English ("en") for the example. The Python tools read it from AIQUEST_LANG (speech model, language, fillers). */
const langOf = (slug) => String(readJson(path.join(root, 'shorts', slug, 'short.json'))?.language ?? 'id').toLowerCase()
const applyLang = (slug) => {
  process.env.AIQUEST_LANG = langOf(slug)
}

const dirs = (slug) => {
  const short = path.join(root, 'shorts', slug)
  const voice = path.join(short, 'voice')
  return {
    short,
    voice,
    scene: path.join(short, 'scene.js'),
    script: path.join(voice, 'READ_THIS.txt'),
    words: path.join(voice, 'words.json'),
    standinWav: path.join(voice, 'standin.wav'),
    standinJson: path.join(voice, 'standin.json'),
    rawDone: path.join(voice, 'voice_raw.done'),
    cleanWav: path.join(voice, 'voice.wav'),
    out: path.join(root, 'out', slug),
  }
}
const needPackages = () => {
  if (!k.findPkg('three') || !k.findPkg('playwright-core') || !k.findPkg('@fontsource/poppins')) k.die('The packages are not installed yet. Run: node run.mjs setup')
}
const needShort = (slug) => {
  if (!fs.existsSync(dirs(slug).scene)) k.die(`There is no short called "${slug}" (no shorts/${slug}/scene.js). Start one with: node run.mjs new ${slug}`)
}
const slugArg = (s) => k.slugOf(s, /^[a-z][a-z0-9]*$/, SLUG_HINT)

/* The project's own FFmpeg (it comes with the Python package imageio-ffmpeg). Asked once, handed on as AIQUEST_FFMPEG. */
let ffmpegPath = null
const ffmpeg = () => {
  if (!ffmpegPath) {
    const asked = process.env.AIQUEST_FFMPEG || (k.hasVenv() && k.quiet(k.venvPy, ['-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], {env: k.pyEnv()}))
    ffmpegPath = (asked ? asked.split(/\r?\n/).pop().trim() : '') || 'ffmpeg'
  }
  return ffmpegPath
}
const toolEnv = () => k.pyEnv({AIQUEST_FFMPEG: ffmpeg()})

/* ---------------------------------------------------------------- check and setup */
function check() {
  const {rows} = k.baseRows()
  rows.push(['three.js, playwright-core and the two fonts (Node packages)', ['three', 'playwright-core', '@fontsource/poppins', '@fontsource/montserrat'].every((n) => k.findPkg(n)), '', 'node run.mjs setup'])
  rows.push(['Python packages with FFmpeg (.venv)', k.pyCan('numpy, PIL, faster_whisper, av, imageio_ffmpeg, onnxruntime, espeakng_loader, phonemizer'), '', 'node run.mjs setup'])
  const browser = findBrowser(k)
  rows.push(['A browser that draws the frames (Chrome, Edge or Chromium)', !!browser, browser ? path.basename(browser) : '', 'install Google Chrome from https://www.google.com/chrome/ (or set CHROME_PATH)'])
  rows.push(['The example short (shorts/example)', fs.existsSync(dirs(EXAMPLE).scene) && fs.existsSync(dirs(EXAMPLE).standinWav), '', 'part of the zip: unpack it again'])
  let st = null
  if (k.hasVenv()) {
    const text = k.quiet(k.venvPy, ['aiquest/models.py', 'status'], {env: k.pyEnv()})
    try {
      st = JSON.parse(text.slice(text.indexOf('{')))
    } catch {
      st = null
    }
  }
  const optional = [
    ['Speech model that times a recording (about 500 MB, English small.en or multilingual small)', !!st?.speech?.ready, '', 'it downloads by itself the first time a voice is timed'],
    ['Stand-in voice (338 MB)', !!st?.standin?.ready, '', 'it downloads by itself the first time node run.mjs standin runs'],
  ]
  return k.report(rows, optional, 'Make the example video: node run.mjs example')
}

function steps() {
  const b = findBrowser(k)
  if (!b) k.die('No Chrome, Edge or Chromium was found on this computer. Install Google Chrome from https://www.google.com/chrome/ and run this again (or set CHROME_PATH to a Chrome, Edge or Chromium program).')
  console.log(`\nThe frames are drawn with: ${b}`)
}

function setup(stepsOnly) {
  if (stepsOnly) {
    steps()
    console.log('\nSTEPS DONE')
    return
  }
  const n = k.nodeCheck()
  if (!n.ok) k.die(`Node.js ${n.version} is too old: this needs ${n.want}. Install the LTS version from https://nodejs.org, open a new terminal, run this again.`)
  console.log('\n1/3 Node packages: three.js, playwright-core and two fonts (about 40 MB)')
  k.installNode()
  console.log('\n2/3 Python environment in .venv: speech-to-text, the stand-in voice, FFmpeg')
  k.installPython(['requirements.txt'])
  console.log("\n3/3 The project's own step: a browser to draw with")
  steps()
  if (check().length) k.die('Setup ended but something is still missing (see the list).')
  console.log('\nSETUP DONE')
}

/* ---------------------------------------------------------------- the voice */
/* One rule: of the voices lying in shorts/<name>/voice/ (voice_raw.*, voice.*, standin.wav), the one that was put */
/* there last is used. voice.wav made by cleaning a raw recording is our own product and does not count as put there. */
const arrived = (f) => {
  const s = fs.statSync(f)
  return Math.max(s.mtimeMs, s.ctimeMs, s.birthtimeMs)
}
const scriptLines = (slug) => {
  const f = dirs(slug).script
  if (!fs.existsSync(f)) return []
  const text = fs.readFileSync(f, 'utf8')
  return (text.charCodeAt(0) === 0xfeff ? text.slice(1) : text).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
}
const scriptSha = (slug) => sha(scriptLines(slug).join('\n'))

function voiceState(slug) {
  const d = dirs(slug)
  const files = fs.existsSync(d.voice) ? fs.readdirSync(d.voice) : []
  const named = (stem) => files.filter((f) => path.parse(f).name.toLowerCase() === stem && AUDIO.includes(path.extname(f).toLowerCase())).map((f) => path.join(d.voice, f))
  const done = readJson(d.rawDone)
  const isProduct = (f) => !!done && path.basename(f).toLowerCase() === 'voice.wav' && fs.statSync(f).size === done.outBytes
  const mark = readJson(d.standinJson)
  const isStandin = (f) => path.basename(f) === 'standin.wav'
  const all = [
    ...named('voice_raw').map((file) => ({kind: 'raw', file})),
    ...named('voice').filter((f) => !isProduct(f)).map((file) => ({kind: 'clean', file})),
    ...named('standin').filter((f) => path.basename(f) === 'standin.wav').map((file) => ({kind: 'standin', file})),
  ].map((x) => ({...x, at: arrived(x.file)})).sort((a, b) => b.at - a.at)
  return {d, all, real: all.filter((x) => x.kind !== 'standin'), done, mark, isStandin, isProduct}
}

/** Copy a file the user named into the fixed place, so it is the voice that arrived last. */
function placeVoice(slug, file, raw) {
  const d = dirs(slug)
  const src = path.resolve(cwd0, file)
  const inRoot = path.resolve(root, file)
  const from = fs.existsSync(src) ? src : fs.existsSync(inRoot) ? inRoot : null
  if (!from) k.die(`There is no file "${file}". Give the recording's path, or put it in shorts/${slug}/voice/ as voice.mp3 (a read with retakes: voice_raw.mp3).`)
  const ext = path.extname(from).toLowerCase()
  if (!AUDIO.includes(ext)) k.die(`"${path.basename(from)}" does not look like a sound file. Use mp3, wav, m4a or flac.`)
  fs.mkdirSync(d.voice, {recursive: true})
  const dest = path.join(d.voice, (raw ? 'voice_raw' : 'voice') + ext)
  if (path.resolve(dest).toLowerCase() !== from.toLowerCase()) fs.copyFileSync(from, dest)
  const now = new Date()
  fs.utimesSync(dest, now, now)
  if (!raw && fs.existsSync(d.rawDone) && path.basename(dest).toLowerCase() === 'voice.wav') fs.rmSync(d.rawDone)
  return dest
}

/** A raw recording with retakes -> shorts/<name>/voice/voice.wav. Skipped when done for this file and this script. */
async function cleanRaw(slug, rawFile, io) {
  const st = voiceState(slug)
  const d = st.d
  const id = {raw: path.basename(rawFile), rawSha: sha(fs.readFileSync(rawFile)), script: scriptSha(slug)}
  const done = st.done
  if (done && done.raw === id.raw && done.rawSha === id.rawSha && done.script === id.script && fs.existsSync(d.cleanWav) && fs.statSync(d.cleanWav).size === done.outBytes) {
    io.say(`The raw recording ${id.raw} is already cleaned for this script: ${rel(d.cleanWav)}`)
    return d.cleanWav
  }
  if (fs.existsSync(d.cleanWav) && !st.isProduct(d.cleanWav)) {
    const old = path.join(d.voice, 'old')
    fs.mkdirSync(old, {recursive: true})
    const keep = path.join(old, `voice-${Date.now()}.wav`)
    fs.renameSync(d.cleanWav, keep)
    io.say(`An older voice.wav was moved to ${rel(keep)}: the cleaned recording takes its place.`)
  }
  fs.rmSync(d.rawDone, {force: true})
  io.say(`Cleaning the raw recording ${id.raw}: the best take of every line, no fillers, no dead air.`)
  const edit = path.join(d.voice, 'edit.json')
  const code = await io.py(['aiquest/retakes.py', d.script, rawFile, d.cleanWav, '--edit', edit])
  if (code === 2) {
    const lines = scriptLines(slug)
    const lost = (readJson(edit)?.phrases ?? []).filter((p) => p.take === null || p.take === undefined).map((p) => Number(String(p.id).replace(/\D/g, '')))
    const list = lost.map((n) => `  line ${n}: ${lines[n - 1] ?? ''}`).join('\n')
    io.fail(`MISSING LINES: these lines of ${rel(d.script)} were not found in the recording ${id.raw}:\n${list}\nRecord them again (the whole script, or only these lines added at the end of the same file), or change the script to what was said. Then run this again.`)
  }
  if (code !== 0) io.fail(`Cleaning the raw recording failed (exit code ${code}). The reason is in the lines above.`)
  fs.writeFileSync(d.rawDone, JSON.stringify({...id, outBytes: fs.statSync(d.cleanWav).size, made: new Date().toISOString()}, null, 1) + '\n')
  return d.cleanWav
}

const putWords = (slug, words) => {
  const text = JSON.stringify(words, null, 0).replace(/\},\{/g, '},\n{') + '\n'
  fs.writeFileSync(dirs(slug).words, text)
}

/** Word times of a clean voice file (scripts/words.py: the speech model hears it, the script gives the spelling). */
async function timeVoice(slug, file, io) {
  const d = dirs(slug)
  const code = await io.py(['scripts/words.py', file, d.script, d.words])
  if (code !== 0) io.fail(`Timing the voice failed (exit code ${code}). The reason is in the lines above.`)
  const words = readJson(d.words)
  if (!Array.isArray(words) || !words.length) io.fail('No word times were written. Is the script empty?')
  putWords(slug, words)
  const lines = scriptLines(slug)
  const off = []
  for (let i = 0; i < lines.length; i++) {
    const w = words.filter((x) => x.line === i)
    const guessed = w.filter((x) => x.guess).length
    if (w.length && guessed >= Math.max(2, Math.ceil(w.length / 2))) off.push(i + 1)
  }
  const guesses = words.filter((x) => x.guess).length
  io.say(`VOICE TIMED: ${words.length} words, ${guesses} placed by guess, last word ends at ${words[words.length - 1].e} s. Word times: ${rel(d.words)}`)
  if (off.length) io.say(`LINES THAT DO NOT MATCH THE SCRIPT (half or more of their words were not heard): ${off.map((n) => `line ${n} "${lines[n - 1].slice(0, 50)}"`).join('; ')}. The recording differs from ${rel(d.script)} there.`)
  return {words, off}
}

function standinWords(slug, data) {
  const lines = scriptLines(slug)
  const words = []
  for (const ln of data.lines ?? []) for (const w of ln.words ?? []) words.push({w: w.w, line: ln.i, s: w.t, e: w.end})
  const want = lines.join(' ').split(/\s+/).filter(Boolean).length
  if (!words.length || words.length !== want) return null
  words[0].source = 'standin'
  putWords(slug, words)
  return words
}

/** The stand-in voice for a short: standin.wav, standin.json and the same words.json a real voice gives. */
async function makeStandin(slug, io) {
  const d = dirs(slug)
  applyLang(slug)
  if (langOf(slug) !== 'en') io.fail(`The stand-in voice speaks English only, and shorts/${slug} is in "${langOf(slug)}" (short.json). Record the narration instead: a rough read on a phone is enough to build the picture on. Then run: node run.mjs voice ${slug} <file>. When the final read arrives, run it again and the picture re-times itself.`)
  if (!scriptLines(slug).length) io.fail(`The script is empty. Write the lines to read into ${rel(d.script)} first.`)
  const code = await io.py(['aiquest/standin.py', d.script, d.standinWav, '--json', d.standinJson, '--speed', STANDIN_SPEED, '--lead', '0.15'])
  if (code !== 0) io.fail(`The stand-in voice failed (exit code ${code}). The reason is in the lines above.`)
  const data = readJson(d.standinJson)
  if (!data) io.fail('The stand-in voice wrote no timing file.')
  Object.assign(data, {file: 'standin.wav', bytes: fs.statSync(d.standinWav).size, script: scriptSha(slug)})
  fs.writeFileSync(d.standinJson, JSON.stringify(data, null, 1) + '\n')
  const now = new Date()
  fs.utimesSync(d.standinWav, now, now)
  const words = standinWords(slug, data)
  if (!words) io.fail('The stand-in timing does not fit the script (the word counts differ).')
  const wpm = Math.round((words.length / data.duration) * 60)
  io.say(`STAND-IN READY: ${rel(d.standinWav)}, ${data.duration} s, ${words.length} words (${wpm} words a minute). Word times: ${rel(d.words)} (inside a line they are estimates, marked "source": "standin").`)
  return {file: d.standinWav, words}
}

/** `voice <name>`: the real voice that arrived last. A raw one is cleaned, then the clean file is timed. */
async function realVoice(slug, io) {
  applyLang(slug)
  const st = voiceState(slug)
  const pick = st.real[0]
  if (!pick) io.fail(`There is no recording yet. Put it in shorts/${slug}/voice/ as voice.wav or voice.mp3 (a clean read or a text-to-speech file) or voice_raw.wav (a read with retakes), or name the file: node run.mjs voice ${slug} <file>.${langOf(slug) === 'en' ? ` For a draft without a recording: node run.mjs standin ${slug}` : ' There is no stand-in voice for this language: a rough read of the narration works as the draft.'}`)
  if (st.real.length > 1) io.say(`More than one recording is in shorts/${slug}/voice/. Using the one that was put there last: ${path.basename(pick.file)}`)
  if (!scriptLines(slug).length) io.fail(`The script is empty. Write the lines to read into ${rel(st.d.script)} first.`)
  const file = pick.kind === 'raw' ? await cleanRaw(slug, pick.file, io) : pick.file
  const timed = await timeVoice(slug, file, io)
  if (st.mark?.file === 'standin.wav') {
    // the real voice replaces a stand-in made earlier
    fs.rmSync(st.d.standinWav, {force: true})
    fs.rmSync(st.d.standinJson, {force: true})
  }
  return {file, standin: false, ...timed}
}

/** What `make` and `draft` use: the voice that arrived last, real or stand-in. */
async function anyVoice(slug, io) {
  const st = voiceState(slug)
  const pick = st.all[0]
  if (!pick) io.fail(`There is no voice yet. Put the recording in shorts/${slug}/voice/ as voice.wav or voice.mp3 (a read with retakes: voice_raw.wav)${langOf(slug) === 'en' ? `, or make a stand-in for a draft: node run.mjs standin ${slug}` : '. There is no stand-in voice for this language: a rough read of the narration works as the draft'}`)
  if (pick.kind !== 'standin') {
    // already timed for this file and this script? then do not run the speech model again
    const words = readJson(st.d.words)
    const mark = readJson(path.join(st.d.voice, 'timed.json'))
    if (pick.kind === 'clean' && words?.length && mark?.file === path.basename(pick.file) && mark.bytes === fs.statSync(pick.file).size && mark.script === scriptSha(slug) && words[0].source !== 'standin') {
      io.say(`Voice: ${rel(pick.file)} (already timed: ${words.length} words).`)
      return {file: pick.file, standin: false, words, off: []}
    }
    const v = await realVoice(slug, io)
    fs.writeFileSync(path.join(st.d.voice, 'timed.json'), JSON.stringify({file: path.basename(v.file), bytes: fs.statSync(v.file).size, script: scriptSha(slug)}) + '\n')
    return v
  }
  if (st.real.length) io.say(`A recording is in shorts/${slug}/voice/ too, but the stand-in was made after it, so the stand-in is used. To use the recording: node run.mjs voice ${slug}`)
  if (st.mark?.script === scriptSha(slug)) {
    const words = standinWords(slug, st.mark)
    if (words) {
      io.say(`Stand-in voice: ${rel(pick.file)}, ${words.length} words (its own word times).`)
      return {file: pick.file, standin: true, words, off: []}
    }
  }
  io.say('The script changed since the stand-in was made: speaking it again.')
  return {...(await makeStandin(slug, io)), standin: true, off: []}
}

const plainIo = {
  say: (line) => console.log(line),
  py: async (args) => k.py(args, {env: toolEnv()}).status ?? 1,
  fail: (why) => k.die(why),
}

/* ---------------------------------------------------------------- story, self-check, pictures */
const storyNow = (slug) => k.must(k.node('scripts/story.mjs', [slug]), 'writing the story (frames and captions)')
const needStory = (slug) => {
  if (!fs.existsSync(dirs(slug).words)) k.die(`There is no voice timing yet for ${slug}. Run node run.mjs standin ${slug} (a draft) or node run.mjs voice ${slug} (a recording) first.`)
  storyNow(slug)
}
const lastLine = (text, tag) => {
  const line = String(text || '').split(/\r?\n/).reverse().find((l) => l.startsWith(tag + ' '))
  return line ? JSON.parse(line.slice(tag.length + 1)) : null
}

/** Print the self-check. Returns the number of problems (warnings about stillness do not count). */
function printCheck(r) {
  if (!r) return 1
  const all = [...new Set([...(r.errors ?? []), ...r.problems])]
  for (const p of all) console.log('  PROBLEM: ' + p)
  for (const s of r.still) console.log('  STILL:   ' + s + ' (make something move, or cut: a short never stands still)')
  console.log(all.length ? `SELF-CHECK: ${all.length} problem(s).` : `SELF-CHECK: 0 problems${r.still.length ? `, ${r.still.length} still stretch(es) to look at` : ''}.`)
  return all.length
}
function selfcheck(slug) {
  needPackages()
  needShort(slug)
  needStory(slug)
  const r = k.quiet(process.execPath, ['scripts/render.mjs', 'check', slug], {env: process.env})
  const res = lastLine(r, 'CHECK_RESULT')
  if (!res) {
    k.run(process.execPath, ['scripts/render.mjs', 'check', slug])
    k.die('The self-check could not run: the reason is in the lines above.')
  }
  return printCheck(res)
}

function stills(slug, args) {
  needPackages()
  needShort(slug)
  needStory(slug)
  const opt = {width: '540', name: 'a', every: null, noSheets: false}
  const pos = []
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--width') opt.width = args[++i]
    else if (args[i] === '--name') opt.name = args[++i]
    else if (args[i] === '--every') opt.every = args[++i]
    else if (args[i] === '--no-sheets') opt.noSheets = true
    else pos.push(args[i])
  }
  if ((!opt.every && !/^\d+(,\d+)*$/.test(pos[0] ?? '')) || (opt.every && !(Number(opt.every) > 0)) || !/^[a-z0-9]+$/i.test(opt.name)) {
    k.die(`Say which frames: frame numbers (30,120,210) or --every <seconds>. Example: node run.mjs stills ${slug} --every 1.5   or   node run.mjs stills ${slug} 300,1200 --width 1080 --name b`)
  }
  const story = readJson(path.join(dirs(slug).out, 'story.json'))
  const list = opt.every ? Array.from({length: Math.floor(story.frames / (Number(opt.every) * 60)) + 1}, (_, i) => Math.min(story.frames - 1, Math.round(i * Number(opt.every) * 60))) : pos[0].split(',').map(Number)
  const d = dirs(slug)
  for (const f of fs.existsSync(d.out) ? fs.readdirSync(d.out) : []) if (f.startsWith(opt.name + '_') && f.endsWith('.jpg')) fs.rmSync(path.join(d.out, f))
  const r = k.quiet(process.execPath, ['scripts/render.mjs', 'stills', slug, [...new Set(list)].join(','), opt.width, opt.name + '_'])
  const files = lastLine(r, 'STILLS_JSON')
  if (!files) {
    k.run(process.execPath, ['scripts/render.mjs', 'stills', slug, list.join(','), opt.width, opt.name + '_'])
    k.die('The stills could not be made: the reason is in the lines above.')
  }
  const sheets = []
  if (k.hasVenv() && !opt.noSheets) {
    for (let i = 0; i < files.length; i += 20) {
      const sheet = `out/${slug}/${opt.name}_sheet${i / 20 + 1}.jpg`
      k.must(k.py(['scripts/sheet.py', sheet, '5', '216', ...files.slice(i, i + 20)]), 'making the sheet')
      sheets.push(sheet)
    }
  }
  console.log(`STILLS DONE: ${files.length} stills (out/${slug}/${opt.name}_<seconds>s_f<frame>.jpg)${sheets.length ? `, sheets to look at: ${sheets.join(', ')}` : ''}`)
}

/* ---------------------------------------------------------------- the second agent's pack */
function review(slug, args) {
  needPackages()
  needShort(slug)
  needStory(slug)
  if (!k.hasVenv()) k.die('The Python environment (.venv) is not there yet. Run: node run.mjs setup')
  const d = dirs(slug)
  const video = args.includes('--video')
  if (video) {
    const final = path.join(d.out, `${slug}.mp4`)
    if (!fs.existsSync(final)) k.die(`There is no out/${slug}/${slug}.mp4 yet. Make it first: node run.mjs make ${slug}`)
    for (const f of fs.readdirSync(d.out)) if (f.startsWith('r_') && f.endsWith('.jpg')) fs.rmSync(path.join(d.out, f))
    const story = readJson(path.join(d.out, 'story.json'))
    for (let t = 0; t < story.seconds; t += 1) {
      const out = path.join(d.out, `r_${t.toFixed(2)}s_f${Math.round(t * 60)}.jpg`)
      k.must(k.run(ffmpeg(), ['-v', 'error', '-y', '-ss', String(t), '-i', final, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '2', out]), `taking the frame at ${t} s`)
    }
  } else {
    stills(slug, ['--every', '1', '--name', 'r', '--width', '720', '--no-sheets'])
  }
  k.must(k.py(['scripts/review_pack.py', slug, video ? 'video' : 'stills']), 'making the review pack')
}

/* ---------------------------------------------------------------- the chain: draft and make */
async function make(slug, opt = {}) {
  needPackages()
  needShort(slug)
  applyLang(slug)
  if (!k.hasVenv()) k.die('The Python environment (.venv) is not there yet. Run: node run.mjs setup')
  if (opt.voice) placeVoice(slug, opt.voice, opt.raw)
  const draft = !!opt.draft
  const width = draft ? 360 : 1080
  const d = dirs(slug)
  const log = k.openLog(slug, 7, draft ? 'draft.log' : 'make.log')
  const env = {...toolEnv(), NO_COLOR: '1'}
  const io = {say: log.say, py: (args) => log.py(args, {must: false, env}), fail: (why) => log.fail(why)}
  log.say(`Making ${draft ? 'a 360x640 draft of ' : ''}"${slug}". The log is out/${slug}/${draft ? 'draft' : 'make'}.log`)

  log.step('voice and word times')
  const voice = await anyVoice(slug, io)
  if (voice.standin) log.say(k.STANDIN_NOTE)

  log.step('story: frames and captions')
  await log.node('scripts/story.mjs', [slug], {env})
  const story = readJson(path.join(d.out, 'story.json'))

  log.step('self-check')
  let res = null
  await log.node('scripts/render.mjs', ['check', slug], {env, onLine: (l) => {
    if (l.startsWith('CHECK_RESULT ')) res = JSON.parse(l.slice(13))
  }})
  if (!res) log.fail('The self-check gave no result.')
  const bad = [...new Set([...(res.errors ?? []), ...res.problems])]
  for (const s of res.still) log.say('  STILL: ' + s)
  if (bad.length) log.fail(`SELF-CHECK: ${bad.length} problem(s):\n${bad.map((p) => '  ' + p).join('\n')}\nFix them in shorts/${slug}/scene.js and run this again.`)
  log.say('SELF-CHECK: 0 problems.')

  log.step('sound effects and music')
  fs.rmSync(path.join(d.out, 'info.json'), {force: true})
  await log.node('scripts/render.mjs', ['info', slug], {env})
  if (!readJson(path.join(d.out, 'info.json'))) log.fail('The page gave no sound list.')
  await log.node('scripts/sound.mjs', [slug], {env})

  log.step(`render at ${width}x${(width * 16) / 9}`)
  const silent = path.join(d.out, draft ? 'draft_silent.mp4' : 'video_silent.mp4')
  await log.node('scripts/render.mjs', ['video', slug, String(width), rel(silent)], {env})

  log.step('voice, effects and music mixed and joined')
  const mixWav = path.join(d.out, 'mix.wav')
  await log.exec(ffmpeg(), ['-v', 'error', '-y', '-i', voice.file, '-i', path.join(d.out, 'fx.wav'), '-filter_complex',
    `[0:a]aresample=48000,aformat=channel_layouts=mono[v];[1:a]aresample=48000[f];[v][f]amix=inputs=2:normalize=0:duration=longest,apad,atrim=0:${(story.frames / 60 + 0.1).toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[m]`,
    '-map', '[m]', '-ac', '2', mixWav], {env})
  const final = path.join(d.out, draft ? 'draft.mp4' : `${slug}.mp4`)
  await log.exec(ffmpeg(), ['-v', 'error', '-y', '-i', silent, '-i', mixWav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final], {env})

  log.step('the finished file checked')
  let probe = null
  await log.py(['scripts/probe.py', final], {env, onLine: (l) => {
    if (l.startsWith('PROBE_JSON ')) probe = JSON.parse(l.slice(11))
  }})
  if (!probe) log.fail('The finished file could not be read.')
  const wantH = (width * 16) / 9
  const okFile = probe.width === width && probe.height === wantH && Math.abs(probe.fps - 60) < 0.01 && Math.abs(probe.frames - story.frames) <= 1 && probe.audio === 'aac'
  if (!okFile) log.fail(`The file is not what it should be: ${JSON.stringify(probe)} (wanted ${width}x${wantH}, 60 fps, ${story.frames} frames, aac sound).`)
  fs.rmSync(silent, {force: true})
  const sheet = path.join(d.out, draft ? 'draft_sheet.jpg' : `${slug}_sheet.jpg`)
  const rows = Math.max(1, Math.ceil((probe.seconds * 2) / 12))   // every half second of the film, however long it is
  await log.exec(ffmpeg(), ['-v', 'error', '-y', '-i', final, '-vf', `fps=2,scale=144:256,tile=12x${rows}:padding=3`, '-frames:v', '1', '-q:v', '3', sheet], {env})
  if (voice.standin) log.say(`\n${k.STANDIN_NOTE}`)
  log.done(final, `${probe.seconds} s, ${width}x${wantH}, ${probe.frames} frames. Sheet (two frames a second): ${rel(sheet)}.${draft ? '' : ` Now look at three full-size frames: node run.mjs frames ${slug} <seconds,seconds,seconds>`}`)
}

async function quickTest() {
  needPackages()
  storyNow(EXAMPLE)
  const t0 = Date.now()
  const r = k.run(process.execPath, ['scripts/render.mjs', 'stills', EXAMPLE, '0,600,1200,1800,2400,3000', '540', 'test_'])
  if (r.status !== 0) k.die('The test stills failed: the reason is in the lines above. Is a browser installed? (node run.mjs check)')
  console.log(`\nTest stills done in ${((Date.now() - t0) / 1000).toFixed(0)} s: out/example/test_*.jpg (six frames of the example, no sound)`)
}

function speed(args) {
  needPackages()
  storyNow(EXAMPLE)
  const sw = args.includes('--software')
  console.log(`Speed check: 150 frames of the example at full size${sw ? ', drawn in software (no graphics card)' : ''}. This takes under a minute.`)
  const out = k.quiet(process.execPath, ['scripts/render.mjs', 'speed', EXAMPLE, ...(sw ? ['--software'] : [])])
  const raw = lastLine(out, 'SPEED_RAW')
  if (!raw) {
    k.run(process.execPath, ['scripts/render.mjs', 'speed', EXAMPLE, ...(sw ? ['--software'] : [])])
    k.die('The speed check could not run: the reason is in the lines above.')
  }
  // drawing the frame is most of the time; encoding adds about a fifth
  const secPerVideoSec = raw.perFrame * 60 * 1.2
  k.speedReport({graphics: raw.gpu, software: raw.software, secPerVideoSec, exampleSeconds: raw.frames / 60, typicalSeconds: TYPICAL_SECONDS})
}

function frames(slug, list) {
  const d = dirs(slug)
  const final = path.join(d.out, `${slug}.mp4`)
  if (!fs.existsSync(final)) k.die(`There is no out/${slug}/${slug}.mp4 yet. Make it first: node run.mjs make ${slug}`)
  const times = (list || '').split(',').map(Number).filter((t) => Number.isFinite(t) && t >= 0)
  if (!times.length) k.die(`Say which seconds, e.g. node run.mjs frames ${slug} 5,17,30`)
  const made = []
  for (const t of times) {
    const out = path.join(d.out, `final_${String(t).replace('.', '_')}s.jpg`)
    k.must(k.run(ffmpeg(), ['-v', 'error', '-y', '-ss', String(t), '-i', final, '-frames:v', '1', '-q:v', '2', out]), `taking the frame at ${t} s`)
    made.push(rel(out))
  }
  console.log(`FRAMES DONE (full size, from the finished video): ${made.join(', ')}`)
}

function newShort(slug) {
  if (!/^[a-z][a-z0-9]*$/.test(slug || '') || slug === EXAMPLE || slug === 'engine') k.die(`Give the new short a name: ${SLUG_HINT}, not "example" or "engine". Example: node run.mjs new umbrella`)
  const d = dirs(slug)
  if (fs.existsSync(d.scene)) k.die(`shorts/${slug}/ already exists: work there, or pick another name.`)
  fs.mkdirSync(d.voice, {recursive: true})
  fs.copyFileSync(path.join(root, 'engine', 'starter-scene.js'), d.scene)
  if (!fs.existsSync(d.script)) fs.writeFileSync(d.script, '# One sentence group per line. Lines starting with # are not read. This is exactly what the voice says.\n')
  const sm = path.join(d.short, 'SCRIPT.md')
  if (!fs.existsSync(sm)) fs.writeFileSync(sm, `# ${slug}\n\n## Narration\n\n(the same lines as voice/READ_THIS.txt)\n\n## Beats\n\n| Cue word | What changes on screen | Camera | Sound |\n|---|---|---|---|\n\n## Sources\n\n## Flags\n`)
  fs.writeFileSync(path.join(d.short, 'short.json'), JSON.stringify({tail: 1.2, language: 'id'}, null, 1) + '\n')
  console.log(`NEW SHORT: shorts/${slug}/ with scene.js (a starter scene to replace), voice/READ_THIS.txt (the script, empty), SCRIPT.md and short.json (language "id" = Indonesian narration; set "en" for English, the only language with a stand-in voice).`)
}

/* ---------------------------------------------------------------- update an older project (run from _update/) */
function update() {
  const target = path.dirname(root)
  const skill = path.join('.claude', 'skills', 'why-it-works-shorts', 'SKILL.md')
  if (path.basename(root) !== '_update' || !fs.existsSync(path.join(target, skill))) {
    k.die('This command brings an older project up to date. Unpack the new zip into a folder called _update inside the project folder, then run from the project folder: node _update/run.mjs update')
  }
  const studio = readJson(path.join(root, 'studio.json')) ?? {}
  const keep = studio.update?.keep ?? []
  const merge = studio.update?.merge ?? []
  const day = new Date().toISOString().slice(0, 10)
  let backup = path.join(target, '_backup', day)
  for (let n = 2; fs.existsSync(backup); n++) backup = path.join(target, '_backup', `${day}-${n}`)
  const walk = (dir) => fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
  const same = (a, b) => fs.statSync(a).size === fs.statSync(b).size && fs.readFileSync(a).equals(fs.readFileSync(b))
  const res = {added: [], replaced: [], kept: [], unchanged: 0}
  for (const file of walk(root)) {
    const r = path.relative(root, file).split(path.sep).join('/')
    const dest = path.join(target, r)
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(path.dirname(dest), {recursive: true})
      fs.copyFileSync(file, dest)
      res.added.push(r)
    } else if (keep.includes(r)) res.kept.push(r)
    else if (same(file, dest)) res.unchanged += 1
    else {
      const b = path.join(backup, r)
      fs.mkdirSync(path.dirname(b), {recursive: true})
      fs.copyFileSync(dest, b)
      fs.copyFileSync(file, dest)
      res.replaced.push(r)
    }
  }
  const notes = merge.filter((m) => res.replaced.includes(m)).map((r) => `${r}: the new file is in place and the old one is in the backup. Carry over by hand what the user added to the old one.`)
  console.log(`\nUPDATE: ${res.replaced.length} files replaced, ${res.added.length} added, ${res.unchanged} already the same, ${res.kept.length} kept as they were (${res.kept.join(', ') || 'none'}).`)
  if (res.replaced.length) console.log(`The replaced files' old copies are in ${path.relative(target, backup).split(path.sep).join('/')}/.`)
  console.log('Nothing else in the folder was touched: your shorts in shorts/, your renders in out/ and LESSONS.md are as they were.')
  if (notes.length) console.log(`\nTO MERGE:\n${notes.map((n) => '  - ' + n).join('\n')}`)
  process.chdir(target)
  let left = ''
  try {
    fs.rmSync(root, {recursive: true, force: true, maxRetries: 3})
  } catch {
    left = ' The folder _update/ could not be removed: delete it yourself.'
  }
  console.log(`\nUPDATE FILES DONE.${left} Next, from the project folder: node run.mjs setup   then   node run.mjs check   (see INSTALL.md).`)
}

/* ---------------------------------------------------------------- commands */
const [cmd, ...rest] = process.argv.slice(2)
switch (cmd) {
  case 'check':
    if (rest[0]) process.exitCode = selfcheck(slugArg(rest[0])) ? 1 : 0
    else check()
    break
  case 'setup':
    setup(rest.includes('--steps'))
    break
  case 'speed':
    speed(rest)
    break
  case 'example':
    if (rest.includes('--test')) await quickTest()
    else await make(EXAMPLE)
    break
  case 'new':
    newShort(rest[0])
    break
  case 'standin': {
    const slug = slugArg(rest[0])
    if (!fs.existsSync(dirs(slug).script)) k.die(`There is no shorts/${slug}/voice/READ_THIS.txt. Start the short first: node run.mjs new ${slug}`)
    const had = voiceState(slug).real[0]
    await makeStandin(slug, plainIo)
    storyNow(slug)
    if (had) console.log(`A recording is in shorts/${slug}/voice/ too (${path.basename(had.file)}). The stand-in is used until a new recording arrives or you run: node run.mjs voice ${slug}`)
    break
  }
  case 'voice': {
    const slug = slugArg(rest[0])
    if (!fs.existsSync(dirs(slug).script)) k.die(`There is no shorts/${slug}/voice/READ_THIS.txt. Start the short first: node run.mjs new ${slug}`)
    const file = rest.slice(1).find((a) => !a.startsWith('--'))
    if (file) placeVoice(slug, file, rest.includes('--raw'))
    const v = await realVoice(slug, plainIo)
    fs.writeFileSync(path.join(dirs(slug).voice, 'timed.json'), JSON.stringify({file: path.basename(v.file), bytes: fs.statSync(v.file).size, script: scriptSha(slug)}) + '\n')
    storyNow(slug)
    break
  }
  case 'make': {
    const slug = slugArg(rest[0])
    const i = rest.indexOf('--voice')
    await make(slug, {voice: i > 0 ? rest[i + 1] : null, raw: rest.includes('--raw')})
    break
  }
  case 'draft':
    await make(slugArg(rest[0]), {draft: true})
    break
  case 'status':
    k.status(slugArg(rest[0]), rest[1] ?? 12)
    break
  case 'stills':
    stills(slugArg(rest[0]), rest.slice(1))
    break
  case 'review':
    review(slugArg(rest[0]), rest.slice(1))
    break
  case 'selfcheck':
    process.exitCode = selfcheck(slugArg(rest[0])) ? 1 : 0
    break
  case 'serve': {
    const slug = slugArg(rest[0])
    needPackages()
    needShort(slug)
    needStory(slug)
    k.run(process.execPath, ['scripts/render.mjs', 'serve', slug])
    break
  }
  case 'sound': {
    const slug = slugArg(rest[0])
    needPackages()
    needShort(slug)
    needStory(slug)
    k.must(k.run(process.execPath, ['scripts/render.mjs', 'info', slug]), 'asking the page for the sound list')
    k.must(k.node('scripts/sound.mjs', [slug]), 'the sound')
    break
  }
  case 'frames':
    frames(slugArg(rest[0]), rest[1])
    break
  case 'sheet':
    if (rest.length < 4) k.die('usage: node run.mjs sheet <out.jpg> <columns> <cell width> <pictures...>')
    k.must(k.py(['scripts/sheet.py', ...rest]), 'making the sheet')
    break
  case 'py':
    if (!rest[0]) k.die('usage: node run.mjs py <script.py> [args]')
    k.must(k.py(rest, {env: {AIQUEST_FFMPEG: ffmpeg()}}), `python ${rest.join(' ')}`)
    break
  case 'update':
    update()
    break
  default:
    k.help(import.meta.url)
}
