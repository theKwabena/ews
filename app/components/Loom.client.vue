<template>
  <i hidden aria-hidden="true" />
</template>

<script setup lang="ts">
/**
 * The Loom: a fixed WebGL canvas behind the page.
 *  - a paper background shader (grain, fibres, vignette) that can flip to "night"
 *  - two yarn threads (his / hers) that braid, part and re-knot with the scroll
 *  - the threads are strings: move the cursor through them and they ring
 *  - at the very end, a kente-style woven band rises from the bottom of the screen
 */
import * as THREE from 'three'

const cv = ref<HTMLCanvasElement>()

// palette (sRGB 0..255)
const PAPER = [243, 237, 249] // lavender-tinted paper
const NIGHT = [29, 16, 48] // deep plum night
const INK = [43, 23, 69] // deep plum ink
const CLAY = [107, 58, 160] // purple (accent by day)
const OCHRE = [246, 195, 214] // baby pink (accent by night)
const ROSE = [226, 128, 168] // the pink thread by day
const LAV = [201, 182, 232] // lavender
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mix3 = (a: number[], b: number[], t: number) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const v3 = (c: number[], k = 1) => new THREE.Vector3((c[0] / 255) * k, (c[1] / 255) * k, (c[2] / 255) * k)
const smooth = (t: number) => t * t * (3 - 2 * t)

const N = 200 // points per thread

const bgVert = /* glsl */ `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`
const bgFrag = /* glsl */ `
uniform vec2 uRes; uniform vec3 uBg; uniform float uNight; uniform float uWeave; uniform float uBand; uniform float uPx;
const vec3 CLAY = vec3(0.420, 0.227, 0.627);
const vec3 OCHRE = vec3(0.965, 0.765, 0.839);
const vec3 INK = vec3(0.169, 0.090, 0.271);
const vec3 BONE = vec3(0.788, 0.714, 0.910);
const vec3 CREAM = vec3(0.953, 0.929, 0.976);
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / uRes;
  vec3 col = uBg;
  float cloud = fbm(px * 0.0022 / uPx);
  col *= 0.945 + 0.09 * cloud;
  col -= (hash(px) - 0.5) * 0.04;
  float fib = noise(vec2(px.x * 0.7, px.y * 0.035) / uPx) * noise(vec2(px.x * 0.03, px.y * 0.7) / uPx);
  col -= fib * 0.04 * (1.0 - uNight * 0.7);
  col *= mix(0.9, 1.0, smoothstep(1.2, 0.3, length(uv - 0.5)));

  if (uWeave > 0.001) {
    float fromBottom = px.y;
    float edge = uBand * uWeave + (noise(vec2(px.x * 0.04 / uPx, 3.0)) - 0.5) * 12.0 * uPx;
    if (fromBottom > edge) {
      col *= 1.0 - 0.14 * smoothstep(edge + 26.0 * uPx, edge, fromBottom);
    } else {
      float c = 14.0 * uPx;
      vec2 cell = floor(px / c);
      vec2 f = fract(px / c);
      vec2 g = floor(cell / 6.0);
      float stripeRow = step(0.55, hash(vec2(g.y, 7.3)));
      float h = stripeRow > 0.5 ? hash(vec2(g.x, 1.7)) : hash(g + 3.1);
      vec3 base = h < 0.2 ? CLAY : (h < 0.4 ? OCHRE : (h < 0.6 ? INK : (h < 0.8 ? BONE : CREAM)));
      float over = mod(cell.x + cell.y, 2.0);
      float warp = smoothstep(0.0, 0.3, f.x) * smoothstep(1.0, 0.7, f.x);
      float weft = smoothstep(0.0, 0.3, f.y) * smoothstep(1.0, 0.7, f.y);
      float t = over > 0.5 ? warp : weft;
      vec3 wc = base * (0.6 + 0.4 * t) * (0.94 + 0.12 * hash(px * 0.5));
      col = mix(col, wc, smoothstep(edge, edge - 3.0 * uPx, fromBottom));
    }
  }
  gl_FragColor = vec4(col, 1.0);
}`

const threadVert = /* glsl */ `
attribute float aSide; attribute float aT;
varying float vSide; varying float vT; varying float vZ;
void main(){ vSide = aSide; vT = aT; vZ = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const threadFrag = /* glsl */ `
uniform vec3 uCol; uniform vec3 uDark; uniform float uLen; uniform float uPitch;
varying float vSide; varying float vT; varying float vZ;
void main(){
  float a = 1.0 - smoothstep(0.78, 1.0, abs(vSide));
  if (a < 0.25) discard;
  float round = sqrt(max(0.0, 1.0 - vSide * vSide));
  float spun = 0.5 + 0.5 * sin(vT * uLen / uPitch * 6.2831 + vSide * 2.4);
  vec3 c = mix(uDark, uCol, 0.5 + 0.5 * round);
  c *= 0.8 + 0.2 * spun;
  c *= 0.6 + 0.4 * (vZ / 60.0 * 0.5 + 0.5);
  gl_FragColor = vec4(c, a);
}`

let raf = 0
let teardown = () => {}

onMounted(() => {
  // The canvas lives outside Vue's tree so a client-only re-render can never swap it out from under three.js.
  const canvas = document.createElement('canvas')
  canvas.className = 'loom'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.prepend(canvas)
  let W = innerWidth
  let H = innerHeight
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  } catch (e) {
    console.warn('[loom] WebGL unavailable, using paper fallback', e)
    return // no WebGL: the page still has its CSS paper background
  }
  const dpr = Math.min(devicePixelRatio || 1, 2)
  renderer.setPixelRatio(dpr)
  renderer.setSize(W, H, false)

  const scene = new THREE.Scene()
  const cam = new THREE.OrthographicCamera(0, W, H, 0, -1000, 1000)

  // ── paper
  const bgMat = new THREE.ShaderMaterial({
    vertexShader: bgVert,
    fragmentShader: bgFrag,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uRes: { value: new THREE.Vector2(W * dpr, H * dpr) },
      uBg: { value: v3(PAPER) },
      uNight: { value: 0 },
      uWeave: { value: 0 },
      uBand: { value: 200 * dpr },
      uPx: { value: dpr }
    }
  })
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat)
  bg.frustumCulled = false
  bg.renderOrder = -10
  scene.add(bg)

  // ── threads
  const makeThread = () => {
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(N * 2 * 3)
    const side = new Float32Array(N * 2)
    const t = new Float32Array(N * 2)
    for (let i = 0; i < N; i++) {
      side[i * 2] = -1
      side[i * 2 + 1] = 1
      t[i * 2] = t[i * 2 + 1] = i / (N - 1)
    }
    const idx: number[] = []
    for (let i = 0; i < N - 1; i++) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSide', new THREE.BufferAttribute(side, 1))
    geo.setAttribute('aT', new THREE.BufferAttribute(t, 1))
    geo.setIndex(idx)
    const mat = new THREE.ShaderMaterial({
      vertexShader: threadVert,
      fragmentShader: threadFrag,
      transparent: true,
      depthTest: true,
      depthWrite: true,
      side: THREE.DoubleSide,
      uniforms: { uCol: { value: v3(INK) }, uDark: { value: v3(INK, 0.4) }, uLen: { value: H }, uPitch: { value: 6 } }
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.frustumCulled = false
    scene.add(mesh)
    return { geo, pos, mat, d: new Float32Array(N), v: new Float32Array(N), xs: new Float32Array(N), ys: new Float32Array(N) }
  }
  const threads = [makeThread(), makeThread()]

  // ── keyframes from the page
  type Anchor = { y: number; key: LoomKey }
  let anchors: Anchor[] = []
  const measure = () => {
    const a: Anchor[] = []
    document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
      const key = loomKeys[el.dataset.scene!]
      if (!key) return
      const r = el.getBoundingClientRect()
      const top = r.top + scrollY
      const [h0, h1] = (el.dataset.hold || '0.2,0.8').split(',').map(Number)
      a.push({ y: top + r.height * h0, key }, { y: top + r.height * h1, key })
    })
    a.sort((p, q) => p.y - q.y)
    anchors = a
  }
  const cur: LoomKey = { ...loomKeys.hero }
  const sample = (y: number) => {
    let a: LoomKey, b: LoomKey, t = 0
    if (!anchors.length) a = b = loomKeys.hero
    else if (y <= anchors[0].y) a = b = anchors[0].key
    else if (y >= anchors[anchors.length - 1].y) a = b = anchors[anchors.length - 1].key
    else {
      let i = 0
      while (anchors[i + 1].y < y) i++
      a = anchors[i].key
      b = anchors[i + 1].key
      t = smooth((y - anchors[i].y) / (anchors[i + 1].y - anchors[i].y))
    }
    for (const k of Object.keys(cur) as (keyof LoomKey)[]) cur[k] = lerp(a[k], b[k], t)
    if (W < 820) {
      cur.cx = cur.cx < 0.5 ? 0.04 : 0.96
      cur.amp = Math.min(cur.amp, 0.02)
      cur.w *= 0.6
    }
    return cur
  }

  // ── input
  let px = -999, py = -999, pvx = 0, lastPx = -999
  const onMove = (e: PointerEvent) => {
    px = e.clientX
    py = e.clientY
  }
  const onDown = (e: PointerEvent) => {
    px = e.clientX
    py = e.clientY
    pluck(3)
  }
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pointerdown', onDown, { passive: true })

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const pluck = (strength: number) => {
    if (reduce) return
    threads.forEach((th, k) => {
      for (let i = 1; i < N - 1; i++) th.v[i] += strength * Math.sin((Math.PI * i) / (N - 1)) * (k ? 1 : -1)
    })
  }
  loomBus.pluck = pluck

  // ── sizing
  const resize = () => {
    W = innerWidth
    H = innerHeight
    renderer.setSize(W, H, false)
    cam.left = 0
    cam.right = W
    cam.top = H
    cam.bottom = 0
    cam.updateProjectionMatrix()
    bgMat.uniforms.uRes.value.set(W * dpr, H * dpr)
    bgMat.uniforms.uBand.value = Math.min(H * 0.26, 220) * dpr
    threads.forEach((th) => (th.mat.uniforms.uLen.value = H))
    measure()
  }
  addEventListener('resize', resize)
  const ro = new ResizeObserver(measure)
  ro.observe(document.body)
  resize()
  ;(document as any).fonts?.ready?.then(measure)

  // ── theme variables for the DOM (so text flips with the page)
  const root = document.documentElement
  let lastNight = -1
  const setTheme = (n: number) => {
    if (Math.abs(n - lastNight) < 0.004) return
    lastNight = n
    const bgc = mix3(PAPER, NIGHT, n)
    // text flips at the midpoint instead of fading through grey-on-grey
    const fg = mix3(INK, PAPER, smooth(Math.min(1, Math.max(0, (n - 0.42) / 0.16))))
    const f2 = mix3(fg, bgc, 0.38)
    const ac = mix3(CLAY, OCHRE, n)
    const css = (c: number[]) => `rgb(${c.map(Math.round).join(',')})`
    root.style.setProperty('--bg', css(bgc))
    root.style.setProperty('--fg', css(fg))
    root.style.setProperty('--fg2', css(f2))
    root.style.setProperty('--accent', css(ac))
    root.style.setProperty('--rule', `rgba(${fg.map(Math.round).join(',')},0.24)`)
    root.style.setProperty('--night', String(n))
  }

  // ── frame
  const C2 = 0.42, REST = 0.0025, DAMP = 0.985
  let lastY = scrollY, svs = 0
  const TAU = Math.PI * 2
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const time = now / 1000
    const sy = scrollY
    svs = svs * 0.88 + (sy - lastY) * 0.12
    lastY = sy

    const k = sample(sy + H * 0.5)
    const tiew = tie.v * k.tie
    const sep = k.sep * (1 - pull.v * 0.94) * (1 - tiew)
    const amp = k.amp + pull.v * 0.02 + tiew * 0.012
    const freq = k.freq + tiew * 1.6

    // night
    const n = smooth(Math.min(1, Math.max(0, (k.night - 0.15) / 0.7)))
    setTheme(n)
    bgMat.uniforms.uBg.value.copy(v3(mix3(PAPER, NIGHT, n)))
    bgMat.uniforms.uNight.value = n

    // woven band rises as you reach the very end of the page
    const maxY = Math.max(1, document.documentElement.scrollHeight - H)
    const toEnd = (maxY - sy) / (H * 0.9)
    bgMat.uniforms.uWeave.value = smooth(Math.min(1, Math.max(0, 1 - toEnd)))

    pvx = pvx * 0.6 + (lastPx === -999 ? 0 : px - lastPx) * 0.4
    lastPx = px

    for (let ti = 0; ti < 2; ti++) {
      const th = threads[ti]
      const dir = ti === 0 ? -1 : 1
      const ph0 = ti === 0 ? 0 : Math.PI
      const col = ti === 0 ? mix3(CLAY, LAV, n) : mix3(ROSE, OCHRE, n)
      th.mat.uniforms.uCol.value.copy(v3(col))
      th.mat.uniforms.uDark.value.copy(v3(col, 0.4))
      th.mat.uniforms.uPitch.value = Math.max(3.5, k.w * 0.8)

      if (!reduce) {
        // pointer plucks
        if (px > -900) {
          for (let i = 1; i < N - 1; i++) {
            const dx = px - th.xs[i]
            const dy = py - th.ys[i]
            if (Math.abs(dx) < 46 && Math.abs(dy) < 70) th.v[i] += pvx * 0.1 * (1 - Math.abs(dy) / 70) * (1 - Math.abs(dx) / 46)
          }
        }
        // scrolling drags the yarn
        if (Math.abs(svs) > 0.5) for (let i = 1; i < N - 1; i++) th.v[i] += svs * 0.012 * Math.sin(i * 0.19 + ti * 2 + time * 3)
        // wave equation, fixed ends
        for (let i = 1; i < N - 1; i++) {
          const a = C2 * (th.d[i - 1] + th.d[i + 1] - 2 * th.d[i]) - REST * th.d[i]
          th.v[i] = Math.max(-30, Math.min(30, (th.v[i] + a) * DAMP))
        }
        for (let i = 1; i < N - 1; i++) th.d[i] += th.v[i]
      }

      const half = k.w / 2
      const p = th.pos
      for (let i = 0; i < N; i++) {
        const u = -0.05 + (1.1 * i) / (N - 1)
        const y = u * H
        const phase = TAU * freq * (y / 900) - sy * 0.0035 + ph0
        const idle = reduce ? 0 : Math.sin(time * 0.7 + i * 0.045 + ti * 2.1) * 1.4
        const x = (k.cx + dir * sep) * W + amp * W * Math.sin(phase) + th.d[i] + idle
        th.xs[i] = x
        th.ys[i] = y
        th.pos[i * 6 + 2] = th.pos[i * 6 + 5] = Math.cos(phase) * 60
        // temporarily store centre in the left vertex; right vertex filled below
        p[i * 6] = x
        p[i * 6 + 1] = H - y
      }
      for (let i = 0; i < N; i++) {
        const i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1)
        let tx = th.xs[i1] - th.xs[i0]
        let ty = -(th.ys[i1] - th.ys[i0]) // y flipped for world space
        const l = Math.hypot(tx, ty) || 1
        tx /= l
        ty /= l
        const nx = -ty * half, ny = tx * half
        const cx = th.xs[i], cy = H - th.ys[i]
        p[i * 6] = cx - nx
        p[i * 6 + 1] = cy - ny
        p[i * 6 + 3] = cx + nx
        p[i * 6 + 4] = cy + ny
      }
      th.geo.attributes.position.needsUpdate = true
    }

    renderer.render(scene, cam)
  }
  raf = requestAnimationFrame(tick)

  teardown = () => {
    cancelAnimationFrame(raf)
    removeEventListener('resize', resize)
    removeEventListener('pointermove', onMove)
    removeEventListener('pointerdown', onDown)
    ro.disconnect()
    delete loomBus.pluck
    threads.forEach((t) => { t.geo.dispose(); t.mat.dispose() })
    bgMat.dispose()
    renderer.dispose()
    canvas.remove()
  }
})

onBeforeUnmount(() => teardown())
</script>
