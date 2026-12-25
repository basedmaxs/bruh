// A person in the drawn style: real proportions (about 1.75 m), T-shirt, trousers, shoes with white soles, hair, ears,
// a nose and a face drawn on the head. Faces +x. The ink pass draws the lines, so no outlines are added here.
//
//   import {person} from './person.js'
//   const man = person(world, {shirt: '#3b78c4', pants: '#5a606b', hair: '#6b4a33', skin: '#f1c8a0'})
//   // in pose(): everything from t
//   man.set({pelvis: [0, .56, 0], yaw: 0, lean: .1, sit: true, hands: {L: wheelL, R: wheelR}, head: [0, .1, 0]})
//   man.point([.12, .45, -.12])   // a point on the chest (torso space) in world space: for straps, labels
//
// set() fields: pelvis [x,y,z] (standing pelvis height is 0.95); yaw (radians, 0 = facing +x); lean (forward is
// positive), side (lean to the person's right is positive), twist; sit (true: thighs forward, shins down); head
// [turn, nod, tilt]; hands {L, R}: world points (Vector3 or [x,y,z]) for the wrists, or null to hang; feet {L, R}:
// world points for the ankles; look: 'open' | 'closed' | 'wide'; grip {L, R}: 0 open hand to 1 fist (default .25, relaxed);
// pinch {L, R}: 1 = thumb and index finger meet (a button, a thread); palm {L, R}: a world direction the palm faces
// (default: toward the body), for example [0, 0, -1] to grip a wall, [0, 1, 0] for an open palm up.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const toV = (p) => (p ? (p.isVector3 ? p.clone() : V(...p)) : null)
const mat = (color, map) => new T.MeshLambertMaterial({color: map ? '#ffffff' : color, map: map || null})

function faceTex(skin, look) {
  const cn = document.createElement('canvas')
  cn.width = 1024
  cn.height = 512
  const c = cn.getContext('2d')
  c.fillStyle = skin
  c.fillRect(0, 0, 1024, 512)
  const ink = '#1d2030', u = 512, deg = 1024 / 360
  // one hard-edged shade block down one side and under the brow, like the cel-shaded faces: no gradient
  c.fillStyle = 'rgba(150,80,50,0.22)'
  c.beginPath()
  c.moveTo(u + 6 * deg, 70)
  c.bezierCurveTo(u + 44 * deg, 130, u + 52 * deg, 300, u + 20 * deg, 500)
  c.lineTo(u + 110 * deg, 500)
  c.lineTo(u + 110 * deg, 70)
  c.closePath()
  c.fill()
  c.lineCap = 'round'
  for (const s of [-1, 1]) {
    const x = u + s * 23 * deg, y = 252
    if (look === 'closed') {
      c.strokeStyle = ink
      c.lineWidth = 6
      c.beginPath()
      c.arc(x, y - 4, 12, 0.15 * Math.PI, 0.85 * Math.PI)
      c.stroke()
    } else {
      const r = look === 'wide' ? 13 : 10          // a small dark eye with one highlight, no white of the eye
      c.fillStyle = ink
      c.beginPath()
      c.ellipse(x, y, r * 0.9, r * 1.35, 0, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#ffffff'
      c.beginPath()
      c.arc(x - r * 0.3, y - r * 0.5, r * 0.28, 0, Math.PI * 2)
      c.fill()
    }
    c.strokeStyle = ink
    c.lineWidth = 7      // brow
    c.beginPath()
    c.moveTo(x - 24, y - 36 + s * 2)
    c.quadraticCurveTo(x, y - 48, x + 24, y - 40 - s * 2)
    c.stroke()
  }
  c.strokeStyle = ink
  c.lineWidth = 5          // mouth: a thin line with a slight smile
  c.beginPath()
  c.moveTo(u - 24, 340)
  c.quadraticCurveTo(u, 352, u + 24, 339)
  c.stroke()
  c.globalAlpha = 0.14     // a soft cheek shade under the eyes
  c.fillStyle = '#c0705a'
  for (const s of [-1, 1]) {
    c.beginPath()
    c.ellipse(u + s * 34 * deg, 304, 24, 14, 0, 0, Math.PI * 2)
    c.fill()
  }
  const t = new T.CanvasTexture(cn)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
function clothTex(color, folds = true) {
  const cn = document.createElement('canvas')
  cn.width = cn.height = 256
  const c = cn.getContext('2d')
  c.fillStyle = color
  c.fillRect(0, 0, 256, 256)
  let s = 7
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 900; i++) {
    c.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'
    c.fillRect(r() * 256, r() * 256, 2 + r() * 5, 1)
  }
  if (folds) {
    c.strokeStyle = 'rgba(20,22,40,0.32)'
    c.lineWidth = 3.5
    for (let i = 0; i < 7; i++) {
      const x = r() * 256, y = r() * 256
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x + 20, y + 10 + r() * 20, x + 10 + r() * 30, y + 40)
      c.stroke()
    }
  }
  const t = new T.CanvasTexture(cn)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}

export function person(parent, o = {}) {
  const col = Object.assign({shirt: '#3b78c4', pants: '#5a606b', hair: '#6b4a33', skin: '#f1c8a0', shoes: '#2d3140', sole: '#f3f1ea', look: 'open'}, o)
  const root = new T.Group()
  parent.add(root)
  const skinM = mat(col.skin), shirtM = mat(col.shirt, clothTex(col.shirt)), pantsM = mat(col.pants, clothTex(col.pants)), shoeM = mat(col.shoes), soleM = mat(col.sole), hairM = mat(col.hair)
  const add = (g, m, to = root) => {
    const x = new T.Mesh(g, m)
    x.castShadow = x.receiveShadow = true
    to.add(x)
    return x
  }

  // torso: a lathe profile (hips to neck), flattened front to back; the shirt sits over the trousers' waist
  const torso = new T.Group()
  torso.rotation.order = 'YXZ'
  root.add(torso)
  const lathe = (pts) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 28)
  const pantsTop = add(lathe([[0.001, -0.1], [0.07, -0.095], [0.13, -0.06], [0.155, 0.01], [0.15, 0.15], [0.001, 0.16]]), pantsM, torso)
  const shirt = add(lathe([[0.001, 0.11], [0.162, 0.11], [0.158, 0.14], [0.15, 0.22], [0.165, 0.32], [0.182, 0.41], [0.176, 0.46], [0.13, 0.5], [0.075, 0.525], [0.001, 0.53]]), shirtM, torso)
  for (const m of [pantsTop, shirt]) m.scale.set(0.66, 1, 1)
  const collar = add(new T.TorusGeometry(0.06, 0.017, 10, 28), shirtM, torso)
  collar.position.set(0.004, 0.52, 0)
  collar.rotation.x = Math.PI / 2
  collar.scale.set(0.8, 1, 1)
  for (const s of [-1, 1]) {
    const d = add(new T.SphereGeometry(0.06, 18, 12), shirtM, torso)
    d.scale.set(1, 0.85, 1)
    d.position.set(0, 0.44, s * 0.16)
  }
  add(new T.CylinderGeometry(0.036, 0.042, 0.15, 16), skinM, torso).position.set(0.008, 0.58, 0)

  // head: an egg with the face drawn on it, a nose, ears and a cap of hair
  const head = new T.Group()
  head.position.set(0.014, 0.715, 0)
  head.scale.setScalar(1.1)
  torso.add(head)
  const faceM = mat('#ffffff', faceTex(col.skin, col.look))
  const skull = add(new T.SphereGeometry(0.105, 36, 24), faceM, head)
  skull.scale.set(0.9, 1.2, 0.84)
  const nose = add(new T.SphereGeometry(1, 14, 10), skinM, head)
  nose.scale.set(0.011, 0.02, 0.009)
  nose.position.set(0.097, -0.022, 0)
  const jaw = add(new T.SphereGeometry(0.075, 24, 14), skinM, head)       // jaw and chin: gives the face an angular lower half
  jaw.scale.set(0.78, 0.74, 0.66)
  jaw.position.set(0.014, -0.08, 0)
  for (const s of [-1, 1]) {
    const ear = add(new T.SphereGeometry(0.026, 12, 10), skinM, head)
    ear.scale.set(0.7, 1.2, 0.5)
    ear.position.set(-0.012, -0.008, s * 0.088)
  }
  const hair = add(new T.SphereGeometry(0.113, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM, head)
  hair.scale.set(1.0, 1.2, 0.92)
  hair.rotation.z = 0.42
  const nape = add(new T.SphereGeometry(0.1, 24, 14), hairM, head)     // the back of the head, down to the neck
  nape.scale.set(0.7, 0.9, 0.85)
  nape.position.set(-0.05, 0.005, 0)
  hair.position.set(-0.012, 0.012, 0)
  const crown = add(new T.SphereGeometry(0.1, 24, 14), hairM, head)     // volume over the forehead
  crown.scale.set(0.85, 0.55, 0.9)
  crown.position.set(0.035, 0.088, 0)
  for (const s of [-1, 1]) {                                            // hair over the temples, down to the ears
    const side = add(new T.SphereGeometry(0.06, 16, 10), hairM, head)
    side.scale.set(1.1, 0.6, 0.45)
    side.position.set(0.0, 0.07, s * 0.08)
  }

  // limbs: tapered pieces placed between joints every frame
  const piece = (r1, r2, m, seg = 16) => {
    const x = add(new T.CylinderGeometry(r2, r1, 1, seg), m)
    return (a, b) => {
      const d = b.clone().sub(a), L = Math.max(d.length(), 1e-3)
      x.position.copy(a).add(b).multiplyScalar(0.5)
      x.scale.set(1, L, 1)
      x.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
    }
  }
  const ball = (r, m) => add(new T.SphereGeometry(r, 14, 10), m)
  const arms = {}
  for (const k of ['L', 'R']) {
    const sg = k === 'L' ? -1 : 1                 // side of the thumb in the hand's own x: +x for the right hand, -x for the left
    const handG = new T.Group()
    root.add(handG)
    const palm = add(new RoundedBoxGeometry(0.078, 0.082, 0.03, 2, 0.013), skinM, handG)
    palm.position.y = 0.043
    const lens = [0.04, 0.046, 0.044, 0.035]      // index (next to the thumb), middle, ring, little
    const fingers = lens.map((L1, i) => {
      const L2 = L1 * 0.8
      const base = new T.Group()
      base.position.set(sg * (0.027 - i * 0.018), 0.084, 0.004)
      handG.add(base)
      add(new T.CapsuleGeometry(0.0095, L1 - 0.012, 3, 8), skinM, base).position.y = L1 / 2
      const joint = new T.Group()
      joint.position.y = L1
      base.add(joint)
      add(new T.CapsuleGeometry(0.0085, L2 - 0.011, 3, 8), skinM, joint).position.y = L2 / 2
      return {base, joint}
    })
    const tb = new T.Group()
    tb.position.set(sg * 0.04, 0.022, 0.006)
    handG.add(tb)
    add(new T.CapsuleGeometry(0.0105, 0.024, 3, 8), skinM, tb).position.y = 0.017
    const tj = new T.Group()
    tj.position.y = 0.034
    tb.add(tj)
    add(new T.CapsuleGeometry(0.0095, 0.02, 3, 8), skinM, tj).position.y = 0.015
    arms[k] = {sleeve: piece(0.068, 0.062, shirtM), upper: piece(0.044, 0.038, skinM), fore: piece(0.038, 0.029, skinM), elbow: ball(0.041, skinM), hand: handG, fingers, thumb: {tb, tj}, sg}
  }
  const legs = {}
  for (const k of ['L', 'R']) {
    const foot = new T.Group()
    root.add(foot)
    const shoe = add(new RoundedBoxGeometry(0.27, 0.085, 0.105, 3, 0.035), shoeM, foot)
    shoe.position.set(0.075, -0.035, 0)
    const sole = add(new RoundedBoxGeometry(0.28, 0.026, 0.11, 2, 0.01), soleM, foot)
    sole.position.set(0.075, -0.075, 0)
    legs[k] = {thigh: piece(0.098, 0.072, pantsM), shin: piece(0.069, 0.056, pantsM), knee: ball(0.075, pantsM), foot}
  }

  const L1 = 0.29, L2 = 0.26, T1 = 0.45, T2 = 0.45
  function solve(S, H, a, b, pole) {
    const d = H.clone().sub(S), dir = d.clone().normalize()
    const reach = Math.min(Math.max(d.length(), 0.05), a + b - 0.002)
    const end = S.clone().add(dir.clone().multiplyScalar(reach))
    const x = (a * a - b * b + reach * reach) / (2 * reach), h = Math.sqrt(Math.max(0, a * a - x * x))
    const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize()
    return {mid: S.clone().add(dir.multiplyScalar(x)).add(p.multiplyScalar(h)), end}
  }
  const inRoot = (p) => root.worldToLocal(toV(p))

  const api = {
    root, torso, head,
    point(local) {
      torso.updateMatrixWorld(true)
      return torso.localToWorld(V(...local))
    },
    hand(k) { return arms[k].hand },
    set(p = {}) {
      root.position.copy(toV(p.pelvis || [0, 0.95, 0]))
      root.rotation.set(0, p.yaw || 0, 0)
      torso.rotation.set(p.side || 0, p.twist || 0, -(p.lean || 0))
      const hd = p.head || [0, 0, 0]
      head.rotation.set(hd[2] || 0, hd[0] || 0, -(hd[1] || 0), 'YXZ')
      root.updateMatrixWorld(true)
      for (const k of ['L', 'R']) {
        const s = k === 'L' ? -1 : 1
        // arms
        const S = root.worldToLocal(torso.localToWorld(V(0, 0.45, s * 0.175)))
        const target = p.hands && p.hands[k] ? inRoot(p.hands[k]) : S.clone().add(V(0.03, -0.53, s * 0.04))
        const {mid: E, end: W} = solve(S, target, L1, L2, V(-0.35, -0.5, s * 0.45))
        const A = arms[k]
        A.sleeve(S, S.clone().lerp(E, 0.5))
        A.upper(S.clone().lerp(E, 0.3), E)
        A.elbow.position.copy(E)
        A.fore(E, W)
        A.hand.position.copy(W)
        // the hand: fingers along the forearm, then rolled so the palm faces where it should (default: toward the body)
        const ax = W.clone().sub(E).normalize()
        const qa = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), ax)
        let want = V(0, 0, -s)
        if (p.palm && p.palm[k]) want = toV(p.palm[k]).applyQuaternion(root.getWorldQuaternion(new T.Quaternion()).invert())
        want.sub(ax.clone().multiplyScalar(want.dot(ax)))
        if (want.lengthSq() > 1e-6) {
          want.normalize()
          const n0 = V(0, 0, 1).applyQuaternion(qa)
          const roll = Math.atan2(ax.dot(n0.clone().cross(want)), n0.dot(want))
          qa.premultiply(new T.Quaternion().setFromAxisAngle(ax, roll))
        }
        A.hand.quaternion.copy(qa)
        // grip 0 (open) to 1 (fist), relaxed by default; pinch 1: thumb and index meet, the other fingers curled
        const gr = p.grip && p.grip[k] != null ? p.grip[k] : 0.25
        const pn = p.pinch && p.pinch[k] ? p.pinch[k] : 0
        A.fingers.forEach((f, i) => {
          const g = i === 0 ? gr * (1 - pn) + pn * 0.62 : Math.max(gr, pn * 0.9)
          f.base.rotation.x = 0.12 + g * 1.25 + (i === 0 ? pn * 0.15 : 0)
          f.joint.rotation.x = 0.1 + g * 1.35
          f.base.rotation.z = A.sg * (1 - g) * (i - 1.5) * 0.07        // a little splay when the hand is open
        })
        const tg = Math.max(gr * 0.8, pn)
        A.thumb.tb.rotation.z = -A.sg * (0.85 - 0.6 * tg)
        A.thumb.tb.rotation.x = 0.15 + tg * 0.75
        A.thumb.tj.rotation.x = 0.1 + tg * 0.65
        // legs
        const Hp = V(0, -0.03, s * 0.095)
        const foot = p.feet && p.feet[k] ? inRoot(p.feet[k]) : p.sit ? V(0.5, -0.46, s * 0.12) : V(0.01, -0.915, s * 0.1)
        const {mid: K, end: F} = solve(Hp, foot, T1, T2, p.sit ? V(0.4, 1, 0) : V(1, 0, 0))
        const G = legs[k]
        G.thigh(Hp, K)
        G.knee.position.copy(K)
        G.shin(K, F)
        G.foot.position.copy(F)
      }
    },
  }
  api.set({})
  return api
}
