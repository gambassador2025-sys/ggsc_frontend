import { useEffect, useState } from 'react'
import groupPhoto from '../assets/gallery/00-hero-group-stage.webp'
import logo from '../assets/icons/GGSC.png'

const email = 'ggscuemk@gmail.com'
const socials = [
  ['Instagram', 'https://www.instagram.com/ggsc_uemk'],
  ['LinkedIn', 'https://www.linkedin.com/in/ggsc-uemk'],
  ['Facebook', 'https://www.facebook.com/share/1Cd7Y97m99/'],
  ['GitHub', 'https://github.com/gambassador2025-sys'],
]

function EmailAddress() {
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 3000)
    return () => clearTimeout(timer)
  }, [feedback])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Copied')
    } catch {
      setFeedback('Select the address to copy it manually.')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <a className="text-base lg:text-xl underline underline-offset-4" href={`mailto:${email}`}>{email}</a>
      <button type="button" className="min-h-11 min-w-14 text-sm font-semibold hover:underline" onClick={copyEmail} aria-label="Copy email address">
        {feedback === 'Copied' ? feedback : 'Copy'}
      </button>
      <span role="status" className={feedback === 'Copied' ? 'sr-only' : 'text-sm'}>{feedback}</span>
    </div>
  )
}

function BrandingMarquee() {
  const [paused, setPaused] = useState(false)

  return (
    <div className="relative isolate mb-12 overflow-hidden bg-beige md:mb-5">
      <div
        aria-hidden="true"
        className="animate-marquee-continuous text-[clamp(3.5rem,8vw,9rem)] leading-tight"
        style={{ animationDuration: '48s', animationPlayState: paused ? 'paused' : 'running' }}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-[.32em] pr-[.32em]">
            GGSC <span className="text-transparent [-webkit-text-stroke:1px_#213960]">UEMK</span>
            <span className="text-[.48em]">✦</span>
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label={paused ? 'Play marquee' : 'Pause marquee'}
        onClick={() => setPaused(!paused)}
        className="font-card-ui absolute right-5 top-1/2 size-11 -translate-y-1/2 rounded-full bg-white text-sm text-black mix-blend-difference motion-reduce:hidden"
      >
        {paused ? '▶' : 'Ⅱ'}
      </button>
    </div>
  )
}

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-beige pt-20 pb-10 text-royal">
      <BrandingMarquee />
      <div className="px-4 sm:px-10">
        <div className="contact-postcard relative mx-auto grid max-w-[1080px] gap-8 rounded-2xl bg-cream px-6 pb-6 pt-12 sm:p-10 md:grid-cols-[1.15fr_1fr] lg:gap-14 lg:px-14 lg:py-8">
          <div>
            <h2 id="contact-title" className="text-[clamp(2rem,11vw,4.5rem)] leading-none tracking-tight md:text-[min(5.2vw,4.5rem)]">
              Get in touch
            </h2>
            <p className="font-card-ui mt-4 max-w-sm text-base leading-relaxed">
              Have a question or an idea for a workshop? We’d love to hear from you.
            </p>
            <div className="mt-7 bg-white p-2 pb-5 shadow-[0_5px_18px_#21396021] md:-rotate-2 motion-safe:transition-transform motion-safe:duration-500 md:motion-safe:hover:rotate-0">
              <img src={groupPhoto} alt="GGSC community members together on stage" loading="lazy" className="aspect-[2/1] w-full object-cover" />
            </div>
          </div>
          <div className="flex flex-col justify-between gap-6 border-royal/20 md:border-l md:pl-8 lg:pl-14">
            <div aria-hidden="true" className="absolute right-5 -top-5 md:relative md:inset-auto md:ml-auto">
              <div className="contact-stamp rotate-6 bg-royal p-2 motion-safe:transition-transform motion-safe:hover:rotate-3">
                <img src={logo} alt="" className="size-10 md:size-20 bg-cream object-contain p-2" />
              </div>
              <span className="contact-postmark hidden md:grid">UEM<br />Kolkata</span>
            </div>
            <div>
              <h3 className="text-2xl">Write to us</h3>
              <div className="font-card-ui"><EmailAddress /></div>
            </div>
            <div>
              <h3 className="text-2xl">Find us</h3>
              <p className="font-card-ui mt-2 max-w-xs leading-relaxed">University of Engineering &amp; Management, Kolkata, West Bengal</p>
            </div>
            <div className="font-card-ui">
              <a className="group inline-flex items-center gap-5 rounded-full bg-royal py-2 pl-6 pr-2 font-medium text-cream hover:bg-royal-navy active:scale-[.98]" href="https://chat.whatsapp.com/ImdIqwRXTdcHxy0LirVSQQ" target="_blank" rel="noopener noreferrer">
                Join community
                <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-cream text-royal motion-safe:transition-transform motion-safe:group-hover:rotate-12">↗</span>
              </a>
              <div className="mt-3 flex flex-wrap gap-x-4 text-sm">
                {socials.map(([name, href]) => (
                  <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="py-3 underline-offset-4 hover:underline">
                    {name}
                  </a>
                ))}
                <span role="link" aria-disabled="true" className="cursor-not-allowed py-3 text-gray-500">
                  Discord
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
