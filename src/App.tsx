import { useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import 'lenis/dist/lenis.css'
import Navbar from './components/navbar'

gsap.registerPlugin(ScrollTrigger)
import Footer from './components/footer'
import Scrollbar from './components/scrollbar'
import BackToTop from './components/back-to-top'
import Cursor from './components/cursor'
import { setLenis, sectionOf, smoothScroll } from './components/smoothScroll'
import Home from './sections/home'
import About from './sections/about'
import Events from './sections/events'
import Team from './sections/team'
import Ambassador from './sections/ambassador'
import Gallery from './sections/gallery'
import Reviews from './sections/reviews'
import Contact from './sections/contact'

function SinglePageContent() {
  const { pathname } = useLocation()
  const prevPathRef = useRef<string | null>(null)

  // Smoothly scrolls to the targeted section whenever route explicitly changes (e.g. /, /events, /contact)
  useEffect(() => {
    if (prevPathRef.current === pathname) return
    const first = prevPathRef.current === null
    prevPathRef.current = pathname

    // First load on '/' keeps the browser's restored scroll position
    if (first && pathname === '/') return
    const element = sectionOf(pathname)
    if (element) {
      const timer = setTimeout(() => {
        smoothScroll(element, first)
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [pathname])

  return (
    <main className="w-full min-h-[100svh] max-w-full overflow-x-clip">
      <Home />
      <About />
      <Events />
      <Team />
      <Ambassador />
      <Gallery />
      <Reviews />
      <Contact />
    </main>
  )
}

export default function App() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.3,
    })

    setLenis(lenis)
    const onScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onScroll)

    const tick = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const observer = new MutationObserver(() => {
      if (document.body.classList.contains('modal-open')) {
        lenis.stop()
      } else {
        lenis.start()
      }
    })
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })

    return () => {
      observer.disconnect()
      setLenis(null)
      gsap.ticker.remove(tick)
      lenis.off('scroll', onScroll)
      lenis.destroy()
    }
  }, [])

  return (
    <BrowserRouter>
      <div className="w-full min-h-[100svh] overflow-x-clip bg-beige text-royal-dark selection:bg-royal selection:text-beige">
        <Cursor />
        <Scrollbar />
        <BackToTop />
        <Navbar />
        <Routes>
          <Route path="/" element={<SinglePageContent />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/about" element={<SinglePageContent />} />
          <Route path="/events" element={<SinglePageContent />} />
          <Route path="/team" element={<SinglePageContent />} />
          <Route path="/ambassador" element={<SinglePageContent />} />
          <Route path="/gallery" element={<SinglePageContent />} />
          <Route path="/reviews" element={<SinglePageContent />} />
          <Route path="/contact" element={<SinglePageContent />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
