import * as T from 'three'
import {group, box, rod, rounded, solid, outline, lights, aim, projected, label, pop, arrow, canvasTex} from './ink.js'
import {keys, linear, ease, ramp} from './timing.js'
import {person} from './person.js'
import {planks} from './paint.js'

// Why only the right key opens a lock. A thief slips a card past a spring latch; the fix is a cylinder that turns, a pin that
// blocks it, a pin cut in two so the right key lifts the cut to the shear line, springs, five pins, and a wrong key.
// Every time below comes from a spoken word (story.cue), so a new recording re-times the whole short.

// ---- the lock's numbers (a side cut through the cylinder): the shear line is where the plug meets the housing ----
const SH = 1.2, YR = -0.05, CEIL = 3.7                  // shear line, height of a pin at rest (the key's tip), top of the pin chambers
const XS = [-3.2, -1.6, 0, 1.6, 3.2]                    // the five pin stacks
const CUTS = [0.55, 0.05, 0.8, 0.3, 0.65]               // the right key's cut heights
const WRONG = [0.55, 0.05, 0.8, 0.02, 0.65]             // one cut too deep: the driver pin of stack 4 stays across the line
const KP = CUTS.map(c => SH - c)                        // key pin lengths: the right key lifts each one exactly to the line
const DP = [1.4, 1.0, 1.5, 1.2, 1.3]                    // driver pin lengths
const KEY_IN = -5.2                                     // x of a fully inserted key's back end, relative to the stage

// a key: a blade whose top edge has the cuts, and a bow. top = the profile as [x, y] points, for the pins to ride on
function makeKey(parent, cuts, color) {
  const g = group(parent, [0, 0, 0])
  const U = XS.map(x => x - KEY_IN)
  const top = [[0, 0.95], [U[0] - 0.7, 0.95]]
  U.forEach((u, i) => top.push([u - 0.25, cuts[i]], [u + 0.25, cuts[i]]))
  top.push([9.7, YR])
  const sh = new T.Shape()
  sh.moveTo(0, -0.5)
  top.forEach(p => sh.lineTo(p[0], p[1]))
  sh.lineTo(9.7, -0.5)
  sh.lineTo(0, -0.5)
  const geo = new T.ExtrudeGeometry(sh, {depth: 0.5, bevelEnabled: false})
  geo.translate(0, 0, -0.25)
  solid(g, geo, color, [0, 0, 0])
  rounded(g, [3.1, 2.7, 0.5], 0.3, color, [-1.6, 0.25, 0])
  solid(g, new T.CylinderGeometry(0.34, 0.34, 0.56, 20), 0x2c2335, [-2.1, 0.25, 0], false).rotation.x = Math.PI / 2
  return {g, top}
}
function topAt(top, u) {                                 // the key's top edge at x = u along the blade, or -Infinity where there is no blade
  if (u < 0 || u > 9.7) return -Infinity
  for (let i = 1; i < top.length; i++) {
    if (u <= top[i][0]) {
      const [x0, y0] = top[i - 1], [x1, y1] = top[i]
      return x1 === x0 ? y1 : y0 + (y1 - y0) * (u - x0) / (x1 - x0)
    }
  }
  return -Infinity
}
const coil = canvasTex(64, 128, (c, w, h) => {           // a spring: light and dark bands that squash together when it is compressed
  c.fillStyle = '#c9ced8'
  c.fillRect(0, 0, w, h)
  c.fillStyle = '#5b6578'
  for (let i = 0; i < 6; i++) c.fillRect(0, i * (h / 6) + 4, w, h / 12)
})

export function build(world, story) {
  const {cue} = story
  const end = story.seconds
  const sun = lights(world, 12)

  // ---- cues ----
  const tSpring = cue('spring'), tLatch = cue('latch'), tCard = cue('card'), tSlides = cue('slides')
  const tCyl = cue('cylinder'), tSpins = cue('spins'), tBolt = cue('bolt'), tDriver = cue('screwdriver')
  const tDrop = cue('drop'), tPin = cue('pin'), tBlock = cue('block')
  const tKey = cue('key'), tCut = cue('cut'), tShear = cue('shear')
  const tLift = cue('lift'), tTurns = cue('turns'), tSpring2 = cue('spring', 2), tPushes = cue('pushes'), tLeaves = cue('leaves')
  const tFive = cue('five'), tDiff = cue('different'), tCuts = cue('cuts'), tEvery = cue('every')
  const tOther = cue('other'), tStick = cue('sticking'), tStays = cue('stays')
  const tEnd1 = cue("that's", 2), tLock = cue('lock')

  // ---- paper-coloured backdrop for the diagrams ----
  const paper = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#5b5478'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#6b6488'
    for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) c.fillRect(x + 14, y + 14, 3, 3)
  }, [6, 6])
  const backdrop = (x) => box(world, [40, 40, 0.3], new T.MeshLambertMaterial({map: paper}), [x, 0, -1.6], false)

  // =============== STAGE A: the door (wide shots) ===============
  const wood = new T.MeshLambertMaterial({map: planks([3, 2], '#c68a56', 8, '#6e4528')})
  box(world, [60, 0.3, 30], wood, [0, -0.15, 2], false)                                  // floor
  const wallC = 0xefe1c6
  box(world, [17.8, 20, 0.6], wallC, [-11.1, 8, -0.3], false)                             // wall left of the opening
  box(world, [17.8, 20, 0.6], wallC, [11.1, 8, -0.3], false)                              // wall right of the opening
  box(world, [4.5, 10, 0.6], wallC, [0, 14, -0.3], false)                                 // wall above the door
  box(world, [60, 20, 0.3], 0x4a3a40, [0, 8, -7], false)                                  // the room behind: dark
  box(world, [8, 5, 0.2], 0xf2b24c, [0, 3.2, -6.8], false)                                // a lit window far inside
  for (const [w, h, x, y] of [[0.35, 8.4, -2.3, 4.15], [0.35, 8.4, 2.3, 4.15], [5, 0.35, 0, 8.5]]) box(world, [w, h, 0.9], 0xfbf7ee, [x, y, 0.1], 0x7d725f)   // frame
  box(world, [3.4, 0.1, 1.6], 0x5a6a52, [0, 0.05, 2.6], false)                            // doormat
  const door = group(world, [2, 0, 0])                                                     // the hinge is on the right: a door swings about it
  box(door, [4, 8.2, 0.5], 0xa5683c, [-2, 4.1, 0], 0x4a2c18)
  for (const y of [2.5, 5.9]) box(door, [2.6, 2.6, 0.12], 0xb87848, [-2, y, 0.3], 0x4a2c18)
  solid(door, new T.SphereGeometry(0.32, 20, 14), 0xd9b25a, [-3.3, 3.9, 0.7], 0x4a3a18)
  box(door, [0.5, 1.5, 0.12], 0xc99d44, [-3.3, 3.9, 0.35], 0x4a3a18)
  solid(door, new T.CylinderGeometry(0.3, 0.3, 0.12, 20), 0xc99d44, [-3.3, 5.1, 0.35], 0x4a3a18).rotation.x = Math.PI / 2
  box(door, [0.12, 0.34, 0.14], 0x1d1620, [-3.3, 5.1, 0.43], false)                       // the keyhole

  const mk = (opts, x) => {
    const pg = group(world, [x, 0, 1.2])
    pg.scale.setScalar(4.0)
    return {pg, p: person(pg, opts)}
  }
  const thief = mk({shirt: '#2f3542', pants: '#1f2430', hair: '#1c1a1a', skin: '#d9a477', look: 'open'}, -4.2)
  const owner = mk({shirt: '#e0a030', pants: '#3a5a8c', hair: '#5b3a29', skin: '#f1c8a0', look: 'open'}, -3.6)
  const shLt = [-4.2 + 0.2, 5.6, 0.53], shLo = [-3.6 + 0.2, 5.6, 0.53]                    // the far shoulders in the room (scale 4: pelvis 3.8 + 1.8)
  const cardW = box(world, [0.08, 0.7, 1.2], 0xf4f1ea, [-2.3, 4, 2.2], 0x3a3a3a)
  box(cardW, [0.1, 0.12, 1.0], 0x3a4f9c, [0, 0.12, 0], false)
  const keyS = group(door, [-3.3, 5.1, 0.8])                                               // the owner's key, a child of the door
  solid(keyS, new T.BoxGeometry(0.16, 0.16, 1.0), 0xe0b24a, [0, 0, -0.5])
  solid(keyS, new T.BoxGeometry(0.16, 0.3, 0.12), 0xe0b24a, [0, -0.15, -0.8])
  solid(keyS, new T.CylinderGeometry(0.4, 0.4, 0.12, 22), 0xe0b24a, [0, 0, 0.05]).rotation.x = Math.PI / 2

  // =============== STAGE L: the spring latch, cut open, seen from the side ===============
  const LX = 60
  backdrop(LX)
  box(world, [4.2, 12, 1.2], 0xa5683c, [LX - 3.0, 0, 0], 0x4a2c18)                         // the door's edge
  box(world, [4.2, 12, 1.2], 0xe9e2d3, [LX + 3.3, 0, 0], 0x7d725f)                         // the frame
  box(world, [3.2, 1.7, 0.04], 0x241b27, [LX - 2.6, 0, 0.62], false)                          // the latch's hole in the door
  box(world, [1.4, 1.9, 0.04], 0x241b27, [LX + 1.95, 0, 0.62], false)                         // the strike plate's hole in the frame
  const bolt = group(world, [LX, 0, 1.0])
  {
    const sh = new T.Shape()
    sh.moveTo(-1.6, -0.6); sh.lineTo(-1.6, 0.6); sh.lineTo(1.0, 0.6); sh.lineTo(2.3, -0.6); sh.lineTo(-1.6, -0.6)
    const g = new T.ExtrudeGeometry(sh, {depth: 0.9, bevelEnabled: false})
    g.translate(0, 0, -0.45)
    solid(bolt, g, 0xb9c1ce, [0, 0, 0])
  }
  const latchSpring = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 1, 18), new T.MeshLambertMaterial({map: coil}))
  latchSpring.rotation.z = Math.PI / 2
  latchSpring.castShadow = true
  world.add(latchSpring)
  const latchCard = box(world, [0.22, 3.4, 1.0], 0xf4f1ea, [LX + 0.15, 6, 1.1], 0x3a3a3a)
  const lSpringA = group(world, [LX - 3.1, 0, 1.4]), lBoltA = group(world, [LX + 0.4, 0.9, 1.5]), lCardA = group(world, [LX + 0.15, 4.2, 1.5])

  // =============== STAGE B: the cylinder seen from the front ===============
  const BX = 120
  backdrop(BX)
  solid(world, new T.CylinderGeometry(3, 3, 1.4, 44), 0x8a93a6, [BX, 0, 0], 0x2b2f3a).rotation.x = Math.PI / 2
  const plugG = group(world, [BX, 0, 0.75])
  solid(plugG, new T.CylinderGeometry(2.2, 2.2, 0.3, 40), 0xd9b25e, [0, 0, 0], 0x4a3a18).rotation.x = Math.PI / 2
  box(plugG, [0.55, 1.6, 0.08], 0x1d1620, [0, 0, 0.17], false)                              // the keyway
  for (const [x, y] of [[-0.4, 0.5], [0.4, -0.2], [-0.4, -0.7]]) box(plugG, [0.3, 0.2, 0.08], 0x1d1620, [x, y, 0.17], false)
  const boltB = box(world, [2.4, 0.9, 0.6], 0xb9c1ce, [BX + 5.6, 0, 0.3], 0x2b2f3a)
  rod(world, [BX + 3.0, 0, 0.3], [BX + 4.4, 0, 0.3], 0.14, 0x8a93a6)
  const sd = group(plugG, [0, 0, 0])                                                         // a screwdriver, tilted so it does not read as a red blob head-on
  sd.rotation.x = -0.7
  box(sd, [0.5, 1.4, 0.14], 0xcfd4dc, [0, 0, 0.3], 0x2b2f3a)
  rod(sd, [0, 0, 0.3], [0, 0, 3.0], 0.12, 0xcfd4dc)
  rounded(sd, [1.0, 1.0, 1.7], 0.3, 0xd9503f, [0, 0, 3.6])
  const bA = group(world, [BX + 5.6, 1.0, 0.8]), cA = group(world, [BX, 3.2, 0.8])

  // =============== STAGE C: a side cut through the cylinder ===============
  const CX = 180
  backdrop(CX)
  box(world, [11.8, 3.4, 0.5], 0x6b778c, [CX, 2.9, -0.55], 0x262a35)                        // housing above the plug (y 1.2 to 4.6)
  box(world, [11.8, 1.2, 0.5], 0x6b778c, [CX, -1.8, -0.55], 0x262a35)                       // housing below
  const plug = group(world, [CX, 0, 0])
  box(plug, [11, 2.4, 0.5], 0xb8864c, [0, 0, -0.55], 0x4a3018)                                // the plug (y -1.2 to 1.2)
  box(plug, [11, 1.45, 0.06], 0x241b27, [0, 0.175, -0.28], false)                              // the keyway
  for (const x of XS) box(world, [0.95, CEIL + 0.65, 0.05], 0x241b27, [CX + x, (CEIL - 0.55) / 2, -0.28], false)   // the pin chambers
  const boltC = box(world, [2.2, 0.9, 0.9], 0xb9c1ce, [CX + 7.5, 0, 0], 0x2b2f3a)
  rod(world, [CX + 5.5, 0, 0], [CX + 6.4, 0, 0], 0.14, 0x8a93a6)
  const shearL = group(world, [CX - 5.9, SH, -0.3]), shearR = group(world, [CX + 5.9, SH, -0.3])
  const housA = group(world, [CX - 4.5, 2.9, 0.6]), plugA = group(world, [CX - 4.5, -0.8, 0.6])

  const keyGold = makeKey(world, CUTS, 0xf5cf5a)
  const keyGrey = makeKey(world, WRONG, 0xc9ced8)
  const kpM = new T.MeshLambertMaterial({color: 0xe0902f}), drM = new T.MeshLambertMaterial({color: 0x6f8cc0}), lpM = new T.MeshLambertMaterial({color: 0x9aa89b})
  const appear = (i) => i === 2 ? tDrop : tFive + 0.2 * (i < 2 ? i : i - 1)              // when each pin stack arrives
  const stacks = XS.map((x) => {
    const g = group(world, [CX + x, 0, 0])
    const kp = solid(g, new T.CylinderGeometry(0.34, 0.34, 1, 20), kpM, [0, 0, 0])
    const dr = solid(g, new T.CylinderGeometry(0.34, 0.34, 1, 20), drM, [0, 0, 0])
    const lp = solid(g, new T.CylinderGeometry(0.34, 0.34, 1, 20), lpM, [0, 0, 0])
    const sp = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 1, 18), new T.MeshLambertMaterial({map: coil}))
    sp.castShadow = true
    g.add(sp)
    return {g, kp, dr, lp, sp}
  })
  const wrongA = group(world, [CX + XS[3], SH, 0.9])
  const keyOutX = -17

  // ---- the schedule of the keys (x of a key's back end) and of the plug's turn ----
  const goldX = [[0, keyOutX], [tKey - 0.2, keyOutX], [tKey + 1.3, KEY_IN], [tShear - 0.4, KEY_IN], [tShear + 0.4, keyOutX], [tLift - 0.05, keyOutX], [tLift + 1.7, KEY_IN],
    [tLeaves - 0.4, KEY_IN], [tLeaves + 0.6, keyOutX], [tCuts - 1.4, keyOutX], [tCuts + 0.2, KEY_IN], [tOther - 0.5, KEY_IN], [tOther + 0.1, keyOutX]]
  const greyX = [[0, keyOutX], [tOther + 0.15, keyOutX], [tOther + 1.5, KEY_IN], [tEnd1 - 0.15, KEY_IN], [tEnd1 + 0.5, keyOutX]]
  const turnK = [[0, 0], [tTurns - 0.1, 0], [tTurns + 0.45, 1], [tPushes + 0.6, 1], [tPushes + 1.1, 0], [tEvery + 0.9, 0], [tEvery + 1.5, 1], [tEvery + 2.2, 1], [tEvery + 2.7, 0]]
  const shake = (t, t0) => t > t0 ? Math.sin((t - t0) * 70) * Math.exp(-(t - t0) * 7) * 0.07 : 0

  // ---- sounds ----
  const sounds = [[tCard + 0.35, 'click', 0.2], [tSlides + 0.95, 'whoosh', 0.14], [tCyl, 'pop', 0.14], [tSpins + 0.1, 'click', 0.18], [tBolt + 0.2, 'click', 0.18],
    [tDriver + 0.4, 'tick', 0.18], [tDrop + 0.5, 'thud', 0.28], [tBlock + 0.1, 'thud', 0.22], [tKey + 0.1, 'zip', 0.16], [tKey + 1.4, 'click', 0.2], [tCut, 'crack', 0.26],
    [tShear, 'ding', 0.14], [tLift + 0.1, 'zip', 0.14], [tLift + 1.75, 'click', 0.2], [tTurns + 0.3, 'thud', 0.2], [tSpring2, 'pop', 0.16], [tPushes, 'boing', 0.18],
    [tFive, 'pop', 0.14], [tFive + 0.2, 'pop', 0.14], [tFive + 0.4, 'pop', 0.14], [tCuts - 1.4, 'zip', 0.14], [tEvery, 'click', 0.2], [tEvery + 1.0, 'thud', 0.18],
    [tOther + 0.1, 'zip', 0.12], [tStick, 'buzz', 0.12], [tStays + 0.1, 'thud', 0.24], [tLock + 0.15, 'click', 0.2], [tLock + 0.55, 'chime', 0.18]]

  // ---- the shots: [t, px, py, pz, lx, ly, lz] rows; a shot's first row is the time it starts, a cut is two rows a hair apart ----
  const shots = [
    {to: tSpring - 0.1, id: 'A', focus: [0, 3, 0], span: 14, rows: [[0, 0.6, 5.2, 27, -0.6, 4.0, 0], [tSpring - 0.1, 0.0, 5.0, 24.5, -1.2, 4.0, 0]]},
    {to: tSlides + 0.95, id: 'L', focus: [LX, 0, 0], span: 10, rows: [[tSpring - 0.1, LX - 0.4, 0.6, 25, LX - 0.6, 0.6, 0], [tSlides + 0.95, LX - 0.5, 0.4, 22, LX - 0.6, 0.4, 0]]},
    {to: tCyl - 0.1, id: 'A', focus: [0, 3, 0], span: 14, rows: [[tSlides + 0.95, -0.5, 4.6, 21, -1.4, 4.0, 0], [tCyl - 0.1, -0.8, 4.6, 19, -1.6, 4.0, 0]]},
    {to: tDrop - 0.4, id: 'B', focus: [BX, 0, 0], span: 10, rows: [[tCyl - 0.1, BX + 1.0, 0.2, 21, BX + 1.0, 0.2, 0], [tBolt, BX + 2.0, 0.2, 19, BX + 1.8, 0.1, 0], [tDriver - 0.2, BX + 1.0, 0.2, 18, BX + 0.9, 0.2, 0], [tDrop - 0.4, BX + 0.5, 0.2, 17, BX + 0.5, 0.2, 0]]},
    {to: tEnd1 - 0.1, id: 'C', focus: [CX, 1, 0], span: 12, rows: [
      [tDrop - 0.4, CX, 1.7, 15, CX, 1.5, 0], [tBlock + 0.4, CX, 1.7, 15, CX, 1.5, 0],
      [tKey - 0.3, CX - 1.2, 1.2, 21, CX - 1.0, 1.0, 0], [tCut - 0.34, CX - 0.4, 1.4, 21, CX - 0.4, 1.2, 0],
      [tCut - 0.3, CX + 0.2, 1.8, 10.5, CX, 1.7, 0], [tShear - 0.1, CX + 0.2, 1.8, 10.5, CX, 1.7, 0],
      [tShear, CX - 0.3, 1.3, 19, CX - 0.2, 1.3, 0], [tTurns - 0.6, CX - 0.3, 1.3, 19, CX - 0.2, 1.3, 0],
      [tTurns - 0.55, CX + 4.4, 1.0, 17, CX + 4.4, 0.8, 0], [tTurns + 0.9, CX + 4.4, 1.0, 17, CX + 4.4, 0.8, 0],
      [tTurns + 0.95, CX, 1.5, 15, CX, 1.7, 0], [tSpring2 + 1.6, CX, 1.5, 15, CX, 1.7, 0],
      [tFive - 1.2, CX, 1.3, 21, CX, 1.1, 0], [tCuts - 0.1, CX, 1.3, 21, CX, 1.1, 0],
      [tCuts, CX - 0.5, 1.3, 15, CX - 0.5, 1.2, 0], [tEvery + 0.8, CX - 0.5, 1.3, 15, CX - 0.5, 1.2, 0],
      [tEvery + 0.85, CX + 4.4, 1.0, 17, CX + 4.4, 0.8, 0], [tEvery + 2.5, CX + 4.4, 1.0, 17, CX + 4.4, 0.8, 0],
      [tEvery + 2.55, CX, 1.3, 21, CX, 1.1, 0], [tOther + 1.3, CX, 1.3, 21, CX, 1.1, 0],
      [tOther + 1.35, CX + 1.6, 1.7, 11, CX + 1.6, 1.6, 0], [tEnd1 - 0.1, CX + 1.6, 1.7, 11, CX + 1.6, 1.6, 0]]},
    {to: end + 1, id: 'A', focus: [0, 3, 0], span: 14, rows: [[tEnd1 - 0.1, 0.4, 5.0, 25, -1.0, 4.0, 0], [end, -0.2, 4.8, 22, -1.3, 4.0, 0]]},
  ]
  const shotAt = (t) => shots.find(s => t < s.to) || shots[shots.length - 1]

  // a hand: place the wrist so that the fingertips land on the point (a hand is about 0.5 long in this room)
  const reach = (tip, len, sh) => {
    const d = tip.map((v, i) => v - sh[i]), L = Math.hypot(...d) || 1
    return tip.map((v, i) => v - d[i] / L * len)
  }
  const v3 = new T.Vector3()

  return {
    sounds,
    music: 'pad',
    pose(t, camera) {
      const sc = shotAt(t)
      // ---------- the door and the two people ----------
      door.rotation.y = -(ease(t, tSlides + 0.95, tSlides + 1.6) * 0.55 - ease(t, tCyl + 0.3, tCyl + 0.8) * 0.55 + ease(t, tLock + 0.55, tLock + 1.7) * 0.95)
      const cz = linear(t, [[0, 2.4], [tCard - 0.5, 2.4], [tCard + 0.3, 1.2], [tSlides + 0.6, -0.3]])[0]
      cardW.position.set(-2.3, 4.0, cz)
      cardW.visible = t < tSlides + 1.6
      thief.pg.visible = t < tCyl
      const pushing = t > tSlides + 0.7
      thief.p.set({pelvis: [0, 0.95, 0], yaw: -0.3, lean: 0.06, head: [0.15 * Math.sin(t * 2.1), 0, 0],
        hands: {L: reach(pushing ? [-2.1, 4.0, 0.6] : [-2.3, 4.0, cz + 0.5], 0.5, shLt), R: null},
        grip: {R: 0.3}, pinch: {L: pushing ? 0 : 1}, palm: {L: pushing ? [0, 0, -1] : [1, 0, 0]}, feet: {L: null, R: null}})
      owner.pg.visible = t > tEnd1 - 0.2
      keyS.rotation.z = -1.55 * ramp(t, tLock, tLock + 0.5)
      keyS.getWorldPosition(v3)
      owner.p.set({pelvis: [0, 0.95, 0], yaw: -0.3, lean: 0.08, head: [0, 0.1, 0],
        hands: {L: reach([v3.x, v3.y, v3.z + 0.25], 0.5, shLo), R: null}, grip: {R: 0.3}, pinch: {L: 1}, palm: {L: [1, 0, 0]}, feet: {L: null, R: null}})

      // ---------- the latch ----------
      const cy = linear(t, [[0, 6.2], [tCard - 0.5, 6.2], [tCard + 0.7, 0.35]])[0]            // the card's tip
      latchCard.position.y = cy + 1.7
      latchCard.visible = t >= tCard - 0.6 && t < tSlides + 1.4
      const lb = -1.15 * ramp(cy, 0.6, 0.35)
      bolt.position.x = LX + lb
      const sLen = (LX - 1.6 + lb) - (LX - 4.0)
      latchSpring.position.set(LX - 4.0 + sLen / 2, 0, 1.0)
      latchSpring.scale.set(1, sLen, 1)

      // ---------- the cylinder face ----------
      const spin = ease(t, tSpins, tSpins + 0.9) - ease(t, tSpins + 1.5, tSpins + 2.2) + ease(t, tDriver + 0.5, tDriver + 1.3) - ease(t, tDriver + 1.8, tDriver + 2.3)
      plugG.rotation.z = -1.5 * spin
      boltB.position.x = BX + 5.6 - 1.2 * spin
      sd.position.z = 5 * (1 - ease(t, tDriver - 0.1, tDriver + 0.5))
      sd.visible = t >= tDriver - 0.2

      // ---------- the side cut ----------
      plug.position.x = CX + shake(t, tBlock + 0.15) + shake(t, tKey + 1.5) + shake(t, tStays)
      boltC.position.x = CX + 7.5 - 1.0 * linear(t, turnK)[0]
      const gx = linear(t, goldX)[0], rx = linear(t, greyX)[0]
      keyGold.g.position.set(CX + gx, 0, 0)
      keyGrey.g.position.set(CX + rx, 0, 0)
      keyGold.g.visible = t >= tKey - 0.4 && t < tOther + 0.3
      keyGrey.g.visible = t >= tOther
      stacks.forEach((s, i) => {
        const ta = appear(i)
        s.g.visible = t >= ta - 0.1
        if (!s.g.visible) return
        s.g.scale.setScalar(i === 2 ? 1 : Math.max(0.001, pop(t, ta)))
        // a pin at x meets the blade at u = x - (the key's back end); the pin rides on the highest blade under it
        const kTop = Math.max(keyGold.g.visible ? topAt(keyGold.top, XS[i] - gx) : -Infinity, keyGrey.g.visible ? topAt(keyGrey.top, XS[i] - rx) : -Infinity)
        let bot = Math.max(YR, kTop)
        if (i === 2 && t < tDrop + 0.5) bot = YR + 6 * (1 - ease(t, tDrop, tDrop + 0.5))      // the pin drops into its chamber
        const K = KP[i], D = DP[i]
        const split = i !== 2 || t >= tCut
        const gap = i === 2 ? 0.35 * (1 - ease(t, tCut, tCut + 0.6)) : 0
        s.lp.visible = !split
        s.kp.visible = split
        s.dr.visible = split
        if (!split) {
          s.lp.scale.set(1, K + D, 1)
          s.lp.position.y = bot + (K + D) / 2
        } else {
          s.kp.scale.set(1, K, 1)
          s.kp.position.y = bot + K / 2
          s.dr.scale.set(1, D, 1)
          s.dr.position.y = bot + K + gap + D / 2
        }
        const top = bot + K + gap + D
        const tSp = Math.max(tSpring2, ta)
        s.sp.visible = t >= tSp
        const sLen2 = Math.max(0.3, CEIL - top), sp = Math.max(0.001, pop(t, tSp))
        s.sp.scale.set(sp, sLen2, sp)
        s.sp.position.y = top + sLen2 / 2
      })

      // ---------- the camera ----------
      const row = keys(t, sc.rows)
      camera.fov = 36
      camera.position.set(row[0], row[1], row[2])
      camera.lookAt(row[3], row[4], row[5])
      aim(sun, sc.focus, sc.span)
    },
    overlay(c, t, camera) {
      const sc = shotAt(t)
      const P = (obj) => projected(obj, camera, [0, 0, 0])
      if (sc.id === 'L') {
        if (t >= tSpring && t < tSpring + 1.5) { const [x] = P(lSpringA); label(c, 'SPRING', Math.max(300, x), 300, 104, '#ffc335', pop(t, tSpring)) }
        if (t >= tLatch && t < tLatch + 1.2) { const [x, y] = P(lBoltA); label(c, 'LATCH', x, y - 330, 104, '#ffc335', pop(t, tLatch)) }
        if (t >= tCard && t < tSlides + 0.8) { const [x, y] = P(lCardA); label(c, 'CARD', x + 150, y - 310, 104, '#ffc335', pop(t, tCard)) }
      }
      if (sc.id === 'B') {
        if (t >= tCyl && t < tCyl + 1.6) { const [x, y] = P(cA); label(c, 'CYLINDER', x, y - 160, 100, '#ffc335', pop(t, tCyl)) }
        if (t >= tBolt && t < tBolt + 1.6) { const [x, y] = P(bA); label(c, 'BOLT', Math.min(x - 120, 700), y - 330, 104, '#ffc335', pop(t, tBolt)) }
        if (t >= tDriver && t < tDriver + 1.7) label(c, 'ANY BAR', 540, 380, 110, '#ff6b5e', pop(t, tDriver))
      }
      if (sc.id === 'C') {
        if (t >= tShear - 0.1) {                                                           // the shear line, dashed, from here on
          const a = P(shearL), b = P(shearR)
          c.save()
          c.globalAlpha = ramp(t, tShear - 0.1, tShear + 0.25)
          c.setLineDash([26, 18])
          c.lineCap = 'round'
          c.lineWidth = 16; c.strokeStyle = '#1f171c'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke()
          c.lineWidth = 9; c.strokeStyle = '#ffc335'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke()
          c.restore()
        }
        const L = (a, b, text, color, size = 120) => { if (t >= a && t < b) label(c, text, 540, 330, size, color, pop(t, a)) }
        if (t >= tShear + 0.15 && t < tShear + 2.6) for (const [obj, text] of [[housA, 'HOUSING'], [plugA, 'PLUG']]) {
          const [x, y] = P(obj)
          if (x > 150 && x < 930 && y > 200 && y < 1700) label(c, text, x, y, 64, '#ffffff', pop(t, tShear + 0.15))
        }
        L(tPin, tPin + 1.2, 'PIN', '#ffc335')
        L(tBlock, tBlock + 1.2, 'BLOCKED', '#ff6b5e', 110)
        L(tKey, tKey + 1.1, 'KEY', '#ffc335')
        L(tCut, tCut + 1.3, 'CUT', '#ffc335', 130)
        L(tShear, tShear + 1.6, 'SHEAR LINE', '#ffc335', 100)
        L(tTurns - 0.2, tTurns + 1.4, 'TURNS', '#57e08a', 130)
        L(tSpring2, tSpring2 + 1.3, 'SPRING', '#ffc335')
        L(tFive, tFive + 1.5, '5 PINS', '#ffc335', 130)
        L(tDiff, tDiff + 1.2, 'DIFFERENT', '#ffc335', 100)
        L(tEvery, tEvery + 1.8, 'ALL AT ONCE', '#57e08a', 100)
        if (t >= tPushes && t < tPushes + 1.2) speedIcon(c, 1, 540, 260, ramp(t, tPushes, tPushes + 0.15))
        if (t >= tLeaves && t < tLeaves + 1.0) speedIcon(c, -1, 540, 260, ramp(t, tLeaves, tLeaves + 0.15))
        if (t >= tStick - 0.1 && t < tStays + 1.2) {
          const [x, y] = P(wrongA)
          label(c, 'STUCK', 540, 330, 130, '#ff6b5e', pop(t, tStick - 0.1))
          arrow(c, [x + 220, y - 110], [x + 40, y - 8], '#ff6b5e', 22)
        }
      }
    },
  }
}

// time icons: two triangles pointing right (fast forward) or left (rewind), white with a dark rim
function speedIcon(c, dir, x, y, a) {
  c.save()
  c.globalAlpha = Math.min(1, Math.max(0, a))
  c.lineJoin = 'round'
  c.lineWidth = 11
  c.strokeStyle = '#1b1c25'
  c.fillStyle = '#ffffff'
  for (const o of [-1, 1]) {
    const cx = x + o * dir * 30
    c.beginPath()
    c.moveTo(cx + dir * 34, y); c.lineTo(cx - dir * 22, y - 40); c.lineTo(cx - dir * 22, y + 40)
    c.closePath(); c.stroke(); c.fill()
  }
  c.restore()
}
