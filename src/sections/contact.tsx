import { useEffect, useState } from 'react'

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
      <a className="text-lg underline underline-offset-4" href={`mailto:${email}`}>{email}</a>
      <button type="button" className="min-h-11 min-w-11 text-sm" onClick={copyEmail} aria-label="Copy email address">
        {feedback === 'Copied' ? feedback : 'Copy'}
      </button>
      <span role="status" className={feedback === 'Copied' ? 'sr-only' : 'text-sm'}>{feedback}</span>
    </div>
  )
}

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-beige px-6 py-24 text-royal">
      <div className="mx-auto max-w-5xl rounded-2xl bg-cream p-8">
        <h2 id="contact-title" className="text-6xl">Get in touch</h2>
        <p className="font-card-ui mt-4">Have a question or an idea for a workshop? We’d love to hear from you.</p>
        <div className="font-card-ui mt-8">
          <h3>Write to us</h3>
          <EmailAddress />
          <h3 className="mt-6">Find us</h3>
          <p>University of Engineering &amp; Management, Kolkata</p>
          <div className="mt-6 flex flex-wrap gap-x-5 text-sm">
            {socials.map(([name, href]) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="py-3 hover:underline">
                {name}
              </a>
            ))}
          </div>
          <a className="mt-5 inline-flex rounded-full bg-royal px-6 py-3 text-cream" href="https://chat.whatsapp.com/ImdIqwRXTdcHxy0LirVSQQ" target="_blank" rel="noopener noreferrer">
            Join community ↗
          </a>
        </div>
      </div>
    </section>
  )
}
