import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'

/**
 * Masked line-by-line reveal for headings (each line slides up out of a clip).
 * Re-splits automatically on resize / font load.
 */
export function revealLines(el: Element, start = 'top 88%') {
  return SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.09,
        scrollTrigger: { trigger: el, start, once: true }
      })
  })
}

/** Quiet rise for everything else. */
export function rise(els: gsap.TweenTarget, trigger: Element | string, start = 'top 85%', stagger = 0.08) {
  return gsap.from(els, {
    opacity: 0,
    y: 28,
    duration: 0.9,
    ease: 'power3.out',
    stagger,
    scrollTrigger: { trigger, start, once: true }
  })
}
