import { wedding } from '~~/shared/wedding'

/**
 * The "loom" director. Two threads (his and hers) run down the page behind the content.
 * Every section with data-scene="<key>" is a keyframe: as you scroll, the threads
 * interpolate between the matching keys below.
 *
 *   cx     centre x of the pair, as a fraction of screen width
 *   sep    half the distance between the threads (fraction of width)
 *   amp    how far each thread swings when braiding (fraction of width)
 *   freq   braid twists per 900px of height
 *   w      thread thickness in px
 *   night  0 = paper, 1 = night (the 2022 chapter flips the whole page)
 *   tie    1 on the final chapter: the "Tie the knot" button tightens the braid
 */
export interface LoomKey {
  cx: number
  sep: number
  amp: number
  freq: number
  w: number
  night: number
  tie: number
}

export const loomKeys: Record<string, LoomKey> = {
  hero:     { cx: 0.86,  sep: 0,     amp: 0.03,  freq: 1.5, w: 9,   night: 0, tie: 0 },
  met:      { cx: 0.11,  sep: 0.05,  amp: 0.03,  freq: 0.9, w: 8,   night: 0, tie: 0 },
  texting:  { cx: 0.89,  sep: 0,     amp: 0.035, freq: 2.4, w: 8,   night: 0, tie: 0 },
  apart:    { cx: 0.5,   sep: 0.475, amp: 0,     freq: 0.5, w: 3.5, night: 1, tie: 0 },
  twist:    { cx: 0.11,  sep: 0.035, amp: 0.05,  freq: 0.7, w: 7,   night: 0, tie: 0 },
  together: { cx: 0.9,   sep: 0,     amp: 0.04,  freq: 2.8, w: 9,   night: 0, tie: 0 },
  forever:  { cx: 0.87,  sep: 0.04,  amp: 0.045, freq: 1.2, w: 12,  night: 0, tie: 1 },
  details:  { cx: 0.972, sep: 0,     amp: 0.01,  freq: 3,   w: 5,   night: 0, tie: 0 },
  journey:  { cx: 0.972, sep: 0,     amp: 0.01,  freq: 3,   w: 5,   night: 0, tie: 0 },
  gallery:  { cx: 0.972, sep: 0,     amp: 0.01,  freq: 3,   w: 5,   night: 0, tie: 0 },
  rsvp:     { cx: 0.972, sep: 0,     amp: 0.01,  freq: 3,   w: 5,   night: 0, tie: 0 },
  footer:   { cx: 0.5,   sep: 0,     amp: 0,     freq: 0,   w: 7,   night: 0, tie: 0 }
}

/** The "close the gap" slider in chapter three writes here (0..1). */
export const pull = { v: 0 }

/** The "tie the knot" button writes here (0..1). */
export const tie = { v: 0 }

/** The loom registers itself here so any component can pluck the threads. */
export const loomBus: { pluck?: (strength: number) => void } = {}

export const useEntered = () => useState('entered', () => false)

export function useSeats() {
  const seats = useState('seats', () => ({ capacity: wedding.bus.capacity, taken: 0, left: wedding.bus.capacity, loaded: false }))
  const refresh = async () => {
    try {
      const s = await $fetch<{ capacity: number; taken: number; left: number }>('/api/seats')
      seats.value = { ...s, loaded: true }
    } catch {
      /* static hosting / offline: keep placeholder numbers */
    }
  }
  return { seats, refresh }
}
