import { film } from '~~/shared/film'

/**
 * The score: four stems (piano, bass, drums, vocals) on ONE audio clock.
 *  - every stem is its own source + gain, so they can fade in on cue (scheduled on the audio clock, sample-accurate)
 *  - each stem sits at its own position in 3D (HRTF) for headphones, or barely off-centre for speakers
 *  - a low-pass "duck" muffles the whole mix when the guest lets go during the chorus
 *  - missing stem files are replaced by a synthesized placeholder rendered offline, so the film always plays
 */
export type StemName = 'piano' | 'bass' | 'drums' | 'vocals'
export const STEM_NAMES: StemName[] = ['piano', 'bass', 'drums', 'vocals']

const mtof = (n: number) => 440 * Math.pow(2, (n - 69) / 12)
const CHORDS = [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65]]
const ROOTS = [36, 31, 33, 29]

/**
 * A rough placeholder stem: ONE 4-bar loop (the chord cycle), played looped.
 * Rendering the whole 3-minute film offline took Chrome minutes (thousands of nodes per stem), which hung the loader.
 * Entry timing doesn't need it: each stem fades in on its own gain. Replace with real Demucs stems.
 */
async function synthStem(name: StemName): Promise<AudioBuffer> {
  const sr = 22050
  const beat = 60 / film.bpm
  const bar = beat * 4
  const loopLen = bar * 4
  const tail = 3 // let notes ring past the loop end, then fold that tail back onto the start
  const dur = loopLen
  const first = 0
  const oc = new OfflineAudioContext(2, Math.ceil((loopLen + tail) * sr), sr)
  const bus = oc.createGain()
  bus.connect(oc.destination)

  const noise = oc.createBuffer(1, sr, sr)
  const nd = noise.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1

  const env = (g: GainNode, t: number, atk: number, peak: number, dec: number) => {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(peak, t + atk)
    g.gain.exponentialRampToValueAtTime(0.0001, t + atk + dec)
  }
  const osc = (type: OscillatorType, f: number, t: number, len: number, dest: AudioNode) => {
    const o = oc.createOscillator()
    o.type = type
    o.frequency.value = f
    o.connect(dest)
    o.start(t)
    o.stop(t + len)
    return o
  }

  if (name === 'piano') {
    const pat = [0, 1, 2, 1, 0, 1, 2, 1]
    const voice = (t: number, f: number, peak: number, dec: number) => {
      const g = oc.createGain()
      g.connect(bus)
      env(g, t, 0.006, peak, dec)
      osc('triangle', f, t, dec + 0.2, g)
      const h = oc.createGain()
      h.gain.value = 0.28
      h.connect(g)
      osc('sine', f * 2, t, dec + 0.2, h)
    }
    for (let t = first; t < dur; t += beat / 2) {
      const step = Math.round((t % bar) / (beat / 2)) % 8
      const chord = CHORDS[Math.floor(t / bar + 1e-6) % 4]
      voice(t, mtof(chord[pat[step]] + 12), 0.2, 1.6)
      if (step === 0 || step === 4) chord.forEach((n) => voice(t, mtof(n - 12), 0.08, 2.2))
    }
  }

  if (name === 'bass') {
    for (let t = first; t < dur; t += bar) {
      const root = ROOTS[Math.floor(t / bar + 1e-6) % 4]
      ;[0, 2, 2.75].forEach((b, i) => {
        const tt = t + b * beat
        if (tt >= dur) return
        const len = i === 2 ? 0.3 : 0.75
        const g = oc.createGain()
        const lp = oc.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 240
        g.connect(bus)
        lp.connect(g)
        env(g, tt, 0.012, i === 0 ? 0.6 : 0.42, len)
        osc('sine', mtof(root), tt, len + 0.2, g)
        osc('sawtooth', mtof(root), tt, len + 0.2, lp)
      })
    }
  }

  if (name === 'drums') {
    const hit = (t: number, kind: 'k' | 's' | 'h' | 'o') => {
      if (kind === 'k') {
        const g = oc.createGain()
        g.connect(bus)
        env(g, t, 0.003, 0.95, 0.32)
        const o = osc('sine', 150, t, 0.4, g)
        o.frequency.setValueAtTime(150, t)
        o.frequency.exponentialRampToValueAtTime(44, t + 0.13)
      } else {
        const src = oc.createBufferSource()
        src.buffer = noise
        const f = oc.createBiquadFilter()
        f.type = kind === 's' ? 'bandpass' : 'highpass'
        f.frequency.value = kind === 's' ? 1900 : 7500
        const g = oc.createGain()
        src.connect(f)
        f.connect(g)
        g.connect(bus)
        env(g, t, 0.002, kind === 's' ? 0.45 : kind === 'o' ? 0.14 : 0.1, kind === 's' ? 0.17 : kind === 'o' ? 0.2 : 0.04)
        src.start(t)
        src.stop(t + 0.35)
        if (kind === 's') {
          const g2 = oc.createGain()
          g2.connect(bus)
          env(g2, t, 0.002, 0.25, 0.09)
          osc('triangle', 190, t, 0.2, g2)
        }
      }
    }
    for (let t = first; t < dur; t += bar) {
      ;[0, 2].forEach((b) => hit(t + b * beat, 'k'))
      ;[1, 3].forEach((b) => hit(t + b * beat, 's'))
      for (let i = 0; i < 8; i++) hit(t + (i * beat) / 2, i === 7 ? 'o' : 'h')
    }
  }

  if (name === 'vocals') {
    const mel = [76, 74, 72, 74]
    const len = beat * 2
    for (let t = first; t < dur; t += len) {
      const n = mel[Math.round(t / len) % 4]
      const g = oc.createGain()
      const lp = oc.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 2800
      lp.connect(g)
      g.connect(bus)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.22, t + 0.1)
      g.gain.setValueAtTime(0.22, t + len - 0.2)
      g.gain.linearRampToValueAtTime(0.0001, t + len)
      const o = osc('sine', mtof(n), t, len + 0.05, lp)
      const lfo = osc('sine', 5.5, t, len + 0.05, (() => { const lg = oc.createGain(); lg.gain.value = 6; lg.connect(o.frequency); return lg })())
      void lfo
      osc('sine', mtof(n) * 2, t, len + 0.05, (() => { const hg = oc.createGain(); hg.gain.value = 0.25; hg.connect(lp); return hg })())
    }
  }

  const out = await oc.startRendering()
  // fold the ringing tail onto the start so the loop is seamless
  const n = Math.ceil(loopLen * sr)
  const loop = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr })
  for (let ch = 0; ch < 2; ch++) {
    const src = out.getChannelData(ch)
    const dst = loop.getChannelData(ch)
    dst.set(src.subarray(0, n))
    for (let i = n; i < src.length; i++) dst[i - n] += src[i]
  }
  return loop
}

export function createScore(headphones: boolean) {
  const AC = window.AudioContext || (window as any).webkitAudioContext
  const ctx: AudioContext = new AC()

  // chain: stems -> lowpass (the duck) -> duck gain -> master (fade out) -> compressor -> speakers
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 20000
  lp.Q.value = 0.7
  const duckGain = ctx.createGain()
  const master = ctx.createGain()
  const comp = ctx.createDynamicsCompressor()
  lp.connect(duckGain)
  duckGain.connect(master)
  master.connect(comp)
  comp.connect(ctx.destination)

  type Stem = { gain: GainNode; pan: PannerNode; an: AnalyserNode; buf?: AudioBuffer; real: boolean; data: Uint8Array<ArrayBuffer> }
  const stems = {} as Record<StemName, Stem>
  for (const n of STEM_NAMES) {
    const gain = ctx.createGain()
    gain.gain.value = 0
    const pan = ctx.createPanner()
    pan.panningModel = headphones ? 'HRTF' : 'equalpower'
    pan.distanceModel = 'linear'
    pan.rolloffFactor = 0
    const an = ctx.createAnalyser()
    an.fftSize = 512
    gain.connect(pan)
    gain.connect(an)
    pan.connect(lp)
    stems[n] = { gain, pan, an, real: false, data: new Uint8Array(new ArrayBuffer(an.fftSize)) }
  }

  const setPos = (p: PannerNode, x: number, y: number, z: number) => {
    if (p.positionX) {
      const t = ctx.currentTime
      p.positionX.setTargetAtTime(x, t, 0.12)
      p.positionY.setTargetAtTime(y, t, 0.12)
      p.positionZ.setTargetAtTime(z, t, 0.12)
    } else (p as any).setPosition(x, y, z)
  }

  /** closeness 0 (far apart) -> 1 (together): the instruments drift to the centre as the two meet */
  function setSpace(close: number) {
    const spread = headphones ? 2.4 : 0.3
    const k = 1 - close
    setPos(stems.piano.pan, -spread * k, 0.2, -1.2)
    setPos(stems.bass.pan, spread * k, -0.2, -1.2)
    setPos(stems.drums.pan, 0, 0, -2.4 + 1.2 * close)
    setPos(stems.vocals.pan, 0, 0.1, -0.8)
  }
  setSpace(0)

  async function tryReal(url: string): Promise<AudioBuffer | null> {
    try {
      const r = await fetch(url)
      if (!r.ok) return null
      if ((r.headers.get('content-type') || '').includes('text/html')) return null
      return await ctx.decodeAudioData(await r.arrayBuffer())
    } catch {
      return null
    }
  }

  async function load(onProgress: (p: number) => void) {
    let done = 0
    const placeholder: StemName[] = []
    await Promise.all(
      STEM_NAMES.map(async (n) => {
        let buf = await tryReal(film.stems[n])
        if (buf) stems[n].real = true
        else {
          placeholder.push(n)
          buf = await synthStem(n)
        }
        stems[n].buf = buf
        onProgress(++done / STEM_NAMES.length)
      })
    )
    return { placeholder }
  }

  let t0 = 0
  let started = false
  function start() {
    const now = ctx.currentTime
    t0 = now + 0.2
    started = true
    for (const n of STEM_NAMES) {
      const s = stems[n]
      const src = ctx.createBufferSource()
      src.buffer = s.buf!
      src.connect(s.gain)
      if (s.real) src.start(t0, film.startAt)
      else {
        // placeholder loops stay on the same bar grid as the film
        src.loop = true
        src.start(t0, film.startAt % s.buf!.duration)
      }
      const e = film.enter[n]
      s.gain.gain.cancelScheduledValues(0)
      if (e <= 0) s.gain.gain.setValueAtTime(1, t0)
      else {
        s.gain.gain.setValueAtTime(0, t0 + e - 0.05)
        s.gain.gain.linearRampToValueAtTime(1, t0 + e + 2.5)
      }
    }
    master.gain.setValueAtTime(1, t0 + film.duration - 5)
    master.gain.linearRampToValueAtTime(0, t0 + film.duration)
  }

  /** film time in seconds (frozen while the context is suspended, so pause is free) */
  const time = () => (started ? Math.max(0, ctx.currentTime - t0) : 0)

  function duck(on: boolean) {
    const t = ctx.currentTime
    lp.frequency.setTargetAtTime(on ? 520 : 20000, t, on ? 0.18 : 0.12)
    duckGain.gain.setTargetAtTime(on ? 0.5 : 1, t, 0.2)
  }

  function levels() {
    const out = { piano: 0, bass: 0, drums: 0, vocals: 0 } as Record<StemName, number>
    for (const n of STEM_NAMES) {
      const s = stems[n]
      s.an.getByteTimeDomainData(s.data)
      let sum = 0
      for (let i = 0; i < s.data.length; i++) {
        const v = (s.data[i] - 128) / 128
        sum += v * v
      }
      out[n] = Math.min(1, Math.sqrt(sum / s.data.length) * 3.2)
    }
    return out
  }

  return {
    ctx,
    load,
    start,
    time,
    duck,
    setSpace,
    levels,
    suspend: () => ctx.suspend(),
    resume: () => ctx.resume(),
    close: () => ctx.close().catch(() => {})
  }
}

export type Score = ReturnType<typeof createScore>
