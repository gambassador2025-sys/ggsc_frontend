import type Lenis from 'lenis'

let lenis: Lenis | null = null

export const setLenis = (instance: Lenis | null) => {
  lenis = instance
}

export const sectionOf = (pathname: string) =>
  document.getElementById(pathname === '/' ? 'home' : pathname.replace('/', ''))

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

// One glide for every jump; longer distances take a little longer, capped so it never drags
export function smoothScroll(target: number | HTMLElement, immediate = false) {
  if (!lenis) {
    if (typeof target === 'number') window.scrollTo({ top: target })
    else target.scrollIntoView()
    return
  }
  const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY
  const screens = Math.abs(y - window.scrollY) / window.innerHeight
  lenis.scrollTo(y, { immediate, duration: Math.min(2.4, 0.9 + screens * 0.12), easing: ease })
}
