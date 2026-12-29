// Shared Lenis instance so any component can smooth-scroll to a section
let lenis = null

export function setLenis(instance) {
  lenis = instance
}

export function scrollTo(target) {
  const el = document.querySelector(target)
  if (!el) return
  // Lenis ignores CSS scroll-margin-top, so pass it along as the offset
  if (lenis) lenis.scrollTo(el, { offset: -parseFloat(getComputedStyle(el).scrollMarginTop), duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
