import { film } from '~~/shared/film'

/**
 * The stick-figure film, drawn live on a 2D canvas.
 * - every line is re-jittered about 10 times a second ("boiling" lines, like hand-drawn animation)
 * - the world is a sheet of lined notebook paper (a nod to the lecture notes)
 * - everything is positioned as a fraction of the screen, so portrait phones and wide laptops both work
 */
export type Frame = {
  c: CanvasRenderingContext2D
  W: number
  H: number
  u: number // overall scale
  t: number // film time (s)
  beat: number // continuous beat counter
  kick: number // 0..1 envelope, spikes on each kick
  piano: number
  bass: number
  vox: number
  night: number // 0 day .. 1 night
  dawn: number // 0..1 warm light
  close: number // 0..1: how close the two are in the chorus
  walk: number // integrated walking phase for the chorus (rad)
  moving: number // 0..1 are they walking right now
  holding: boolean
  name: string
  reduced: boolean
  bg: string
  ink: string
  fill: string
  rule: string
}

export const COL = {
  day: '#f3edf9', night: '#1a0e2c', dawn: '#fbe4ef', ink: '#2b1745', inkNight: '#eadffb',
  purple: '#6b3aa0', pink: '#f6c3d6', rose: '#e0679f', lav: '#c9b6e8', gold: '#f2c879'
}
const SERIF = '"Cormorant Garamond", Georgia, serif'
const MONO = '"DM Mono", ui-monospace, monospace'
const NAMES = 'Kelythia, "Pinyon Script", cursive'

const hex = (h: string) => (h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : (h.match(/[\d.]+/g) || []).slice(0, 3).map(Number))
export const mixHex = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b)
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const A = (x: number, a: number, b: number) => clamp01((x - a) / (b - a))
export const S = (x: number) => x * x * (3 - 2 * x)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// ── the hand-drawn wobble ─────────────────────────────────────────────────────────────
let SEED = 0
let K = 0
export function setBoil(t: number, reduced: boolean) {
  SEED = reduced ? 1 : Math.floor(t * 10)
  K = 0
}
const jit = (a = 1.3) => {
  K++
  const x = Math.sin(K * 12.9898 + SEED * 78.233) * 43758.5453
  return (x - Math.floor(x) - 0.5) * 2 * a
}
const J = (p: number[], a?: number): [number, number] => [p[0] + jit(a), p[1] + jit(a)]

function poly(c: CanvasRenderingContext2D, pts: number[][], close = false) {
  c.beginPath()
  pts.forEach((p, i) => {
    const q = J(p)
    if (i) c.lineTo(q[0], q[1])
    else c.moveTo(q[0], q[1])
  })
  if (close) c.closePath()
}
function circle(c: CanvasRenderingContext2D, x: number, y: number, r: number, n = 22) {
  const pts: number[][] = []
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    pts.push([x + Math.cos(a) * (r + jit(0.9)), y + Math.sin(a) * (r + jit(0.9))])
  }
  c.beginPath()
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])))
  c.closePath()
}
function stroke(f: Frame, w = 6.5) {
  f.c.lineWidth = w * (1 + f.bass * 0.1)
  f.c.strokeStyle = f.ink
  f.c.lineCap = 'round'
  f.c.lineJoin = 'round'
  f.c.stroke()
}

// ── the stick figure ──────────────────────────────────────────────────────────────────
export type Pose = {
  x: number
  y: number // feet (or seat) baseline
  female: boolean
  s?: number
  dir?: 1 | -1
  ph?: number // walk phase (rad)
  amp?: number // walk amplitude 0..1
  armL?: number // override arm angles (rad; 0 = hanging, + = forward, PI = straight up)
  armR?: number
  mouth?: number // +smile / -frown
  sit?: boolean
  hop?: number // px lift
  cap?: boolean
  down?: boolean // look down
}
export function figure(f: Frame, p: Pose) {
  const c = f.c
  const s = (p.s ?? 1.25) * f.u
  const dir = p.dir ?? 1
  const amp = p.amp ?? 0
  const ph = p.ph ?? 0
  c.save()
  c.translate(p.x, p.y - (p.hop ?? 0))
  c.scale(dir * s, s)
  const hipY = p.sit ? -50 : -94
  const L1 = 48, L2 = 46, T = 82, R = 27
  const neck = [0, hipY - T]
  const sh = [0, neck[1] + 10]

  // legs
  const leg = (sg: 1 | -1) => {
    if (p.sit) {
      const th = [34, hipY]
      return [[0, hipY], th, [th[0] + 4 * sg, 0]]
    }
    const ang = sg * Math.sin(ph) * amp * 0.62
    const bend = Math.max(0, sg * Math.cos(ph)) * amp * 0.75
    const k = [Math.sin(ang) * L1, hipY + Math.cos(ang) * L1]
    return [[0, hipY], k, [k[0] + Math.sin(ang - bend) * L2, k[1] + Math.cos(ang - bend) * L2]]
  }
  c.fillStyle = f.fill
  // mid-stride the legs are shorter vertically: drop the body so the lowest foot stays on the ground
  const legs = ([1, -1] as const).map((sg) => leg(sg))
  if (!p.sit) c.translate(0, -Math.max(...legs.map((l) => l[2][1])))
  legs.forEach((l) => {
    poly(c, l)
    stroke(f)
  })
  // torso
  poly(c, [[0, hipY], neck])
  stroke(f)
  // dress
  if (p.female) {
    const top = hipY - 30
    const sway = Math.sin(ph) * amp * 3
    poly(c, [[0, top], [-27 + sway, hipY + 14], [-5, hipY + 19], [29 + sway, hipY + 14]], true)
    c.fillStyle = f.fill
    c.fill()
    stroke(f)
  }
  // arms
  const arm = (sg: 1 | -1, over?: number) => {
    const a = over ?? -sg * Math.sin(ph) * amp * 0.55
    const e = [sh[0] + Math.sin(a) * 36, sh[1] + Math.cos(a) * 36]
    const b = a + (over === undefined ? 0.2 : 0.35)
    return [sh, e, [e[0] + Math.sin(b) * 34, e[1] + Math.cos(b) * 34]]
  }
  poly(c, arm(1, p.armR))
  stroke(f)
  poly(c, arm(-1, p.armL))
  stroke(f)
  // head
  const hx = neck[0] + 2
  const hy = neck[1] - R - 3 + (p.down ? 3 : 0)
  circle(c, hx, hy, R)
  c.fillStyle = f.fill
  c.fill()
  stroke(f)
  // hair
  if (p.female) {
    // a bob: one smooth sweep over the head, flicked out at both ends, with a side fringe
    const lx = hx - R - 3, rx = hx + R + 3
    c.beginPath()
    c.moveTo(lx + jit(), hy + 14 + jit())
    c.bezierCurveTo(lx - 10, hy - 40, rx + 10, hy - 40, rx + jit(), hy + 14 + jit())
    stroke(f, 6)
    c.beginPath()
    c.moveTo(lx + jit(), hy + 14)
    c.quadraticCurveTo(lx - 9, hy + 22, lx + 8, hy + 20)
    stroke(f, 5.5)
    c.beginPath()
    c.moveTo(rx + jit(), hy + 14)
    c.quadraticCurveTo(rx + 9, hy + 22, rx - 8, hy + 20)
    stroke(f, 5.5)
    c.beginPath()
    c.moveTo(hx - R + 6 + jit(), hy - 10)
    c.quadraticCurveTo(hx + 4, hy - 24, hx + R - 4, hy - 16)
    stroke(f, 5)
  } else {
    poly(c, [[hx - R + 4, hy - 14], [hx - 8, hy - R - 4], [hx + 14, hy - R - 2], [hx + R - 2, hy - 12]])
    stroke(f, 6)
    poly(c, [[hx - 4, hy - R - 3], [hx + 2, hy - R - 11], [hx + 12, hy - R - 8]])
    stroke(f, 5)
  }
  if (p.cap) cap(f, hx, hy - R - 4)
  // face
  const blink = f.t % 4.2 < 0.12
  c.fillStyle = f.ink
  ;[[hx - 9, hy - 3], [hx + 11, hy - 5]].forEach((e) => {
    c.beginPath()
    if (blink) {
      c.moveTo(e[0] - 4, e[1])
      c.lineTo(e[0] + 4, e[1])
      c.lineWidth = 3
      c.strokeStyle = f.ink
      c.stroke()
    } else {
      c.arc(e[0] + jit(0.4), e[1] + jit(0.4), 3.4, 0, 7)
      c.fill()
    }
  })
  const m = p.mouth ?? 1
  c.beginPath()
  c.moveTo(hx - 10 + jit(), hy + 10 + jit())
  c.quadraticCurveTo(hx + 1, hy + 10 + 11 * m, hx + 12 + jit(), hy + 8 + jit())
  c.lineWidth = 5
  c.strokeStyle = f.ink
  c.lineCap = 'round'
  c.stroke()
  c.restore()
}

function cap(f: Frame, x: number, y: number) {
  const c = f.c
  poly(c, [[x - 34, y + 2], [x, y - 12], [x + 34, y + 2], [x, y + 14]], true)
  c.fillStyle = f.ink
  c.fill()
  poly(c, [[x + 20, y + 6], [x + 28, y + 26]])
  c.lineWidth = 3
  c.strokeStyle = COL.gold
  c.stroke()
}

export function heart(f: Frame, x: number, y: number, r: number, rot = -0.14) {
  const c = f.c
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.scale(r / 50, r / 50)
  const g = c.createLinearGradient(-50, -50, 50, 50)
  g.addColorStop(0, '#f58fb5')
  g.addColorStop(0.55, '#d9559a')
  g.addColorStop(1, '#8a45c4')
  c.beginPath()
  c.moveTo(0, 50)
  c.bezierCurveTo(-49, 16, -62, -16, -53, -40)
  c.bezierCurveTo(-44, -62, -11, -67, 0, -40)
  c.bezierCurveTo(13, -67, 48, -63, 55, -36)
  c.bezierCurveTo(61, -10, 46, 20, 0, 50)
  c.closePath()
  c.fillStyle = g
  c.fill()
  c.lineWidth = 8
  c.strokeStyle = f.ink
  c.lineJoin = 'round'
  c.stroke()
  c.beginPath()
  c.moveTo(-34, -22)
  c.bezierCurveTo(-32, -34, -20, -40, -10, -36)
  c.lineWidth = 6
  c.strokeStyle = 'rgba(255,255,255,.7)'
  c.lineCap = 'round'
  c.stroke()
  c.restore()
}

// ── paper, props, text ────────────────────────────────────────────────────────────────
export function paper(f: Frame) {
  const { c, W, H } = f
  c.fillStyle = f.bg
  c.fillRect(0, 0, W, H)
  const gap = 40 * f.u + 8
  c.strokeStyle = f.rule
  c.lineWidth = 1.2
  c.beginPath()
  for (let y = H * 0.1; y < H; y += gap) {
    c.moveTo(0, y)
    c.lineTo(W, y)
  }
  c.stroke()
  c.strokeStyle = mixHex(COL.rose, f.bg, 0.55)
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(W * 0.075, 0)
  c.lineTo(W * 0.075, H)
  c.stroke()
  // binder holes
  c.fillStyle = mixHex(f.ink, f.bg, 0.82)
  for (let i = 1; i < 4; i++) {
    c.beginPath()
    c.arc(W * 0.03, (H * i) / 4, 9 * f.u + 2, 0, 7)
    c.fill()
  }
}

function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

const typed = (s: string, lt: number, from: number, cps = 16) => s.slice(0, Math.max(0, Math.floor((lt - from) * cps)))

function bubble(f: Frame, cx: number, y: number, text: string, lt: number, from: number, tail: 1 | -1 = 1) {
  if (lt < from) return
  const c = f.c
  const size = Math.round(24 * f.u + 4)
  c.font = `italic 500 ${size}px ${SERIF}`
  const full = c.measureText(text).width
  const w = full + 38
  const h = size * 1.2 + 26
  const pop = S(A(lt - from, 0, 0.35))
  const x = Math.min(f.W - w / 2 - 10, Math.max(w / 2 + 10, cx))
  c.save()
  c.translate(x, y)
  c.scale(0.6 + 0.4 * pop, 0.6 + 0.4 * pop)
  c.globalAlpha *= pop
  rr(c, -w / 2, -h, w, h, 18)
  c.fillStyle = f.fill
  c.fill()
  stroke(f, 4.5)
  poly(c, [[tail * 18, 0], [tail * 28, 22], [tail * 38, 0]])
  c.fillStyle = f.fill
  c.fill()
  c.lineWidth = 4.5
  c.strokeStyle = f.ink
  c.stroke()
  c.fillStyle = f.ink
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  c.fillText(typed(text, lt, from + 0.2, 17), -w / 2 + 19, -h / 2 + 1)
  c.restore()
}

function caption(f: Frame) {
  const cap = film.captions.find((k) => f.t >= k.from && f.t <= k.to)
  if (!cap) return
  const a = Math.min(A(f.t, cap.from, cap.from + 0.7), 1 - A(f.t, cap.to - 0.7, cap.to))
  const c = f.c
  c.save()
  c.globalAlpha = a
  c.font = `italic 500 ${Math.round(30 * f.u + 8)}px ${SERIF}`
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  c.fillStyle = f.ink
  c.fillText(cap.text, f.W / 2, f.H * 0.92 + (1 - a) * 8)
  c.restore()
}

function desk(f: Frame, x: number, gy: number, w = 150) {
  const c = f.c
  const s = f.u * 1.25
  poly(c, [[x - 18 * s, gy - 62 * s], [x + w * s, gy - 62 * s]])
  stroke(f, 6)
  poly(c, [[x + (w - 14) * s, gy - 62 * s], [x + (w - 14) * s, gy]])
  stroke(f, 6)
}

function phoneBuzz(f: Frame, x: number, y: number, on: boolean) {
  if (!on) return
  const c = f.c
  c.strokeStyle = f.ink
  c.lineWidth = 3
  c.lineCap = 'round'
  for (let i = 0; i < 2; i++) {
    const r = 10 + i * 9 + (f.t * 40) % 9
    c.globalAlpha = 0.6 - i * 0.2
    c.beginPath()
    c.arc(x, y, r, -0.9, 0.9)
    c.stroke()
    c.beginPath()
    c.arc(x, y, r, Math.PI - 0.9, Math.PI + 0.9)
    c.stroke()
  }
  c.globalAlpha = 1
}

function tree(f: Frame, x: number, gy: number, k: number) {
  const c = f.c
  const s = f.u * (0.9 + (k % 3) * 0.2)
  poly(c, [[x, gy], [x, gy - 90 * s]])
  stroke(f, 5)
  circle(c, x, gy - 118 * s, 30 * s, 14)
  c.fillStyle = mixHex(COL.lav, f.bg, 0.35 + f.night * 0.4)
  c.fill()
  stroke(f, 5)
}

function plane(f: Frame, x: number, y: number, rot: number) {
  const c = f.c
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  const s = f.u * 1.3
  c.scale(s, s)
  poly(c, [[-30, 6], [34, -4], [-18, -16]], true)
  c.fillStyle = f.night > 0.5 ? COL.pink : '#fff'
  c.fill()
  stroke(f, 4)
  poly(c, [[-30, 6], [-8, 2], [-18, -16]])
  stroke(f, 3)
  poly(c, [[-18, -16], [-6, 12], [34, -4]])
  stroke(f, 3)
  c.restore()
}

// ── the scenes ────────────────────────────────────────────────────────────────────────
type Scene = (f: Frame, lt: number, dur: number) => void
const gyOf = (f: Frame) => f.H * 0.76

/** 2021 · the text about lecture notes (piano alone) */
const sceneText: Scene = (f, lt) => {
  const { c, W, H } = f
  const gy = gyOf(f)
  // the board: scribbles that wobble with the piano
  const bw = W * 0.46, bh = H * 0.13, bx = W * 0.5 - bw / 2, by = H * 0.06
  rr(c, bx, by, bw, bh, 8)
  stroke(f, 4.5)
  for (let i = 0; i < 4; i++) {
    const pts: number[][] = []
    const len = A(lt, 0.5 + i * 1.1, 2 + i * 1.1)
    for (let x = 0; x <= 24; x++) {
      if (x / 24 > len) break
      pts.push([bx + 20 + (bw - 40) * (x / 24), by + 22 + i * (bh / 5) + Math.sin(x * 0.9 + lt * 2 + i) * (3 + f.piano * 9)])
    }
    if (pts.length > 1) {
      poly(c, pts)
      c.lineWidth = 2.6
      c.strokeStyle = mixHex(f.ink, f.bg, 0.35)
      c.stroke()
    }
  }
  const herX = W * 0.27, hisX = W * 0.64
  desk(f, herX, gy)
  desk(f, hisX, gy)
  const typing = lt > 3.5 && lt < 6.2
  figure(f, { x: herX + 6, y: gy, female: true, sit: true, mouth: lt > 12 ? 1 : 0.4, armR: 1.9, armL: 1.5 })
  figure(f, { x: hisX + 6, y: gy, female: false, sit: true, mouth: lt > 17.5 ? 1.3 : 0.5, armR: typing ? 1.6 : 1.2, armL: typing ? 1.4 : 0.4 })
  const top = gy - 215 * f.u * 1.25
  bubble(f, hisX + 20, top, 'Hey, sorry. Do you have the lecture notes?', lt, 4, -1)
  bubble(f, herX + 60, top - 70 * f.u, 'Yes. Which course?', lt, 10.5, 1)
  bubble(f, hisX + 20, top, 'All of them.', lt, 16.5, -1)
  phoneBuzz(f, herX + 70, gy - 100 * f.u, lt > 6.4 && lt < 8.2)
  phoneBuzz(f, hisX + 70, gy - 100 * f.u, lt > 12.4 && lt < 14.2)
  if (lt > 19) {
    const k = A(lt, 19, 21.5)
    heart(f, W * 0.455, top + 30 - k * 45, (18 + 6 * f.kick) * f.u * (0.4 + k), 0.2)
  }
}

/** study dates, then every day (bass enters, they walk) */
const sceneWalk: Scene = (f, lt) => {
  const { c, W } = f
  const gy = gyOf(f)
  const off = lt * 150 * f.u
  poly(c, [[0, gy], [W, gy]])
  stroke(f, 5)
  for (let i = 0; i < 8; i++) {
    const span = W + 300
    const x = ((((i * 280 * f.u - off) % span) + span) % span) - 150
    tree(f, x, gy, i + 3)
  }
  // dashes under the feet
  for (let i = 0; i < 14; i++) {
    const x = ((i * 120 * f.u - off * 1.8) % (W + 120) + (W + 120)) % (W + 120)
    poly(c, [[x, gy + 22 * f.u], [x + 46 * f.u, gy + 22 * f.u]])
    c.lineWidth = 3
    c.strokeStyle = mixHex(f.ink, f.bg, 0.6)
    c.stroke()
  }
  const ph = f.beat * Math.PI
  const bob = Math.abs(Math.sin(ph)) * 5 * f.u
  figure(f, { x: W * 0.42, y: gy, female: true, ph, amp: 1, hop: bob })
  figure(f, { x: W * 0.58, y: gy, female: false, ph: ph + Math.PI, amp: 1, hop: bob })
  const top = gy - 235 * f.u * 1.25
  bubble(f, W * 0.42, top, 'Library again?', lt, 5, 1)
  bubble(f, W * 0.6, top - 70 * f.u, 'Always.', lt, 11, -1)
  if (lt > 15) {
    const k = A(lt, 15, 18)
    heart(f, W * 0.5, top + 25 - k * 28, (16 + 8 * f.kick) * f.u * (0.3 + k), 0.1)
  }
}

/** 2022 · graduation, then the fork in the road (drums enter) */
const sceneGrad: Scene = (f, lt) => {
  const { c, W, H } = f
  const gy = gyOf(f)
  poly(c, [[0, gy], [W, gy]])
  stroke(f, 5)
  const split = A(lt, 11, 27)
  if (lt < 11) {
    // caps in the air
    const hop = Math.max(0, Math.sin(f.beat * Math.PI)) * 22 * f.u
    const thrown = A(lt, 9, 10)
    figure(f, { x: W * 0.42, y: gy, female: true, hop: lt < 9 ? hop : 0, armL: 2.7, armR: 2.5, cap: lt < 9, mouth: 1.5 })
    figure(f, { x: W * 0.58, y: gy, female: false, hop: lt < 9 ? hop : 0, armL: 2.6, armR: 2.8, cap: lt < 9, mouth: 1.5 })
    if (thrown > 0) {
      ;[W * 0.42, W * 0.58].forEach((x, i) => {
        const p = A(lt, 9, 13)
        cap(f, x + (i ? 70 : -70) * p * f.u, gy - 300 * f.u - Math.sin(p * Math.PI) * 220 * f.u + p * p * 160 * f.u)
      })
    }
    c.save()
    c.font = `italic 600 ${Math.round(110 * f.u + 20)}px ${SERIF}`
    c.textAlign = 'center'
    c.lineWidth = 2.5
    c.strokeStyle = f.ink
    c.globalAlpha = S(A(lt, 1, 3))
    c.strokeText('2022', W / 2, H * 0.3)
    c.restore()
  } else {
    // the fork: two roads leaving the same place
    const fx = W * 0.5, fy = gy - 6 * f.u
    const up = [[fx, fy], [W * 0.66, gy - 40 * f.u], [W * 0.82, gy - 130 * f.u], [W * 0.95, gy - 210 * f.u]]
    const dn = [[fx, fy], [W * 0.34, gy + 12 * f.u], [W * 0.18, gy + 44 * f.u], [W * 0.04, gy + 80 * f.u]]
    ;[up, dn].forEach((r) => {
      c.beginPath()
      c.moveTo(r[0][0], r[0][1])
      c.bezierCurveTo(r[1][0], r[1][1], r[2][0], r[2][1], r[3][0], r[3][1])
      c.setLineDash([16, 12])
      c.lineWidth = 4
      c.strokeStyle = mixHex(f.ink, f.bg, 0.25)
      c.stroke()
      c.setLineDash([])
    })
    const at = (r: number[][], t: number) => {
      const m = 1 - t
      return [
        m * m * m * r[0][0] + 3 * m * m * t * r[1][0] + 3 * m * t * t * r[2][0] + t * t * t * r[3][0],
        m * m * m * r[0][1] + 3 * m * m * t * r[1][1] + 3 * m * t * t * r[2][1] + t * t * t * r[3][1]
      ]
    }
    const p = S(split)
    const her = at(up, p), him = at(dn, p)
    const ph = f.beat * Math.PI * 0.8
    const sc = 1.25 * (1 - 0.45 * p)
    figure(f, { x: her[0], y: her[1], female: true, s: sc, ph, amp: 1, dir: 1, mouth: 0.2 })
    figure(f, { x: him[0], y: him[1], female: false, s: sc, ph: ph + 2, amp: 1, dir: -1, mouth: 0.2 })
    // a lone note: the friend they leave behind
    if (lt > 12 && lt < 24) {
      c.globalAlpha = 0.4 + 0.3 * f.bass
      c.font = `italic 500 ${Math.round(26 * f.u + 6)}px ${SERIF}`
      c.fillStyle = f.ink
      c.textAlign = 'center'
      c.fillText('see you…', W / 2, gy + 70 * f.u)
      c.globalAlpha = 1
    }
  }
}

/** apart: his job, her master's, the tear in the page (night) */
function tear(f: Frame, gap: number) {
  const { c, W, H } = f
  const x = W / 2
  c.save()
  const g = c.createLinearGradient(x - 40, 0, x + 40, 0)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(0.5, f.night > 0.5 ? 'rgba(0,0,0,.45)' : 'rgba(43,23,69,.22)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  c.fillStyle = g
  c.fillRect(x - 40 - gap, 0, 80 + gap * 2, H)
  c.fillStyle = f.bg
  c.beginPath()
  c.moveTo(x - gap, 0)
  for (let y = 0; y <= H; y += 26) c.lineTo(x - gap + ((y * 7 + 3) % 11) - 5 + jit(0.6), y)
  c.lineTo(x + gap, H)
  for (let y = H; y >= 0; y -= 26) c.lineTo(x + gap + ((y * 5 + 1) % 9) - 4 + jit(0.6), y)
  c.closePath()
  c.fillStyle = f.night > 0.5 ? '#0f0719' : f.bg
  c.fill()
  c.restore()
}
const sceneApart: Scene = (f, lt) => {
  const { c, W, H } = f
  const gy = gyOf(f)
  const gap = 14 * f.u + 4 + Math.sin(lt * 0.7) * 2
  tear(f, gap)
  poly(c, [[0, gy], [W / 2 - gap - 6, gy]])
  stroke(f, 5)
  poly(c, [[W / 2 + gap + 6, gy], [W, gy]])
  stroke(f, 5)
  const hisX = W * 0.22, herX = W * 0.78
  // his: a laptop and a lit window
  rr(c, hisX + 60 * f.u, gy - 138 * f.u, 74 * f.u, 56 * f.u, 5)
  c.fillStyle = mixHex(COL.gold, f.bg, 0.25)
  c.fill()
  stroke(f, 4)
  desk(f, hisX - 10 * f.u, gy, 170)
  figure(f, { x: hisX, y: gy, female: false, sit: true, dir: 1, mouth: 0.1, armR: 1.7, armL: 1.5, down: true })
  // hers: a lamp and a tower of books
  for (let i = 0; i < 4; i++) {
    rr(c, herX - 168 * f.u, gy - (62 + 16 * (i + 1)) * f.u, (74 - i * 6) * f.u, 15 * f.u, 3)
    c.fillStyle = [COL.lav, COL.pink, COL.gold, COL.purple][i]
    c.fill()
    stroke(f, 3.5)
  }
  desk(f, herX - 200 * f.u, gy, 190)
  poly(c, [[herX - 98 * f.u, gy - 62 * f.u], [herX - 98 * f.u, gy - 130 * f.u], [herX - 70 * f.u, gy - 160 * f.u]])
  stroke(f, 5)
  c.fillStyle = `rgba(242,200,121,${0.18 + f.bass * 0.15})`
  poly(c, [[herX - 70 * f.u, gy - 160 * f.u], [herX - 140 * f.u, gy - 62 * f.u], [herX + 20 * f.u, gy - 62 * f.u]], true)
  c.fill()
  figure(f, { x: herX, y: gy, female: true, sit: true, dir: -1, mouth: 0.15, armR: 1.7, armL: 1.5, down: true })
  // the thread between their phones: hearts travelling the gap on the bass
  const ax = hisX + 30 * f.u, bx = herX - 30 * f.u, ay = gy - 215 * f.u
  c.beginPath()
  c.moveTo(ax, ay)
  c.quadraticCurveTo(W / 2, ay - 120 * f.u, bx, ay)
  c.setLineDash([3, 12])
  c.lineWidth = 3.5
  c.strokeStyle = f.night > 0.5 ? COL.pink : f.ink
  c.stroke()
  c.setLineDash([])
  for (let i = 0; i < 3; i++) {
    const p = (lt * 0.16 + i / 3) % 1
    const x = lerp(ax, bx, p), y = (1 - p) * (1 - p) * ay + 2 * p * (1 - p) * (ay - 120 * f.u) + p * p * ay
    heart(f, x, y, (9 + 5 * f.kick) * f.u * Math.sin(p * Math.PI), 0)
  }
  // clock + moon
  c.beginPath()
  c.arc(W * 0.5, H * 0.17, 28 * f.u + 6, 0.5, 5.4)
  c.lineWidth = 5
  c.strokeStyle = COL.gold
  c.stroke()
}

/** the NSS TA slot, passed to her (a paper plane over the tear) */
const sceneSlot: Scene = (f, lt) => {
  const { c, W } = f
  const gy = gyOf(f)
  const close = A(lt, 11, 17)
  const gap = (14 * f.u + 4) * (1 - 0.85 * S(close))
  tear(f, gap)
  poly(c, [[0, gy], [W / 2 - gap - 6, gy]])
  stroke(f, 5)
  poly(c, [[W / 2 + gap + 6, gy], [W, gy]])
  stroke(f, 5)
  const hisX = W * 0.26, herX = W * 0.74
  const p = S(A(lt, 3, 9.5))
  const caught = lt > 9.5
  figure(f, { x: hisX, y: gy, female: false, dir: 1, armR: p < 0.05 ? 0.4 : 2.2 + Math.sin(f.beat * 2) * 0.1, armL: 0.3, mouth: 1 })
  // her catching hand: arm raised out in front (higher and it crosses her face)
  const s = 1.25 * f.u
  const handX = herX - 60 * s, handY = gy - 199 * s
  figure(f, { x: herX, y: gy, female: true, dir: -1, armR: caught ? 1.9 : 1.2, armL: 0.3, mouth: caught ? 1.6 : 0.6 })
  if (lt < 9.5) {
    const sx = hisX + 60 * f.u, sy = gy - 190 * f.u
    const x = lerp(sx, handX, p), y = lerp(sy, handY, p) - Math.sin(p * Math.PI) * 140 * f.u
    plane(f, x, y, -0.5 + p * 1.0)
    // above his head (head top is ~233 figure units up); the bubble's tail is a fixed ~22px, so clear it too
    bubble(f, hisX + 40, gy - 252 * s - 14, 'There’s a TA slot. It’s yours.', lt, 1, 1)
  } else {
    const k = A(lt, 9.5, 12)
    plane(f, handX - 16 * s, handY - 10 * s, 0.25) // she's holding it
    c.save()
    c.globalAlpha = k
    c.font = `italic 500 ${Math.round(32 * f.u + 8)}px ${SERIF}`
    c.fillStyle = f.ink
    c.textAlign = 'center'
    c.fillText('NSS · TA slot', herX - 20 * f.u, gy - 275 * s)
    c.restore()
    heart(f, W * 0.5, gy - 250 * f.u - k * 20, (14 + 6 * f.kick) * f.u * k, 0.1)
  }
}

/** the chorus: hold to bring us together */
const sceneChorus: Scene = (f, lt) => {
  const { c, W, H } = f
  const gy = gyOf(f)
  poly(c, [[0, gy], [W, gy]])
  stroke(f, 5)
  // the road scrolls while they walk
  for (let i = 0; i < 16; i++) {
    const x = ((i * 130 * f.u - f.walk * 70 * f.u) % (W + 130) + (W + 130)) % (W + 130)
    poly(c, [[x, gy + 24 * f.u], [x + 50 * f.u, gy + 24 * f.u]])
    c.lineWidth = 3
    c.strokeStyle = mixHex(f.ink, f.bg, 0.55)
    c.stroke()
  }
  const k = S(f.close)
  const hisX = lerp(W * 0.12, W * 0.465, k), herX = lerp(W * 0.88, W * 0.535, k)
  const together = f.close > 0.985
  const amp = together ? 0 : f.moving
  const sad = !f.holding && f.moving < 0.2 && !together
  figure(f, { x: hisX, y: gy, female: false, dir: 1, ph: f.walk, amp, mouth: together ? 1.7 : sad ? -0.5 : 1, armR: together ? 1.3 : undefined, hop: together ? Math.abs(Math.sin(f.beat * Math.PI)) * 4 : 0 })
  figure(f, { x: herX, y: gy, female: true, dir: -1, ph: f.walk + Math.PI, amp, mouth: together ? 1.7 : sad ? -0.5 : 1, armR: together ? 1.3 : undefined, hop: together ? Math.abs(Math.sin(f.beat * Math.PI)) * 4 : 0 })
  if (together) {
    const pop = S(A(f.close, 0.985, 1))
    poly(f.c, [[hisX + 52 * f.u, gy - 128 * f.u], [herX - 52 * f.u, gy - 128 * f.u]])
    stroke(f, 6)
    heart(f, W / 2, gy - 360 * f.u, (62 + 14 * f.kick + 8 * f.vox) * f.u, -0.1)
    // petals
    const n = f.reduced ? 10 : 34
    for (let i = 0; i < n; i++) {
      const sp = 0.4 + ((i * 37) % 10) / 14
      const y = ((f.t * 60 * sp + i * 71) % (H + 60)) - 30
      const x = (((i * 131) % 100) / 100) * W + Math.sin(f.t * 1.4 + i) * 30
      c.save()
      c.translate(x, y)
      c.rotate(f.t * sp + i)
      c.fillStyle = i % 2 ? COL.pink : COL.lav
      c.globalAlpha = pop * 0.9
      c.beginPath()
      c.ellipse(0, 0, 9 * f.u + 2, 5 * f.u + 1, 0, 0, 7)
      c.fill()
      c.restore()
    }
  } else {
    // a little heart rises each time a step lands
    const p = (f.walk / Math.PI) % 1
    if (f.moving > 0.5) heart(f, W / 2, gy - 300 * f.u - p * 40, 14 * f.u * (1 - p), 0.1)
  }
}

/** Sandema · 9 January 2027 */
const sceneWedding: Scene = (f, lt) => {
  const { c, W, H } = f
  const gy = gyOf(f)
  poly(c, [[0, gy], [W, gy]])
  stroke(f, 5)
  // Christ The King Parish, drawn small
  const cx = W / 2, s = f.u * 1.1
  const base = gy
  poly(c, [[cx - 120 * s, base], [cx - 120 * s, base - 130 * s], [cx, base - 215 * s], [cx + 120 * s, base - 130 * s], [cx + 120 * s, base]], true)
  c.fillStyle = f.fill
  c.fill()
  stroke(f, 5.5)
  poly(c, [[cx, base - 215 * s], [cx, base - 275 * s]])
  stroke(f, 6)
  poly(c, [[cx - 20 * s, base - 252 * s], [cx + 20 * s, base - 252 * s]])
  stroke(f, 6)
  rr(c, cx - 26 * s, base - 84 * s, 52 * s, 84 * s, 26 * s)
  c.fillStyle = COL.pink
  c.fill()
  stroke(f, 5)
  ;[-72, 72].forEach((dx) => {
    rr(c, cx + dx * s - 14 * s, base - 100 * s, 28 * s, 46 * s, 14 * s)
    c.fillStyle = mixHex(COL.gold, f.bg, 0.4)
    c.fill()
    stroke(f, 4)
  })
  const walkIn = S(A(lt, 0, 3.2))
  // they meet at the church door, holding hands (a hand reaches ~67 figure units forward)
  const reach = 67 * 1.25 * f.u
  const done = walkIn > 0.95
  figure(f, { x: lerp(W * 0.1, cx - reach, walkIn), y: gy, female: true, dir: 1, ph: lt * 5, amp: 1 - walkIn, mouth: 1.6, armR: done ? 1.2 : undefined })
  figure(f, { x: lerp(W * 0.9, cx + reach, walkIn), y: gy, female: false, dir: -1, ph: lt * 5 + 3, amp: 1 - walkIn, mouth: 1.6, armR: done ? 1.2 : undefined })
  const a = S(A(lt, 1.2, 3))
  c.save()
  c.globalAlpha = a
  c.textAlign = 'center'
  c.fillStyle = f.ink
  // fit the script to the screen: Kelythia is very wide and its flourishes reach far above and below
  const title = 'Emma & Suabi'
  const portrait = H > W * 1.15
  c.font = `100px ${NAMES}`
  const ts = Math.min(90 * f.u + 14, (100 * W * (portrait ? 0.86 : 0.62)) / c.measureText(title).width)
  c.font = `${Math.round(ts)}px ${NAMES}`
  const asc = c.measureText(title).actualBoundingBoxAscent || ts * 1.05
  const crossTop = base - 275 * s
  const blockH = asc + ts * 0.62 + 14 * f.u + 10
  // landscape: hug the top. portrait: sit in the open sky above the church, clear of the Skip button
  const ty = (portrait ? Math.max(56, (crossTop - blockH) * 0.42) : 12) + asc
  c.fillText(title, cx, ty)
  const dy = ty + ts * 0.62 + 14 * f.u
  c.font = `500 ${Math.round(15 * f.u + 5)}px ${MONO}`
  c.fillText('9 JANUARY 2027  ·  CHRIST THE KING PARISH, SANDEMA', cx, dy, W * 0.92)
  c.restore()
  // the heart floats in the gap between the date line and the cross
  const gapH = crossTop - dy - 10
  if (gapH > 16) heart(f, cx, dy + 10 + gapH / 2, Math.min((20 + 6 * f.kick) * f.u, gapH * 0.32), -0.1)
  if (f.name) {
    const b = S(A(lt, 5, 7.5))
    c.save()
    c.globalAlpha = b
    c.textAlign = 'center'
    c.fillStyle = COL.purple
    c.font = `italic 600 ${Math.round(38 * f.u + 8)}px ${SERIF}`
    // between the ground and the bottom caption
    c.fillText(`${f.name}, we saved you a seat.`, cx, gy + 52 * f.u + 4, W * 0.92)
    c.restore()
  }
}

const SCENES: Record<string, Scene> = { text: sceneText, walk: sceneWalk, grad: sceneGrad, apart: sceneApart, slot: sceneSlot, chorus: sceneChorus, wedding: sceneWedding }

export function sceneAt(t: number) {
  const s = film.scenes.find((x) => t >= x.from && t < x.to) ?? film.scenes[film.scenes.length - 1]
  return s
}

export function drawFrame(f: Frame) {
  const { c, W, H } = f
  setBoil(f.t, f.reduced)
  const sc = sceneAt(f.t)
  paper(f)
  c.save()
  // the whole page thumps on the kick
  if (!f.reduced && f.kick > 0.05) c.translate(jit(1) * f.kick * 2.2, jit(1) * f.kick * 2.2)
  const lt = f.t - sc.from
  const a = Math.min(A(lt, 0, 0.7), 1 - A(f.t, sc.to - 0.5, sc.to) * (sc.id === 'wedding' ? 0 : 1))
  c.globalAlpha = Math.max(0.0, a)
  SCENES[sc.id](f, lt, sc.to - sc.from)
  c.globalAlpha = 1
  c.restore()
  caption(f)
  // vignette
  const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.8)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, f.night > 0.4 ? 'rgba(0,0,0,.4)' : 'rgba(80,40,120,.14)')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
}
