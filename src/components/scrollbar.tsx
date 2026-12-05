import { useEffect, useRef } from 'react'

export default function Scrollbar() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let animationFrameId = 0

    const updateScroll = () => {
      const bar = barRef.current
      if (!bar) return
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = totalHeight > 0 ? Math.min(Math.max(window.scrollY / totalHeight, 0), 1) : 0
      bar.style.transform = `scale3d(${progress}, 1, 1)`
    }

    const handleScroll = () => {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = requestAnimationFrame(updateScroll)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    updateScroll()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  return (
    <div
      ref={barRef}
      className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-gradient-to-r from-royal-navy via-royal to-royal-accent origin-left pointer-events-none will-change-transform"
      style={{ transform: 'scale3d(0, 1, 1)' }}
      aria-hidden="true"
    />
  )
}
