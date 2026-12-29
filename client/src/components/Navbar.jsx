import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Moon, Sun, Menu, X, ArrowUpRight } from 'lucide-react'
import { profile } from '../data/content'
import { scrollTo } from '../lib/scroll'

const links = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Lab' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
]

function useActiveSection() {
  const [active, setActive] = useState('home')
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    links.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])
  return active
}

export function useClock() {
  const fmt = () =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: profile.timezone })
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const t = setInterval(() => setTime(fmt()), 10_000)
    return () => clearInterval(t)
  }, [])
  return time
}

export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  function toggle() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {}
  }
  return (
    <button
      onClick={toggle}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-line bg-card transition-colors hover:border-accent"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? 'moon' : 'sun'}
          initial={{ y: 20, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -20, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {dark ? <Moon size={16} /> : <Sun size={16} />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

export default function Navbar() {
  const active = useActiveSection()
  const time = useClock()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function go(id) {
    setOpen(false)
    scrollTo(`#${id}`)
  }

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b px-4 py-4 transition-[background-color,border-color] duration-300 md:px-8 lg:border-transparent lg:bg-transparent ${
          scrolled ? 'border-line bg-bg/95' : 'border-transparent'
        }`}
      >
        <button onClick={() => go('home')} className="font-display text-lg font-bold tracking-tight" aria-label="Back to top">
          avinash<span className="text-accent">.</span>dev
        </button>

        <nav
          className={`absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border p-1.5 transition-[background-color,border-color,box-shadow] duration-500 lg:flex ${
            scrolled ? 'border-line bg-card/90 shadow-lg shadow-black/5' : 'border-transparent bg-transparent'
          }`}
        >
          {links.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => go(id)}
              className={`relative rounded-full px-4 py-2 text-sm transition-colors ${active === id ? 'text-bg' : 'text-muted hover:text-fg'}`}
            >
              {active === id && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-fg" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              )}
              <span className="relative">{label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span
            title={`${profile.location} · local time`}
            className="hidden items-center gap-2 rounded-full border border-line bg-card/90 px-3.5 py-2.5 font-mono text-xs text-muted xl:flex"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            HYD <span className="text-fg">{time.toLowerCase()}</span>
          </span>
          <a
            href={profile.resume}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-full bg-fg px-4 py-2.5 text-sm font-medium text-bg transition-colors hover:bg-accent hover:text-ink sm:flex"
          >
            Resume <ArrowUpRight size={14} />
          </a>
          <ThemeToggle />
          <button
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card lg:hidden"
          >
            <Menu size={16} />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] flex flex-col overflow-y-auto overscroll-contain bg-ink p-6 text-paper"
            initial={{ clipPath: 'circle(0% at 95% 4%)' }}
            animate={{ clipPath: 'circle(150% at 95% 4%)' }}
            exit={{ clipPath: 'circle(0% at 95% 4%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex shrink-0 justify-end">
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20">
                <X size={16} />
              </button>
            </div>
            <nav className="mt-10 flex shrink-0 flex-col gap-2 pb-10">
              {links.map(({ id, label }, i) => (
                <motion.button
                  key={id}
                  onClick={() => go(id)}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + i * 0.06 }}
                  className="flex items-baseline gap-4 text-left font-display text-5xl font-bold"
                >
                  <span className="font-mono text-xs text-[#ff6a2b]">0{i + 1}</span>
                  {label}
                </motion.button>
              ))}
            </nav>
            <a href={profile.resume} target="_blank" rel="noreferrer" className="mt-auto font-mono text-sm uppercase tracking-widest text-[#ff6a2b]">
              View résumé ↗
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
