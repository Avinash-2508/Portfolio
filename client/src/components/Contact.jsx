import { useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Loader2, Mail } from 'lucide-react'
import { SiGithub, SiLinkedin } from 'react-icons/si'
import { profile } from '../data/content'
import { Reveal, SectionLabel } from './ui'
import { useClock } from './Navbar'
import { scrollTo, prefersReducedMotion } from '../lib/scroll'

const TOPICS = ['Internship', 'Freelance project', 'Collaboration', 'Just saying hi']
const MAX_MESSAGE = 3000

const inputClass = (error) =>
  `w-full rounded-2xl border bg-transparent px-4 py-3.5 text-base outline-none sm:text-[15px] transition-colors placeholder:text-muted/70 ${
    error ? 'border-red-500' : 'border-line focus:border-accent'
  }`

function validate({ name, email, message }) {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'Please tell me your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'That email looks off.'
  if (message.trim().length < 10) errors.message = 'A few more words, please (10+ characters).'
  return errors
}

export function ContactForm() {
  const [form, setForm] = useState({ topic: TOPICS[0], name: '', email: '', message: '', company: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | failed

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, message: `[${form.topic}] ${form.message.trim()}` }),
      })
      if (!res.ok) throw new Error()
      setStatus('sent')
      setForm((f) => ({ ...f, name: '', email: '', message: '', company: '' }))
    } catch {
      setStatus('failed')
    }
  }

  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(`${form.topic}: hello from ${form.name || 'your portfolio'}`)}&body=${encodeURIComponent(form.message)}`

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="What's this about?">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={form.topic === t}
            onClick={() => setForm((f) => ({ ...f, topic: t }))}
            className={`rounded-full border px-4 py-2.5 text-sm font-medium sm:py-2 transition-colors ${
              form.topic === t ? 'border-accent bg-accent text-ink' : 'border-line hover:border-fg/40'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Your name</span>
          <input name="name" value={form.name} onChange={update} placeholder="Your name" className={inputClass(errors.name)} />
          {errors.name && <span className="mt-1 block text-xs text-red-500">{errors.name}</span>}
        </label>
        <label className="block">
          <span className="sr-only">Email</span>
          <input name="email" type="email" value={form.email} onChange={update} placeholder="you@email.com" className={inputClass(errors.email)} />
          {errors.email && <span className="mt-1 block text-xs text-red-500">{errors.email}</span>}
        </label>
      </div>
      <label className="mt-3 block">
        <span className="sr-only">Message</span>
        <textarea
          name="message"
          rows={5}
          maxLength={MAX_MESSAGE}
          value={form.message}
          onChange={update}
          placeholder="Tell me about the role or the idea..."
          className={`${inputClass(errors.message)} resize-none`}
        />
        {errors.message && <span className="mt-1 block text-xs text-red-500">{errors.message}</span>}
      </label>
      {/* Honeypot: real people never see or fill this */}
      <input type="text" name="company" value={form.company} onChange={update} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs text-muted">
          {form.message.length}/{MAX_MESSAGE}
        </span>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition-transform hover:scale-[1.03] disabled:opacity-60"
        >
          {status === 'sending' ? (
            <>
              Sending <Loader2 size={15} className="animate-spin" />
            </>
          ) : status === 'sent' ? (
            <>
              Sent <Check size={15} />
            </>
          ) : (
            <>
              Send message <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>
      <AnimatePresence>
        {status === 'sent' && (
          <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-right text-sm text-muted">
            Thanks! Your message landed safely. I'll reply soon.
          </motion.p>
        )}
        {status === 'failed' && (
          <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-right text-sm text-muted">
            Couldn't save that right now.{' '}
            <a href={mailto} className="text-accent underline underline-offset-4">
              Send it by email instead
            </a>
            .
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  )
}

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }
  return (
    <button
      onClick={copy}
      data-cursor={copied ? 'Copied' : 'Copy'}
      className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-line px-5 py-5 text-left transition-colors hover:border-accent"
    >
      <span className="flex min-w-0 items-center gap-3">
        <Mail size={18} className="shrink-0 text-muted transition-colors group-hover:text-accent" />
        <span className="break-all font-display text-lg font-semibold">{profile.email}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted transition-colors group-hover:text-accent">
        {copied && <Check size={14} />}
        {copied ? 'Copied' : 'Copy'}
      </span>
    </button>
  )
}

function LinkCard({ href, label, Icon }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group flex items-center justify-between gap-4 rounded-2xl border border-line px-5 py-5 transition-colors hover:border-accent"
    >
      <span className="flex items-center gap-3 font-display text-base font-semibold">
        <Icon size={20} className="transition-colors group-hover:text-accent" />
        {label}
      </span>
      <ArrowUpRight size={16} className="text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
    </a>
  )
}

/* Photo card that tilts toward the cursor while the photo drifts the other way */
function ThinkingCard() {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const hover = useMotionValue(0)
  const spring = { stiffness: 150, damping: 18, mass: 0.5 }
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), spring)
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), spring)
  const px = useSpring(useTransform(mx, [-0.5, 0.5], [18, -18]), spring)
  const py = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), spring)
  const zoom = useSpring(useTransform(hover, [0, 1], [1.04, 1.12]), spring)
  // Text and badge float slightly with the tilt, for depth
  const tx = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), spring)
  const ty = useSpring(useTransform(my, [-0.5, 0.5], [-6, 6]), spring)
  const shine = useTransform(mx, [-0.5, 0.5], ['0%', '100%'])

  function onMove(e) {
    if (prefersReducedMotion()) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  function onLeave() {
    mx.set(0)
    my.set(0)
    hover.set(0)
  }

  return (
    <div style={{ perspective: 1000 }} onMouseMove={onMove} onMouseEnter={() => hover.set(1)} onMouseLeave={onLeave} data-cursor="Hi!">
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line will-change-transform"
      >
        <motion.img
          src="/images/thinking.webp"
          alt="Avinash thinking, chin resting on his hands"
          loading="lazy"
          style={{ x: px, y: py, scale: zoom }}
          className="h-full w-full object-cover will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        <motion.div
          aria-hidden
          style={{ backgroundPositionX: shine }}
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.22)_50%,transparent_65%)] bg-[length:250%_100%] mix-blend-soft-light"
        />
        <motion.span
          style={{ x: tx, y: ty }}
          className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white"
        >
          <span className="h-2 w-2 rounded-full bg-lime-400" />
          Available for internships
        </motion.span>
        <motion.div style={{ x: tx, y: ty }} className="absolute inset-x-5 bottom-5 text-white">
          <p className="font-hand text-[clamp(1.6rem,3vw,2.25rem)] leading-tight">already thinking about your idea...</p>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70">
            Tell me what you're building <ArrowDown size={12} />
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default function Contact() {
  const time = useClock()
  return (
    <section id="contact" className="px-2 pb-2 md:px-4 md:pb-4">
      <div className="relative overflow-hidden rounded-[32px] border border-line bg-card px-4 pb-10 pt-24 md:rounded-[48px] md:px-12 md:pt-32">
        <div className="relative mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-14">
            <div className="relative">
              {/* Warm glow behind the headline (gradient, not a blur filter, so it stays cheap) */}
              <div aria-hidden className="pointer-events-none absolute -left-48 -top-48 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_22%,transparent),transparent_65%)]" />
              <div className="relative">
                <SectionLabel index="07">Contact</SectionLabel>
                <Reveal>
                  <h2 className="font-display text-[clamp(2.75rem,6vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
                    Let's build
                    <br />
                    something <span className="font-hand font-normal tracking-normal text-accent">useful.</span>
                  </h2>
                </Reveal>
                <Reveal>
                  <p className="mt-6 max-w-md text-muted">
                    I'm looking for internships and open to collaborations. If you have a role, a project or a question, my inbox is open.
                  </p>
                </Reveal>
                <Reveal delay={0.1} className="mt-10 space-y-3">
                  <CopyEmail />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <LinkCard href={profile.linkedin} label="LinkedIn" Icon={SiLinkedin} />
                    <LinkCard href={profile.github} label="GitHub" Icon={SiGithub} />
                  </div>
                </Reveal>
              </div>
            </div>

            <Reveal delay={0.1}>
              <ThinkingCard />
              <ContactForm />
            </Reveal>
          </div>

          {/* Footer */}
          <footer className="mt-28">
            <Reveal>
              <p className="mb-6 flex items-center justify-center gap-3 text-center font-hand text-[clamp(1.75rem,4vw,3rem)] text-accent">
                <span className="hidden h-px w-16 bg-line sm:block" />
                thanks for scrolling all the way down ♡
                <span className="hidden h-px w-16 bg-line sm:block" />
              </p>
            </Reveal>
            <div className="group select-none overflow-hidden" aria-hidden>
              <div className="font-display text-[19vw] font-extrabold leading-[0.8] tracking-[-0.06em] text-fg/[0.06] transition-colors duration-700 group-hover:text-accent md:text-[16.5vw]">
                AVINASH
              </div>
            </div>
            <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 font-mono text-xs uppercase tracking-widest text-muted md:flex-row md:items-center">
              <span>© {new Date().getFullYear()} Avinash Ponneboina</span>
              <span>
                {profile.location} · {time} IST
              </span>
              <button onClick={() => scrollTo('#home')} className="group flex items-center gap-2 hover:text-fg">
                Back to top
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line transition-transform group-hover:-translate-y-1">
                  <ArrowUp size={14} />
                </span>
              </button>
            </div>
          </footer>
        </div>
      </div>
    </section>
  )
}
