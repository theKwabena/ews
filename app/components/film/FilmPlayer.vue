<template>
  <div
    ref="root"
    class="xp"
    :class="{ playing: phase === 'play', holding: holding && phase === 'play' }"
    @pointerdown="onDown"
    @pointerup="onUp"
    @pointercancel="onUp"
    @pointermove="onMove"
    @contextmenu.prevent
  >
    <canvas ref="cv" class="xp-cv" aria-label="Our story, animated with stick figures" />

    <!-- start -->
    <section v-if="phase === 'start'" class="xp-card" aria-labelledby="xp-h">
      <p class="mono xp-kick">An experience · about 3 minutes</p>
      <h1 id="xp-h" class="xp-names">Emma <i>&amp;</i> Suabi</h1>
      <p class="xp-lead">
        Our story, as a little film. <b>Headphones on, phone down, and give it your whole attention.</b>
        There is one part where we need your hands.
      </p>

      <label class="xp-field">
        <span class="mono">Your name (we'll say hello at the end)</span>
        <input v-model.trim="name" type="text" maxlength="28" autocomplete="given-name" placeholder="e.g. Auntie Akos" />
      </label>

      <div class="xp-toggles">
        <button class="xp-tg" :class="{ on: headphones }" :aria-pressed="headphones" @click="headphones = !headphones">
          <i /><span><b>Headphones</b><small>3D sound that moves with us</small></span>
        </button>
        <button v-if="canVibrate" class="xp-tg" :class="{ on: haptics }" :aria-pressed="haptics" @click="haptics = !haptics">
          <i /><span><b>Vibrations</b><small>Feel the beat in your hand</small></span>
        </button>
        <button class="xp-tg" :class="{ on: assist }" :aria-pressed="assist" @click="assist = !assist">
          <i /><span><b>Hold for me</b><small>If holding the screen is hard</small></span>
        </button>
      </div>

      <button class="btn solid xp-go" @click="begin">Begin &nbsp;▶</button>
      <p class="mono xp-fine"><a href="/">← Back to the invitation</a></p>
    </section>

    <!-- loading -->
    <section v-if="phase === 'loading'" class="xp-card xp-mid">
      <p class="mono xp-kick">{{ loadingText }}</p>
      <div class="xp-bar"><i :style="{ transform: `scaleX(${progress})` }" /></div>
    </section>

    <!-- hud -->
    <template v-if="phase === 'play' || phase === 'paused'">
      <div class="xp-top mono">
        <span v-if="placeholder" class="xp-pill">preview score</span>
        <button class="xp-link" @click="finish">Skip →</button>
      </div>
      <div class="xp-prog"><i :style="{ transform: `scaleX(${pct})` }" /></div>
    </template>

    <!-- the hold prompt -->
    <div v-if="phase === 'play' && holdWindow" class="xp-hold" :class="{ on: holding || assist }">
      <div class="xp-ring"><i /><i /><i /></div>
      <p class="mono">{{ holding || assist ? 'keep holding' : 'press and hold anywhere' }}</p>
    </div>
    <div v-if="phase === 'play' && holding" class="xp-touch" :style="{ left: ring.x + 'px', top: ring.y + 'px' }"><i /><i /></div>

    <!-- paused (they looked away) -->
    <section v-if="phase === 'paused'" class="xp-card xp-mid xp-dim" @click="resume">
      <h2 class="xp-names small">We'll wait for you.</h2>
      <p class="xp-lead">Tap when you're ready.</p>
    </section>

    <!-- scrub (for tuning the timings, no sound) -->
    <div v-if="scrub" class="xp-scrub mono">
      <span>{{ scrubT.toFixed(1) }}s</span>
      <input v-model.number="scrubT" type="range" min="0" :max="film.duration" step="0.1" aria-label="Scrub the film" />
      <span>{{ sceneName }}</span>
    </div>

    <!-- the end -->
    <section v-if="phase === 'end'" class="xp-end">
      <p class="mono xp-kick">9 January 2027 · Sandema</p>
      <h2 class="xp-names">{{ name ? `${name}, ` : '' }}come and be there.</h2>
      <div class="xp-acts">
        <a class="btn solid" href="/#rsvp">RSVP</a>
        <button class="btn" @click="again">Watch again</button>
        <a class="btn" href="/">The invitation</a>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { film } from '~~/shared/film'
import { createScore, type Score } from '~/utils/score'
import { drawFrame, COL, mixHex, A, S, type Frame } from '~/utils/stickfilm'

const route = useRoute()
const scrub = route.query.scrub !== undefined
const phase = ref<'start' | 'loading' | 'play' | 'paused' | 'end'>(scrub ? 'play' : 'start')
const name = ref(String(route.query.to ?? '').slice(0, 28))
const headphones = ref(false)
const haptics = ref(true)
const assist = ref(false)
const canVibrate = ref(false)
const placeholder = ref(false)
const progress = ref(0)
const loadingText = ref('Tuning the piano…')
const pct = ref(0)
const holdWindow = ref(false)
const holding = ref(false)
const ring = reactive({ x: 0, y: 0 })
const scrubT = ref(Number(route.query.t ?? 0))
const sceneName = computed(() => film.scenes.find((s) => scrubT.value >= s.from && scrubT.value < s.to)?.id ?? 'end')

const root = ref<HTMLElement>()
const cv = ref<HTMLCanvasElement>()
let g: CanvasRenderingContext2D
let score: Score | null = null
let raf = 0
let last = 0
let W = 0
let H = 0
let wake: any = null
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

// ── world state, advanced every frame ───────────────────────────────────────────────
const f: Frame = {
  c: null as any, W: 0, H: 0, u: 1, t: 0, beat: 0, kick: 0, piano: 0, bass: 0, vox: 0, night: 0, dawn: 0, close: 0,
  walk: 0, moving: 0, holding: false, name: '', reduced, bg: COL.day, ink: COL.ink, fill: '#fdfaff', rule: '#ddd'
}
let close = 0
let lastClose = 0
let lastBeat = -1
let cue = 0
let ducked = false
let metTogether = false
const sc = (id: string) => film.scenes.find((s) => s.id === id)!

function buzz(p: number | number[]) {
  if (haptics.value && canVibrate.value && phase.value === 'play') navigator.vibrate?.(p as any)
}

function resize() {
  if (!cv.value) return
  W = innerWidth
  H = innerHeight
  let d = Math.min(devicePixelRatio || 1, 2)
  if (W * H * d * d > 2.6e6) d = Math.sqrt(2.6e6 / (W * H))
  cv.value.width = Math.round(W * d)
  cv.value.height = Math.round(H * d)
  cv.value.style.width = W + 'px'
  cv.value.style.height = H + 'px'
  g = cv.value.getContext('2d')!
  g.setTransform(d, 0, 0, d, 0, 0)
  f.c = g
  f.W = W
  f.H = H
  f.u = Math.min(1.35, Math.max(0.5, Math.min(W / 1050, H / 700)))
}

function advance(t: number, dt: number, scrubbing: boolean) {
  const h = film.hold
  const beat = (t - film.beatOffset) * (film.bpm / 60)
  const fr = beat - Math.floor(beat)
  const gate = t >= film.enter.drums ? 1 : t >= film.enter.bass ? 0.3 : 0.1
  f.t = t
  f.beat = beat
  f.kick = Math.exp(-fr * 7) * (Math.floor(beat) % 2 === 0 ? 1 : 0.4) * gate

  const lv = !scrubbing && score ? score.levels() : null
  const au = (k: 'piano' | 'bass' | 'vocals', from: number) => (t >= from ? 0.4 + 0.25 * Math.sin(t * 3 + from) + f.kick * 0.2 : 0)
  f.piano = lv ? lv.piano : au('piano', film.enter.piano)
  f.bass = lv ? lv.bass : au('bass', film.enter.bass)
  f.vox = lv ? lv.vocals : au('vocals', film.enter.vocals)

  // day → night (graduation) → dawn (the chorus) → day
  const grad = sc('grad'), chorus = sc('chorus'), wed = sc('wedding')
  f.night = S(A(t, grad.from + 8, grad.from + 20)) * (1 - S(A(t, chorus.from, chorus.from + 10)))
  f.dawn = S(A(t, chorus.from + 2, chorus.from + 14)) * (1 - S(A(t, wed.from, wed.from + 8)))
  const day = mixHex(COL.day, COL.dawn, f.dawn * 0.9)
  f.bg = mixHex(day, COL.night, f.night)
  f.ink = mixHex(COL.ink, COL.inkNight, S(f.night))
  f.fill = mixHex('#fdfaff', '#2a1745', f.night)
  f.rule = mixHex(f.bg, f.ink, 0.1)

  // the hold-to-reunite mechanic
  f.holding = holding.value || assist.value
  if (t < h.from) close = 0
  else if (t >= h.to) close = 1
  else if (scrubbing) close = A(t, h.from, h.to - 4)
  else {
    const span = h.to - h.from
    close += f.holding ? dt / (span * 0.6) : -dt / (span * 2.4)
    close = Math.min(1, Math.max(0, close))
    close = Math.max(close, S(A(t, h.to - 7, h.to - 0.5))) // however they hold, we meet in the end
  }
  f.close = close
  const v = scrubbing ? (close > 0 && close < 0.985 ? 1 : 0) : (close - lastClose) / Math.max(dt, 1e-3) > 0.004 ? 1 : 0
  lastClose = close
  f.moving += (v - f.moving) * Math.min(1, dt * 7)
  f.walk = scrubbing ? t * 6 : f.walk + dt * f.moving * 7
  f.name = name.value

  const inWindow = t >= h.from - 1.5 && t < h.to
  holdWindow.value = inWindow && close < 0.985

  if (!scrubbing && score) {
    const wantDuck = t >= h.from && t < h.to && !f.holding && close < 0.985
    if (wantDuck !== ducked) {
      ducked = wantDuck
      score.duck(wantDuck)
    }
    score.setSpace(close)

    // vibrations
    const bi = Math.floor(beat)
    if (bi !== lastBeat) {
      lastBeat = bi
      if (t >= h.from && t < h.to && f.holding && close < 0.985) buzz([14, 60, 20])
      else if (t >= film.enter.drums && t < h.from && bi % 2 === 0) buzz(9)
      else if (t >= h.to && t < wed.from && bi % 2 === 0) buzz(12)
    }
    while (cue < film.haptics.length && t >= film.haptics[cue].t) buzz([...film.haptics[cue++].pattern])
    if (close >= 0.985 && !metTogether) {
      metTogether = true
      buzz([70, 40, 70, 40, 220])
    }
  }
}

function render() {
  drawFrame(f)
}

function tick(now: number) {
  raf = requestAnimationFrame(tick)
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
  last = now
  if (scrub) {
    advance(scrubT.value, dt, true)
    render()
    return
  }
  if (phase.value !== 'play' || !score) return
  const t = score.time()
  advance(t, dt, false)
  render()
  pct.value = Math.min(1, t / film.duration)
  if (t >= film.duration - 0.05) finish()
}

// ── input ───────────────────────────────────────────────────────────────────────────
const interactive = (e: Event) => !!(e.target as HTMLElement).closest('button,a,input,label')
function onDown(e: PointerEvent) {
  if (phase.value !== 'play' || interactive(e)) return
  ring.x = e.clientX
  ring.y = e.clientY
  holding.value = true
  try { root.value?.setPointerCapture(e.pointerId) } catch {}
}
function onUp() { holding.value = false }
function onMove(e: PointerEvent) {
  if (holding.value) { ring.x = e.clientX; ring.y = e.clientY }
}
function key(e: KeyboardEvent) {
  if (e.code !== 'Space' || phase.value !== 'play') return
  if ((e.target as HTMLElement)?.tagName === 'INPUT') return
  e.preventDefault()
  holding.value = e.type === 'keydown'
}

// ── lifecycle of the film ───────────────────────────────────────────────────────────
async function begin() {
  if (phase.value !== 'start') return
  phase.value = 'loading'
  // everything that needs the tap gesture first
  score = createScore(headphones.value)
  score.resume()
  try { await root.value?.requestFullscreen?.({ navigationUI: 'hide' } as any) } catch {}
  try { (screen.orientation as any)?.lock?.('landscape').catch(() => {}) } catch {}
  try { wake = await (navigator as any).wakeLock?.request('screen') } catch {}
  loadingText.value = 'Warming up the loom…'
  await Promise.all([
    document.fonts.load('48px Kelythia'),
    document.fonts.load('italic 500 28px "Cormorant Garamond"'),
    document.fonts.load('500 14px "DM Mono"')
  ]).catch(() => {})
  loadingText.value = 'Tuning the piano…'
  const info = await score.load((p) => (progress.value = p))
  placeholder.value = info.placeholder.length > 0
  resize()
  close = lastClose = 0
  lastBeat = -1
  cue = 0
  ducked = false
  metTogether = false
  f.walk = 0
  score.start()
  phase.value = 'play'
}

function finish() {
  if (phase.value === 'end') return
  phase.value = 'end'
  holding.value = false
  holdWindow.value = false
  f.t = film.duration
  score?.suspend()
  releaseWake()
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
}
const again = () => (location.href = '/experience' + (name.value ? `?to=${encodeURIComponent(name.value)}` : ''))

function resume() {
  if (phase.value !== 'paused') return
  score?.resume()
  phase.value = 'play'
  ;(navigator as any).wakeLock?.request('screen').then((w: any) => (wake = w)).catch(() => {})
}
function releaseWake() {
  try { wake?.release?.() } catch {}
  wake = null
}
// looking away pauses the film (the audio clock freezes with it)
function vis() {
  if (document.hidden && phase.value === 'play') {
    score?.suspend()
    holding.value = false
    phase.value = 'paused'
  }
}

onMounted(() => {
  canVibrate.value = 'vibrate' in navigator
  resize()
  addEventListener('resize', resize)
  addEventListener('keydown', key)
  addEventListener('keyup', key)
  document.addEventListener('visibilitychange', vis)
  last = performance.now()
  if (scrub || phase.value === 'start') {
    // idle preview behind the start card: the opening scene, drifting
    document.fonts.load('48px Kelythia').catch(() => {})
  }
  raf = requestAnimationFrame(tick)
  if (!scrub) idle()
})

// behind the start card: a quiet, slow preview of the first frame
let idleRaf = 0
function idle() {
  const loop = (now: number) => {
    idleRaf = requestAnimationFrame(loop)
    if (phase.value !== 'start' && phase.value !== 'loading') return
    advance(1.5 + Math.sin(now / 2500) * 0.4 + 3, 0.016, true)
    render()
  }
  idleRaf = requestAnimationFrame(loop)
}

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  cancelAnimationFrame(idleRaf)
  removeEventListener('resize', resize)
  removeEventListener('keydown', key)
  removeEventListener('keyup', key)
  document.removeEventListener('visibilitychange', vis)
  releaseWake()
  score?.close()
})
</script>

<style scoped>
.xp { position: fixed; inset: 0; overflow: hidden; background: #f3edf9; color: var(--ink, #2b1745); touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.xp-cv { position: absolute; inset: 0; display: block; }
.xp-card { position: absolute; inset: 0; margin: auto; width: min(560px, 92vw); height: max-content; max-height: 94vh; overflow: auto; padding: clamp(1.4rem, 4vw, 2.4rem); background: rgba(251, 248, 255, 0.93); border: 1.5px solid #2b1745; box-shadow: 8px 8px 0 #c9b6e8; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.xp-card.xp-mid { text-align: center; }
.xp-dim { background: rgba(27, 14, 44, 0.9); color: #eadffb; border-color: #eadffb; box-shadow: none; cursor: pointer; }
.xp-kick { color: #6b3aa0; font-size: 0.68rem; }
.xp-names { font-family: var(--names); font-weight: 400; font-size: clamp(3.4rem, 12vw, 5.4rem); line-height: 1.3; margin: 0.4rem 0 0.6rem; }
.xp-names i { font-family: var(--serif); font-style: italic; font-weight: 600; font-size: 0.5em; color: #6b3aa0; padding: 0 0.1em; }
.xp-names.small { font-size: clamp(2.6rem, 9vw, 4rem); }
.xp-lead { font-size: 1.12rem; line-height: 1.45; }
.xp-lead b { font-weight: 600; }
.xp-field { display: grid; gap: 0.4rem; margin: 1.3rem 0 1rem; }
.xp-field span { font-size: 0.62rem; color: #66567f; }
.xp-field input { font: inherit; font-size: 1.1rem; padding: 0.7rem 0.8rem; border: 1.5px solid #2b1745; background: #fff; color: #2b1745; border-radius: 0; user-select: text; -webkit-user-select: text; }
.xp-toggles { display: grid; gap: 0.5rem; margin-bottom: 1.3rem; }
.xp-tg { display: flex; gap: 0.8rem; align-items: center; text-align: left; padding: 0.65rem 0.8rem; border: 1.5px solid rgba(43, 23, 69, 0.35); background: transparent; transition: 0.2s; }
.xp-tg i { width: 1.15rem; height: 1.15rem; border: 1.5px solid #2b1745; flex: none; position: relative; }
.xp-tg.on { border-color: #2b1745; background: #fff; }
.xp-tg.on i { background: #6b3aa0; }
.xp-tg.on i::after { content: ''; position: absolute; left: 4px; top: 0; width: 5px; height: 10px; border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(40deg); }
.xp-tg span { display: grid; line-height: 1.25; }
.xp-tg b { font-weight: 600; font-size: 1.02rem; }
.xp-tg small { font-size: 0.86rem; color: #66567f; }
.xp-go { width: 100%; justify-content: center; }
.xp-fine { margin-top: 1rem; text-align: center; font-size: 0.64rem; }
.xp-fine a { border-bottom: 1px solid currentColor; }
.xp-bar { height: 3px; background: rgba(43, 23, 69, 0.15); margin-top: 1.2rem; }
.xp-bar i { display: block; height: 100%; background: #6b3aa0; transform-origin: left; transition: transform 0.3s; }
.xp-top { position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: flex-end; align-items: center; gap: 1rem; padding: 0.9rem 1.1rem; font-size: 0.66rem; z-index: 5; }
.xp-pill { padding: 0.25rem 0.6rem; border: 1px solid currentColor; opacity: 0.65; }
.xp-link { font: inherit; letter-spacing: 0.16em; text-transform: uppercase; padding: 0.45rem 0.7rem; opacity: 0.6; }
.xp-link:hover { opacity: 1; }
.xp-prog { position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: rgba(107, 58, 160, 0.14); }
.xp-prog i { display: block; height: 100%; background: linear-gradient(90deg, #f58fb5, #6b3aa0); transform-origin: left; }
.xp-hold { position: absolute; left: 50%; top: 8%; transform: translateX(-50%); display: grid; justify-items: center; gap: 0.7rem; pointer-events: none; z-index: 4; animation: xpin 0.6s both; }
.xp-hold p { font-size: 0.7rem; padding: 0.35rem 0.8rem; background: rgba(251, 248, 255, 0.85); color: #2b1745; border: 1px solid #2b1745; white-space: nowrap; }
.xp-ring { position: relative; width: 74px; height: 74px; }
.xp-ring i { position: absolute; inset: 0; border: 2px solid #e0679f; border-radius: 50%; animation: xpring 2.2s infinite; }
.xp-ring i:nth-child(2) { animation-delay: 0.7s; }
.xp-ring i:nth-child(3) { animation-delay: 1.4s; }
.xp-hold.on .xp-ring i { border-color: #6b3aa0; animation-duration: 1.1s; }
.xp-touch { position: absolute; width: 0; height: 0; z-index: 6; pointer-events: none; }
.xp-touch i { position: absolute; left: -46px; top: -46px; width: 92px; height: 92px; border-radius: 50%; border: 2px solid #f58fb5; animation: xpring 1.1s infinite; }
.xp-touch i:nth-child(2) { animation-delay: 0.55s; }
@keyframes xpring { 0% { transform: scale(0.45); opacity: 0.9; } 100% { transform: scale(1.5); opacity: 0; } }
@keyframes xpin { from { opacity: 0; transform: translate(-50%, 12px); } }
.xp-scrub { position: absolute; left: 1rem; right: 1rem; bottom: 1rem; display: flex; gap: 1rem; align-items: center; z-index: 9; background: rgba(251, 248, 255, 0.92); padding: 0.6rem 0.9rem; border: 1px solid #2b1745; font-size: 0.7rem; }
.xp-scrub input { flex: 1; accent-color: #6b3aa0; }
.xp-end { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; text-align: center; gap: 1rem; padding: 2rem; background: rgba(243, 237, 249, 0.93); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); animation: xpend 1.2s 0.4s both; }
.xp-end .xp-names { margin: 0; max-width: 12em; }
.xp-end .xp-kick { margin-bottom: 0.8rem; }
.xp-acts { display: flex; gap: 0.7rem; flex-wrap: wrap; justify-content: center; }
@keyframes xpend { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .xp-ring i, .xp-touch i { animation: none; opacity: 0.6; } }
</style>
