import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { wedding } from '~~/shared/wedding'

/** true once the opening has played and the page is free to scroll */
export const useEntered = () => useState('entered', () => false)

/** live handles that must not go through Nuxt state */
export const site: { smoother: any } = { smoother: null }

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

export type SceneEnv = { desktop: boolean; reduce: boolean }

/**
 * Builds a section's scroll choreography once the opening has finished.
 * `build` runs inside gsap.matchMedia, so everything it creates is reverted on resize across the breakpoint
 * and on unmount. With reduced motion, build gets reduce: true and should leave things static.
 */
export function useScene(root: Ref<HTMLElement | undefined>, build: (env: SceneEnv) => void) {
  const entered = useEntered()
  let mm: gsap.MatchMedia | undefined
  const go = () => {
    if (!root.value) return
    mm = gsap.matchMedia(root.value)
    mm.add({ desktop: '(min-width: 821px)', mobile: '(max-width: 820px)', reduce: '(prefers-reduced-motion: reduce)' }, (c) => {
      const { desktop, reduce } = c.conditions as { desktop: boolean; reduce: boolean }
      build({ desktop, reduce })
    })
    scheduleRefresh()
  }
  onMounted(() => {
    if (entered.value) nextTick(go)
    else {
      const stop = watch(entered, (v) => {
        if (!v) return
        stop()
        nextTick(go)
      })
    }
  })
  onBeforeUnmount(() => mm?.revert())
}

let refreshT: ReturnType<typeof setTimeout> | undefined
export function scheduleRefresh() {
  clearTimeout(refreshT)
  refreshT = setTimeout(() => {
    ScrollTrigger.sort()
    ScrollTrigger.refresh()
  }, 60)
}

export const yearsTogether = () => Number(wedding.date.slice(0, 4)) - wedding.yearMet
export const numberWord = (n: number) => ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] ?? String(n)
