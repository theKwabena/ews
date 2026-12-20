<template>
  <i hidden aria-hidden="true" />
</template>

<script setup lang="ts">
/**
 * The sky behind everything: a slow, painterly gradient that drifts between moods as you scroll
 * (each section names its mood with data-mood), and a field of petals that become stars at night.
 * It also sets --bg / --fg / --fg2 / --accent so the text flips with the sky.
 */
import * as THREE from 'three'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

type Mood = { a: number[]; b: number[]; c: number[]; night: number }
const MOODS: Record<string, Mood> = {
  dawn:  { a: [243, 237, 249], b: [246, 195, 214], c: [201, 182, 232], night: 0 },
  paper: { a: [246, 241, 250], b: [233, 222, 247], c: [251, 228, 237], night: 0 },
  blush: { a: [251, 236, 242], b: [246, 195, 214], c: [226, 205, 245], night: 0 },
  night: { a: [24, 13, 40], b: [58, 31, 92], c: [92, 40, 104], night: 1 },
  dusk:  { a: [43, 23, 69], b: [107, 58, 160], c: [226, 128, 168], night: 0.85 },
  gold:  { a: [252, 240, 238], b: [246, 205, 214], c: [214, 190, 240], night: 0 }
}
const INK = [43, 23, 69], PAPER = [243, 237, 249], PURPLE = [107, 58, 160], PINK = [246, 195, 214]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mix3 = (a: number[], b: number[], t: number) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (t: number) => Math.max(0, Math.min(1, t))
const v3 = (c: number[]) => new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255)

const bgFrag = /* glsl */ `
uniform vec2 uRes; uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform float uNight; uniform float uScroll;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.02 + 3.1; a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv * vec2(uRes.x / uRes.y, 1.0) * 1.6;
  float t = uTime * 0.035;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.0*q + vec2(1.7, 9.2) + uScroll*0.15), fbm(p + 3.0*q + vec2(8.3, 2.8) - t*0.6));
  float f = fbm(p + 2.5*r);
  vec3 col = mix(uA, uB, smoothstep(0.25, 0.85, f));
  col = mix(col, uC, smoothstep(0.35, 0.95, length(q) * 0.8) * 0.75);
  col = mix(uA, col, 0.62 + uNight * 0.25);
  // grain + vignette
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.035;
  col *= mix(0.86, 1.0, smoothstep(1.25, 0.35, length(uv - 0.5)));
  gl_FragColor = vec4(col, 1.0);
}`

const petalVert = /* glsl */ `
attribute float aSeed; attribute float aSize; uniform float uTime; uniform float uLift; uniform float uNight; uniform float uPx;
varying float vSeed; varying float vRot;
void main(){
  vec3 p = position;
  float fall = mod(p.y - uTime * (0.35 + aSeed * 0.5) * (1.0 - uNight * 0.85) + uLift, 24.0) - 12.0;
  p.y = fall;
  p.x += sin(uTime * 0.6 + aSeed * 40.0) * 0.6 * (1.0 - uNight);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPx * (mix(28.0, 7.0, uNight) / -mv.z);
  vSeed = aSeed; vRot = uTime * (aSeed - 0.5) * 2.0 + aSeed * 6.28;
}`
const petalFrag = /* glsl */ `
uniform float uNight; uniform float uTime; uniform vec3 uP1; uniform vec3 uP2;
varying float vSeed; varying float vRot;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float s = sin(vRot), co = cos(vRot);
  c = mat2(co, -s, s, co) * c;
  // petal: a squashed ellipse with a notch
  float petal = length(vec2(c.x * 1.9, c.y)) - 0.42 + smoothstep(0.0, 0.25, -c.y) * abs(c.x) * 0.0;
  float aP = smoothstep(0.02, -0.04, petal);
  // star: a soft point
  float aS = smoothstep(0.5, 0.0, length(c)) * (0.6 + 0.4 * sin(uTime * 2.0 + vSeed * 50.0));
  float a = mix(aP * 0.75, aS, uNight);
  if (a < 0.01) discard;
  vec3 col = mix(mix(uP1, uP2, vSeed), vec3(1.0, 0.95, 1.0), uNight * 0.7);
  col *= 0.9 + 0.2 * (c.y + 0.5);
  gl_FragColor = vec4(col, a);
}`

let teardown = () => {}
onMounted(() => {
  const canvas = document.createElement('canvas')
  canvas.className = 'sky'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  } catch {
    canvas.remove()
    return
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const mobile = innerWidth < 760
  let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75)
  renderer.setPixelRatio(dpr)
  renderer.autoClear = false

  const bgScene = new THREE.Scene()
  const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const bgMat = new THREE.ShaderMaterial({
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: bgFrag,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uRes: { value: new THREE.Vector2() }, uTime: { value: 0 }, uScroll: { value: 0 }, uNight: { value: 0 },
      uA: { value: v3(MOODS.dawn.a) }, uB: { value: v3(MOODS.dawn.b) }, uC: { value: v3(MOODS.dawn.c) }
    }
  })
  bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat))

  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
  cam.position.z = 14
  const COUNT = mobile ? 90 : 180
  const pos = new Float32Array(COUNT * 3), seed = new Float32Array(COUNT), size = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 26
    pos[i * 3 + 1] = (Math.random() - 0.5) * 24
    pos[i * 3 + 2] = (Math.random() - 0.5) * 16
    seed[i] = Math.random()
    size[i] = 6 + Math.random() * 10
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
  const pMat = new THREE.ShaderMaterial({
    vertexShader: petalVert, fragmentShader: petalFrag, transparent: true, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uLift: { value: 0 }, uNight: { value: 0 }, uPx: { value: dpr }, uP1: { value: v3(PINK) }, uP2: { value: v3([201, 182, 232]) } }
  })
  const petals = new THREE.Points(geo, pMat)
  scene.add(petals)

  // ── moods from the page
  type Anchor = { y: number; m: Mood }
  let anchors: Anchor[] = []
  const measure = () => {
    const a: Anchor[] = []
    document.querySelectorAll<HTMLElement>('[data-mood]').forEach((el) => {
      const m = MOODS[el.dataset.mood!]
      if (!m) return
      // a pinned section's real length is its pin spacer
      const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el
      const r = box.getBoundingClientRect()
      const top = r.top + scrollY
      a.push({ y: top + r.height * 0.15, m }, { y: top + r.height * 0.85, m })
    })
    anchors = a.sort((p, q) => p.y - q.y)
  }
  const cur: Mood = { a: [...MOODS.dawn.a], b: [...MOODS.dawn.b], c: [...MOODS.dawn.c], night: 0 }
  const sample = (y: number) => {
    let A = MOODS.dawn, B = MOODS.dawn, t = 0
    if (anchors.length) {
      if (y <= anchors[0].y) A = B = anchors[0].m
      else if (y >= anchors[anchors.length - 1].y) A = B = anchors[anchors.length - 1].m
      else {
        let i = 0
        while (anchors[i + 1].y < y) i++
        A = anchors[i].m; B = anchors[i + 1].m
        t = smooth((y - anchors[i].y) / Math.max(1, anchors[i + 1].y - anchors[i].y))
      }
    }
    cur.a = mix3(A.a, B.a, t); cur.b = mix3(A.b, B.b, t); cur.c = mix3(A.c, B.c, t); cur.night = lerp(A.night, B.night, t)
    return cur
  }

  const root = document.documentElement
  let lastN = -1
  const setTheme = (m: Mood) => {
    if (Math.abs(m.night - lastN) < 0.003) return
    lastN = m.night
    const flip = smooth(clamp01((m.night - 0.4) / 0.2))
    const fg = mix3(INK, PAPER, flip)
    const bg = m.a
    const css = (c: number[]) => `rgb(${c.map(Math.round).join(',')})`
    root.style.setProperty('--fg', css(fg))
    root.style.setProperty('--bg', css(bg))
    root.style.setProperty('--fg2', css(mix3(fg, bg, 0.36)))
    root.style.setProperty('--accent', css(mix3(PURPLE, PINK, flip)))
    root.style.setProperty('--rule', `rgba(${fg.map(Math.round).join(',')},0.22)`)
    root.style.setProperty('--night', String(flip))
  }

  /* the phone's browser bar follows the sky: dark while the notebook intro is up, then each section's colour */
  const entered = useEntered()
  const bar = document.querySelector('meta[name="theme-color"]') || document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'theme-color' }))
  const hex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
  let lastBar = ''
  const setBar = (m: Mood) => {
    // a tinted mix of the sky's colours rather than its palest tone, so the bar reads as colour, not white
    const c = entered.value ? hex(m.a.map((v, i) => v * 0.4 + m.b[i] * 0.3 + m.c[i] * 0.3)) : '#1d1030'
    if (c === lastBar) return
    lastBar = c
    bar.setAttribute('content', c)
    root.style.backgroundColor = c // newer iOS Safari tints its bars from the page background
  }

  const resize = () => {
    const W = innerWidth, H = innerHeight
    renderer.setSize(W, H, false)
    bgMat.uniforms.uRes.value.set(W * dpr, H * dpr)
    cam.aspect = W / H
    cam.updateProjectionMatrix()
    measure()
  }
  addEventListener('resize', resize)
  const ro = new ResizeObserver(measure)
  ro.observe(document.body)
  ScrollTrigger.addEventListener('refresh', measure)
  resize()

  let raf = 0, lift = 0, lastY = scrollY, vel = 0, slow = 0
  const t0 = performance.now()
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dtMs = now - (tick as any).last || 16
    ;(tick as any).last = now
    // if frames are slow, drop resolution once
    slow = slow * 0.95 + (dtMs > 34 ? 1 : 0) * 0.05
    if (slow > 0.6 && dpr > 1) { dpr = 1; renderer.setPixelRatio(1); pMat.uniforms.uPx.value = 1; resize(); slow = 0 }
    const time = reduce ? 0 : (now - t0) / 1000
    const y = scrollY
    vel = vel * 0.9 + (y - lastY) * 0.1
    lastY = y
    lift += vel * 0.004
    const m = sample(y + innerHeight * 0.5)
    setTheme(m)
    setBar(m)
    bgMat.uniforms.uA.value.copy(v3(m.a)); bgMat.uniforms.uB.value.copy(v3(m.b)); bgMat.uniforms.uC.value.copy(v3(m.c))
    bgMat.uniforms.uNight.value = m.night
    bgMat.uniforms.uTime.value = time
    bgMat.uniforms.uScroll.value = y / innerHeight
    pMat.uniforms.uTime.value = time
    pMat.uniforms.uLift.value = lift
    pMat.uniforms.uNight.value = m.night
    petals.rotation.y = Math.sin(time * 0.05) * 0.2
    renderer.clear()
    renderer.render(bgScene, bgCam)
    renderer.render(scene, cam)
  }
  raf = requestAnimationFrame(tick)

  teardown = () => {
    cancelAnimationFrame(raf)
    removeEventListener('resize', resize)
    ro.disconnect()
    ScrollTrigger.removeEventListener('refresh', measure)
    geo.dispose(); pMat.dispose(); bgMat.dispose(); renderer.dispose(); canvas.remove()
  }
})
onBeforeUnmount(() => teardown())
</script>
