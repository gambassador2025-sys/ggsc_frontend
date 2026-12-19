import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)
  const [isDarkBg, setIsDarkBg] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    let animationFrameId: number

    const updateState = () => {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = requestAnimationFrame(() => {
        setIsVisible(window.scrollY > 300)

        const btnRect = buttonRef.current?.getBoundingClientRect()
        const btnCenterY = btnRect
          ? btnRect.top + btnRect.height / 2
          : window.innerHeight - 56

        // Determine theme strictly from top-level section bounds (never from background text/elements).
        // Events stays solid royal; other dark sections (home, contact, footer) get solid beige;
        // light sections (about, team, gallery, reviews) get solid royal.
        const eventsEl = document.getElementById('events')
        if (eventsEl) {
          const r = eventsEl.getBoundingClientRect()
          if (btnCenterY >= r.top && btnCenterY <= r.bottom) {
            setIsDarkBg(false)
            return
          }
        }

        const darkTargets = [
          document.getElementById('home'),
          document.getElementById('contact'),
          document.querySelector('footer'),
        ]
        const overDark = darkTargets.some((el) => {
          if (!el) return false
          const r = el.getBoundingClientRect()
          return btnCenterY >= r.top && btnCenterY <= r.bottom
        })
        setIsDarkBg(overDark)
      })
    }

    window.addEventListener('scroll', updateState, { passive: true })
    window.addEventListener('resize', updateState, { passive: true })
    updateState()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('scroll', updateState)
      window.removeEventListener('resize', updateState)
    }
  }, [pathname])

  const scrollToTop = () => {
    if (pathname !== '/') {
      navigate('/')
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      className={`group fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 ease-out hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 ${
        isDarkBg
          ? 'bg-beige text-[#071746] border border-beige-dark/40 shadow-lg hover:bg-white hover:shadow-xl focus-visible:ring-beige'
          : 'bg-royal text-beige border border-royal-accent/30 shadow-lg hover:bg-royal-navy hover:shadow-xl focus-visible:ring-royal-accent'
      } ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5 transition-transform duration-200 group-hover:-translate-y-1"
        aria-hidden="true"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  )
}
