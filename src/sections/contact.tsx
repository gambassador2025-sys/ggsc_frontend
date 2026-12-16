import { useEffect, useState } from 'react'
import groupPhoto from '../assets/gallery/00-hero-group-stage.webp'
import logo from '../assets/icons/GGSC.png'

const email = 'ggscuemk@gmail.com'
const socials = [
  ['Instagram', 'https://www.instagram.com/ggsc_uemk'],
  ['LinkedIn', 'https://www.linkedin.com/in/ggsc-uemk'],
  ['Facebook', 'https://www.facebook.com/share/1Cd7Y97m99/'],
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
      <a className="text-base sm:text-xl underline underline-offset-4" href={`mailto:${email}`}>{email}</a>
      <button type="button" className="min-h-11 min-w-11 text-sm font-semibold hover:underline" onClick={copyEmail} aria-label="Copy email address">
        {feedback === 'Copied' ? feedback : 'Copy'}
      </button>
      <span role="status" className={feedback === 'Copied' ? 'sr-only' : 'text-sm'}>{feedback}</span>
    </div>
  )
}

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-beige px-4 py-16 text-royal sm:px-10">
      <div className="contact-postcard relative mx-auto grid max-w-[1080px] gap-8 rounded-2xl bg-cream px-6 pb-6 pt-12 sm:p-10 md:grid-cols-[1.15fr_1fr] lg:gap-14 lg:p-14">
        <div>
          <h2 id="contact-title" className="text-[clamp(2.65rem,6.2vw,5.5rem)] leading-none tracking-tight">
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
          <div aria-hidden="true" className="contact-stamp absolute right-5 -top-5 rotate-6 bg-royal p-2 md:static md:ml-auto">
            <img src={logo} alt="" className="size-10 md:size-20 bg-cream object-contain p-2" />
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
            <div className="mt-3 flex flex-wrap gap-x-5 text-sm">
              {socials.map(([name, href]) => (
                <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="py-3 underline-offset-4 hover:underline">
                  {name}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
