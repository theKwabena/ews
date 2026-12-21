import { soundtrack } from '~~/shared/soundtrack'

/**
 * Two-song soundtrack. Songs are routed through Web Audio gain nodes so fades work everywhere
 * (iOS ignores <audio>.volume). Nothing makes a sound until unlock() runs inside a tap.
 */
type Chan = { el: HTMLAudioElement; gain: GainNode; started: boolean; vol: number; start: number; stopT?: ReturnType<typeof setTimeout> }

export const sound = reactive({ ready: false, unlocked: false, on: true, current: 0 })
let ctx: AudioContext | null = null
let chans: Chan[] = []

const sameOrigin = (src: string) => { try { return new URL(src, location.href).origin === location.origin } catch { return true } }

/** create the players early so the files start loading; safe before any tap */
export function prepareSound() {
  if (ctx || typeof window === 'undefined') return
  const songs = soundtrack.songs.filter((s) => s.src)
  if (!songs.length) return
  const AC = window.AudioContext || (window as any).webkitAudioContext
  if (!AC) return
  ctx = new AC()
  chans = songs.map((s) => {
    const el = new Audio()
    if (!sameOrigin(s.src)) el.crossOrigin = 'anonymous'
    el.src = s.src
    el.loop = true
    el.preload = 'auto'
    ;(el as any).playsInline = true
    const gain = ctx!.createGain()
    gain.gain.value = 0
    ctx!.createMediaElementSource(el).connect(gain).connect(ctx!.destination)
    return { el, gain, started: false, vol: s.volume, start: s.start }
  })
  sound.ready = true
  document.addEventListener('visibilitychange', onVis)
}

function ramp(c: Chan, to: number, secs = soundtrack.fade) {
  if (!ctx) return
  const g = c.gain.gain, now = ctx.currentTime
  g.cancelScheduledValues(now)
  g.setValueAtTime(g.value, now)
  g.linearRampToValueAtTime(to, now + secs)
}
function startChan(c: Chan) {
  clearTimeout(c.stopT)
  if (!c.started) {
    c.started = true
    const seek = () => { try { c.el.currentTime = c.start } catch {} }
    if (c.el.readyState >= 1) seek()
    else c.el.addEventListener('loadedmetadata', seek, { once: true })
  }
  c.el.play().catch(() => retryOnGesture())
  ramp(c, c.vol)
}

/* phones only allow sound from a finished tap; if play() was refused, try again on the next one */
let retrying = false
const GESTURES = ['click', 'touchend', 'keydown'] as const
function retryOnGesture() {
  if (retrying) return
  retrying = true
  const go = () => {
    GESTURES.forEach((e) => removeEventListener(e, go, true))
    retrying = false
    if (!sound.on || !ctx) return
    ctx.resume().catch(() => {})
    const c = chans[sound.current]
    if (c) c.el.play().then(() => ramp(c, c.vol)).catch(() => retryOnGesture())
  }
  GESTURES.forEach((e) => addEventListener(e, go, { capture: true, passive: true }))
}
function stopChan(c: Chan, secs = soundtrack.fade) {
  ramp(c, 0, secs)
  clearTimeout(c.stopT)
  c.stopT = setTimeout(() => c.el.pause(), secs * 1000 + 80)
}

/** call from inside a tap / click / key handler */
export function unlockSound() {
  prepareSound()
  if (!ctx || sound.unlocked) return
  // iOS: play through the silent switch like a music app would (Safari 17+)
  try { const as = (navigator as any).audioSession; if (as) as.type = 'playback' } catch {}
  ctx.resume().catch(() => {})
  sound.unlocked = true
  if (sound.on) startChan(chans[sound.current])
}

/** which song should be playing (0 or 1) */
export function selectSong(i: number) {
  i = Math.max(0, Math.min(chans.length - 1, i))
  if (i === sound.current) return
  const prev = chans[sound.current]
  sound.current = i
  if (!sound.unlocked || !sound.on) return
  if (prev) stopChan(prev)
  startChan(chans[i])
}

export function toggleSound() {
  sound.on = !sound.on
  if (!sound.unlocked) return
  if (sound.on) { ctx?.resume(); startChan(chans[sound.current]) }
  else chans.forEach((c) => stopChan(c, 0.6))
}

function onVis() {
  if (!sound.unlocked || !sound.on) return
  if (document.hidden) chans.forEach((c) => stopChan(c, 0.3))
  else { ctx?.resume(); startChan(chans[sound.current]) }
}

if (import.meta.dev && typeof window !== 'undefined') (window as any).__snd = { sound, chans: () => chans.map((c) => ({ paused: c.el.paused, t: Math.round(c.el.currentTime * 10) / 10, gain: Math.round(c.gain.gain.value * 100) / 100 })), ctx: () => ctx?.state }
