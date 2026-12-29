import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useScroll, useInView, animate } from 'framer-motion'

const ease = [0.22, 1, 0.36, 1]

/* Fades and lifts children in when they scroll into view */
export function Reveal({ children, delay = 0, y = 40, className = '', as = 'div' }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </M>
  )
}

/* Splits a line into letters that rise out of a mask */
export function SplitText({ text, className = '', delay = 0, stagger = 0.035 }) {
  return (
    <span className={`inline-block overflow-hidden whitespace-nowrap px-[0.03em] align-bottom ${className}`} aria-label={text}>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden
          className="inline-block"
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          transition={{ duration: 1, ease, delay: delay + i * stagger }}
        >
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </span>
  )
}

/* Small mono label used above section titles */
export function SectionLabel({ index, children }) {
  return (
    <div className="mb-6 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-muted">
      <span className="text-accent">{index}</span>
      <span className="h-px w-10 bg-line" />
      <span>{children}</span>
    </div>
  )
}

/* Pulls its child toward the cursor */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  const x = useSpring(0, { stiffness: 200, damping: 15, mass: 0.4 })
  const y = useSpring(0, { stiffness: 200, damping: 15, mass: 0.4 })

  function onMove(e) {
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  function reset() {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={reset} style={{ x, y }} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  )
}

/* Pill button with a fill that sweeps up on hover */
export function PillButton({ href, children, variant = 'solid', download, onClick, cursor, external }) {
  const base =
    'group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-6 py-3.5 text-sm font-medium transition-colors duration-500'
  const styles =
    variant === 'solid'
      ? 'bg-fg text-bg hover:text-ink'
      : 'border border-line text-fg hover:text-ink hover:border-accent'
  const Tag = href ? 'a' : 'button'
  return (
    <Magnetic>
      <Tag
        href={href}
        onClick={onClick}
        download={download}
        data-cursor={cursor}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
        className={`${base} ${styles}`}
      >
        <span className="absolute inset-0 translate-y-full rounded-full bg-accent transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0" />
        <span className="relative flex items-center gap-2">{children}</span>
      </Tag>
    </Magnetic>
  )
}

/* Counts up to a number once it is on screen */
export function CountUp({ value, decimals = 0, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [display, setDisplay] = useState((0).toFixed(decimals))
  useEffect(() => {
    if (!inView) return
    const controls = animate(0, value, {
      duration: 1.8,
      ease,
      onUpdate: (v) => setDisplay(v.toFixed(decimals)),
    })
    return () => controls.stop()
  }, [inView, value, decimals])
  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  )
}

/* Thin accent bar showing how far down the page you are */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-accent" />
}

/* Dot + ring cursor. Elements with data-cursor="Label" show that label */
export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState('')
  const [hovering, setHovering] = useState(false)
  const [hidden, setHidden] = useState(true)
  // Over a text field the native I-beam takes over, so the custom cursor steps aside
  const [inField, setInField] = useState(false)
  const mx = useMotionValue(-100)
  const my = useMotionValue(-100)
  const rx = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 })
  const ry = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 })

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    if (!fine) return
    setEnabled(true)
    document.documentElement.classList.add('has-cursor')

    const move = (e) => {
      mx.set(e.clientX)
      my.set(e.clientY)
      setHidden(false)
    }
    const over = (e) => {
      const labelled = e.target.closest('[data-cursor]')
      setLabel(labelled?.dataset.cursor || '')
      setHovering(!!e.target.closest('a, button, input, textarea, [data-hover]'))
      setInField(!!e.target.closest('input:not([type=submit]):not([type=button]), textarea, [contenteditable=true]'))
    }
    const leave = () => setHidden(true)
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseover', over)
    document.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', over)
      document.removeEventListener('mouseleave', leave)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [mx, my])

  if (!enabled) return null
  const size = label ? 88 : hovering ? 56 : 32

  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 rounded-full bg-accent"
        style={{ x: mx, y: my, translateX: '-50%', translateY: '-50%', opacity: hidden || label || inField ? 0 : 1 }}
      />
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[100] flex items-center justify-center rounded-full font-mono text-[11px] font-medium uppercase tracking-wider text-ink"
        style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%', opacity: hidden || inField ? 0 : 1 }}
        animate={{
          width: size,
          height: size,
          backgroundColor: label ? 'var(--accent)' : 'rgba(0,0,0,0)',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <span className="rounded-full" style={{ position: 'absolute', inset: 0, border: label ? 'none' : '1px solid var(--fg)', opacity: 0.5, borderRadius: 999 }} />
        {label}
      </motion.div>
    </>
  )
}

// Languages the intro walks through, in order
const LANGUAGES = [
  { code: 'te', label: 'Telugu' },
  { code: 'hi', label: 'Hindi' },
  { code: 'ta', label: 'Tamil' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ru', label: 'Russian' },
  { code: 'ar', label: 'Arabic' },
]

// Each letter of A-V-I-N-A-S-H written by its sound in every language above (same order)
const LETTER_SOUNDS = [
  ['అ', 'अ', 'அ', 'ಅ', 'ア', '아', '阿', 'А', 'أ'], // A
  ['వ', 'व', 'வ', 'ವ', 'ヴ', '브', '维', 'В', 'ڤ'], // V
  ['ఇ', 'इ', 'இ', 'ಇ', 'イ', '이', '伊', 'И', 'ي'], // I
  ['న', 'न', 'ந', 'ನ', 'ン', '느', '恩', 'Н', 'ن'], // N
  ['ఆ', 'आ', 'ஆ', 'ಆ', 'ア', '아', '阿', 'А', 'ا'], // A
  ['స', 'स', 'ஸ', 'ಸ', 'ス', '스', '斯', 'С', 'س'], // S
  ['హ', 'ह', 'ஹ', 'ಹ', 'ハ', '흐', '赫', 'Х', 'ه'], // H
]

/* Letter-by-letter intro, one letter at a time: each letter appears on its own, flips
   through its sound in Telugu, Hindi, Tamil, Japanese and more, then locks into
   English with a flash before the next letter starts. A wave of light runs across
   the finished name. */
function LetterLanguagesWord({ word, start = 250, letterStep = 380, glyphStep = 45 }) {
  const letters = word.toUpperCase().split('')
  const [t, setT] = useState(0)
  const appearAt = (i) => start + i * letterStep
  const lockAt = (i) => appearAt(i) + LANGUAGES.length * glyphStep
  const finished = lockAt(letters.length - 1)
  const allLocked = t >= finished + 450

  useEffect(() => {
    const t0 = performance.now()
    const tick = setInterval(() => {
      const now = performance.now() - t0
      setT(now)
      if (now > finished + 500) clearInterval(tick)
    }, 30)
    return () => clearInterval(tick)
  }, [finished])

  // Which language a letter is showing right now
  const langOf = (i) => Math.min(LANGUAGES.length - 1, Math.max(0, Math.floor((t - appearAt(i)) / glyphStep)))
  // The label follows whichever letter is currently flipping
  const active = letters.findIndex((_, i) => t >= appearAt(i) && t < lockAt(i))
  const label = t >= finished ? 'English' : active >= 0 ? LANGUAGES[langOf(active)].label : ''

  return (
    <span className="flex flex-col items-center" aria-label={word}>
      <span className="flex h-[1.15em] items-center justify-center" aria-hidden>
        {letters.map((real, i) => {
          // Each slot keeps the width of its final letter, so the name never shifts sideways
          if (t < appearAt(i)) {
            return (
              <span key={i} className="invisible inline-block">
                {real}
              </span>
            )
          }
          if (t >= lockAt(i)) {
            return (
              <motion.span
                key={`l${i}`}
                className="inline-block"
                initial={{ scale: 1.35, y: '-6%', opacity: 0.3, color: '#fff3e6', textShadow: '0 0 40px rgba(255,200,150,0.95)' }}
                animate={
                  allLocked
                    ? { scale: 1, y: 0, opacity: 1, color: ['#ff6a2b', '#ffe3c7', '#ff6a2b'], textShadow: '0 0 0px rgba(255,106,43,0)' }
                    : { scale: 1, y: 0, opacity: 1, color: '#ff6a2b', textShadow: '0 0 0px rgba(255,106,43,0)' }
                }
                transition={
                  allLocked
                    ? { color: { duration: 0.7, delay: i * 0.07, ease: 'easeInOut' } }
                    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                }
              >
                {real}
              </motion.span>
            )
          }
          const k = langOf(i)
          return (
            <span key={i} className="relative inline-block">
              <span className="invisible">{real}</span>
              <motion.span
                key={k}
                lang={LANGUAGES[k].code}
                initial={{ scale: 1.25, opacity: 0.4 }}
                animate={{ scale: 1, opacity: 0.95 }}
                transition={{ duration: 0.08 }}
                className="absolute inset-0 flex items-center justify-center font-sans font-bold text-paper"
              >
                {LETTER_SOUNDS[i % LETTER_SOUNDS.length][k]}
              </motion.span>
            </span>
          )
        })}
      </span>
      <span className="mt-3 h-4 font-mono text-[11px] font-normal uppercase tracking-[0.3em] text-paper/40" aria-hidden>
        {label}
      </span>
    </span>
  )
}

/* Greeting with an animated name, a counter and a curtain exit */
export function Preloader({ onDone }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const controls = animate(0, 100, {
      // Long enough for all seven letters to arrive one by one
      duration: 3.2,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setN(Math.round(v)),
      onComplete: () => setTimeout(onDone, 450),
    })
    // Background tabs pause animation frames, so never block the page for long
    const fallback = setTimeout(onDone, 5500)
    return () => {
      controls.stop()
      clearTimeout(fallback)
    }
  }, [onDone])

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col justify-between bg-ink p-6 text-paper md:p-10"
      exit={{ y: '-100%' }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="flex justify-between font-mono text-xs uppercase tracking-[0.2em] text-paper/60">
        <span>Portfolio</span>
        <span>2026</span>
      </div>

      <div className="flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-3xl italic text-paper/80 md:text-5xl"
        >
          Hey, this is
        </motion.div>
        <div className="mt-2 font-display text-[16vw] font-extrabold uppercase leading-none tracking-tight md:text-[11vw]">
          <LetterLanguagesWord word="Avinash" />
        </div>
      </div>

      <div>
        <div className="mb-4 h-px w-full overflow-hidden bg-paper/15">
          <div className="h-full bg-[#ff6a2b]" style={{ width: `${n}%` }} />
        </div>
        <div className="flex items-end justify-between font-mono text-xs uppercase tracking-[0.2em] text-paper/60">
          <span>Cloud · DevOps · Full-stack</span>
          <span className="font-display text-5xl font-bold tracking-tight text-paper md:text-6xl">
            {n}
            <span className="text-[#ff6a2b]">%</span>
          </span>
        </div>
      </div>
    </motion.div>
  )
}
