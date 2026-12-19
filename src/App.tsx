import { lazy, Suspense, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/navbar'
import Scrollbar from './components/scrollbar'
import BackToTop from './components/back-to-top'
import Cursor from './components/cursor'
import Home from './sections/home'

const About = lazy(() => import('./sections/about'))
const Events = lazy(() => import('./sections/events'))
const Team = lazy(() => import('./sections/team'))
const Gallery = lazy(() => import('./sections/gallery'))
const Reviews = lazy(() => import('./sections/reviews'))
const Contact = lazy(() => import('./sections/contact'))
const Footer = lazy(() => import('./components/footer'))

function SectionFallback({ id, className = 'w-full min-h-screen bg-beige' }: { id: string; className?: string }) {
  return <section id={id} className={className} aria-busy="true" />
}

function SinglePageContent() {
  const { pathname } = useLocation()
  const prevPathRef = useRef<string | null>(null)

  // Smoothly scrolls to the targeted section whenever route explicitly changes (e.g. /, /events, /contact)
  useEffect(() => {
    if (prevPathRef.current === pathname) return
    prevPathRef.current = pathname

    // Root '/' corresponds to 'home', other routes correspond to '/[id]'
    const sectionId = pathname === '/' ? 'home' : pathname.replace('/', '')
    const element = document.getElementById(sectionId)
    if (element) {
      const timer = setTimeout(() => {
        element.scrollIntoView({ behavior: 'smooth' })
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [pathname])

  return (
    <main className="w-full max-w-full overflow-x-clip">
      <Home />
      <Suspense fallback={<SectionFallback id="about" />}>
        <About />
      </Suspense>
      <Suspense fallback={<SectionFallback id="events" className="w-full min-h-screen bg-[#0a1222]" />}>
        <Events />
      </Suspense>
      <Suspense fallback={<SectionFallback id="team" />}>
        <Team />
      </Suspense>
      <Suspense fallback={<SectionFallback id="gallery" />}>
        <Gallery />
      </Suspense>
      <Suspense fallback={<SectionFallback id="reviews" />}>
        <Reviews />
      </Suspense>
      <Suspense fallback={<SectionFallback id="contact" className="w-full min-h-[80vh] bg-[#071746]" />}>
        <Contact />
      </Suspense>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="w-full bg-beige text-royal-dark selection:bg-royal selection:text-beige min-h-screen">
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
          <Route path="/gallery" element={<SinglePageContent />} />
          <Route path="/reviews" element={<SinglePageContent />} />
          <Route path="/contact" element={<SinglePageContent />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Suspense fallback={<div className="w-full h-48 bg-[#0B1F59]" />}>
          <Footer />
        </Suspense>
      </div>
    </BrowserRouter>
  )
}
