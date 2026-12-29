import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react'
import { profile } from '../data/content'
import { SplitText, PillButton } from './ui'
import { useClock } from './Navbar'
import { scrollTo, prefersReducedMotion } from '../lib/scroll'

/* Grid of dots that get pushed away from, and lit up by, the cursor */
function DotField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduce = prefersReducedMotion()
    const mouse = { x: -9999, y: -9999 }
    const R = 140
    let dots = []
    let colors = {}
    let size = { w: 0, h: 0 }
    let visible = true
    let raf = 0

    function readColors() {
      const s = getComputedStyle(document.documentElement)
      colors = { fg: s.getPropertyValue('--fg').trim(), accent: s.getPropertyValue('--accent').trim() }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const { width, height } = canvas.getBoundingClientRect()
      size = { w: width, h: height }
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const gap = width < 640 ? 28 : 34
      dots = []
      for (let y = gap / 2; y < height; y += gap)
        for (let x = gap / 2; x < width; x += gap) dots.push({ ox: x, oy: y, x, y })
      wake()
    }

    // Draws one frame; returns true while any dot is still moving
    function draw() {
      ctx.clearRect(0, 0, size.w, size.h)
      let moving = false
      const lit = []
      // Resting dots share one path and one fill call
      ctx.beginPath()
      for (const d of dots) {
        const dx = d.ox - mouse.x
        const dy = d.oy - mouse.y
        const distSq = dx * dx + dy * dy
        let tx = d.ox
        let ty = d.oy
        let force = 0
        if (distSq < R * R) {
          const dist = Math.sqrt(distSq) || 1
          force = 1 - dist / R
          tx += (dx / dist) * force * 22
          ty += (dy / dist) * force * 22
        }
        d.x += (tx - d.x) * 0.18
        d.y += (ty - d.y) * 0.18
        if (Math.abs(tx - d.x) > 0.1 || Math.abs(ty - d.y) > 0.1) moving = true
        if (force > 0.05) lit.push([d, force])
        else {
          ctx.moveTo(d.x + 1.1, d.y)
          ctx.arc(d.x, d.y, 1.1, 0, Math.PI * 2)
        }
      }
      ctx.globalAlpha = 0.16
      ctx.fillStyle = colors.fg
      ctx.fill()
      ctx.fillStyle = colors.accent
      for (const [d, force] of lit) {
        ctx.globalAlpha = 0.16 + force * 0.84
        ctx.beginPath()
        ctx.arc(d.x, d.y, 1.1 + force * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      return moving || lit.length > 0
    }

    // Only animate while the hero is on screen and something is changing
    function loop() {
      raf = draw() && visible && !reduce ? requestAnimationFrame(loop) : 0
    }
    function wake() {
      if (!raf) raf = requestAnimationFrame(loop)
    }

    function onMove(e) {
      if (!visible) return
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
      wake()
    }
    function onLeave() {
      mouse.x = mouse.y = -9999
      wake()
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    io.observe(canvas)
    // Repaint with the new colours when the theme changes
    const mo = new MutationObserver(() => {
      readColors()
      wake()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    readColors()
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      mo.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
    />
  )
}

function RotatingRole() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % profile.roles.length), 2400)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="relative block h-[1.35em] overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.span
          key={profile.roles[i]}
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          exit={{ y: '-110%' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 top-0 whitespace-nowrap font-serif italic leading-[1.35em] text-accent"
        >
          {profile.roles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/* Tilted photo card with a glow, an accent card behind it, floating badges
   and a spinning stamp. Follows the mouse in 3D. */
function Portrait() {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 140, damping: 16 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 140, damping: 16 })
  // Badges drift the opposite way for a parallax feel
  const bx = useSpring(useTransform(mx, [-0.5, 0.5], [14, -14]), { stiffness: 120, damping: 18 })
  const by = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), { stiffness: 120, damping: 18 })
  // Moving shine across the photo
  const shine = useTransform(mx, [-0.5, 0.5], ['0%', '100%'])

  function onMove(e) {
    if (prefersReducedMotion()) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }

  const stamp = 'OPEN TO INTERNSHIPS • 2026 • '

  return (
    <motion.div
      initial={{ y: 60, opacity: 0, rotate: 8 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={onMove}
      onMouseLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      style={{ perspective: 1000 }}
      className="relative mx-auto w-[min(70vw,330px)] py-6"
      data-cursor="Hi!"
    >
      {/* Soft glow (gradient, not a blur filter, so it stays cheap) */}
      <div className="pointer-events-none absolute -inset-16 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_30%,transparent),transparent_65%)]" />

      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="relative aspect-[4/5]">
        {/* Accent card peeking out behind */}
        <div className="absolute inset-0 translate-x-4 translate-y-4 rotate-[5deg] rounded-[28px] bg-accent" />
        <div className="absolute inset-0 -translate-x-3 -translate-y-2 -rotate-[4deg] rounded-[28px] border border-line bg-card" />

        <div className="absolute inset-0 -rotate-2 overflow-hidden rounded-[28px] border-4 border-card shadow-2xl shadow-black/30">
          <img
            src={profile.photos.headshotCard}
            alt="Portrait of Avinash Ponneboina"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <motion.div
            aria-hidden
            style={{ backgroundPositionX: shine }}
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.28)_50%,transparent_65%)] bg-[length:250%_100%] mix-blend-soft-light"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-16 text-white">
            <div className="font-display text-lg font-bold leading-tight">Avinash Ponneboina</div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-white/70">CSE @ SRM · Hyderabad</div>
          </div>
        </div>
      </motion.div>

      {/* Floating badges */}
      <motion.div
        style={{ x: bx, y: by }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.3, type: 'spring' }}
        className="absolute -left-8 top-[18%] flex items-center gap-2 rounded-2xl border border-line bg-card px-3 py-2 text-xs font-medium shadow-xl sm:-left-14"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ee0000] text-[10px] font-bold text-white">RH</span>
        EX188 certified
      </motion.div>
      <motion.div
        style={{ x: bx, y: by }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.45, type: 'spring' }}
        className="absolute -right-6 top-[46%] flex items-center gap-2 rounded-2xl border border-line bg-card px-3 py-2 text-xs font-medium shadow-xl sm:-right-12"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0078d4] text-[10px] font-bold text-white">AZ</span>
        AZ-104 certified
      </motion.div>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1.6, type: 'spring' }}
        className="absolute -bottom-2 left-4 rounded-full bg-fg px-3 py-1.5 font-mono text-[11px] text-bg shadow-lg"
      >
        👋 that's me
      </motion.div>

      {/* Spinning stamp */}
      <div className="absolute -right-5 -top-3 h-24 w-24 rounded-full bg-fg text-bg shadow-xl sm:-right-8">
        <svg viewBox="0 0 100 100" className="animate-spin-slow h-full w-full" aria-hidden>
          <defs>
            <path id="stamp" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
          </defs>
          <text className="fill-current font-mono text-[9.2px] font-medium tracking-[0.12em]">
            <textPath href="#stamp">{stamp}</textPath>
          </text>
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xl text-accent">✦</span>
      </div>
    </motion.div>
  )
}

const STICKERS = [
  { label: 'React', className: 'bg-[#7aa2ff] text-[#0d1b3d]', pos: 'left-[5%] top-[14%]', rotate: -8 },
  { label: 'Tailwind', className: 'bg-paper text-ink', pos: 'left-[30%] top-[10%]', rotate: 4 },
  { label: 'PostgreSQL', className: 'bg-card text-fg border border-line', pos: 'right-[7%] top-[15%]', rotate: 7 },
  { label: 'Node.js', className: 'bg-[#c6f432] text-ink', pos: 'left-[49%] bottom-[22%]', rotate: 6 },
  { label: 'Podman', className: 'bg-accent text-ink', pos: 'right-[5%] bottom-[24%]', rotate: -5 },
  { label: 'Docker', className: 'bg-[#2496ed] text-white', pos: 'left-[26%] bottom-[11%]', rotate: 5 },
]

/* Tech stickers you can fling around the hero */
function Stickers({ bounds }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute left-[38%] top-[11%] -rotate-3 font-hand text-xl text-muted"
      >
        ← psst, drag these around
      </motion.p>
      {STICKERS.map((s, i) => (
        <motion.div
          key={s.label}
          drag
          dragConstraints={bounds}
          dragElastic={0.15}
          dragTransition={{ bounceStiffness: 300, bounceDamping: 18 }}
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: 1, rotate: s.rotate }}
          transition={{ delay: 1.4 + i * 0.08, type: 'spring', stiffness: 220, damping: 14 }}
          whileHover={{ scale: 1.08 }}
          whileDrag={{ scale: 1.15, rotate: 0, zIndex: 30 }}
          data-cursor="Drag"
          className={`pointer-events-auto absolute cursor-grab touch-none select-none rounded-xl px-4 py-2 font-mono text-sm font-medium shadow-lg shadow-black/30 active:cursor-grabbing ${s.pos} ${s.className}`}
        >
          {s.label}
        </motion.div>
      ))}
    </div>
  )
}

export default function Hero() {
  const ref = useRef(null)
  const time = useClock()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  // The parallax only suits the side-by-side desktop layout; on phones the photo sits below the text
  // Reduced motion also turns the parallax off
  const [wide] = useState(() => window.matchMedia('(min-width: 1024px)').matches && !prefersReducedMotion())

  return (
    <section id="home" ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-24 lg:pb-16">
      <DotField />
      <motion.div style={wide ? { y, opacity } : undefined} className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 md:px-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-xs"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {profile.status} · 2026
          </motion.div>

          <h1 className="whitespace-nowrap font-display text-[clamp(3rem,14vw,9rem)] lg:text-[clamp(4rem,7.4vw,9rem)] font-extrabold leading-[0.88] tracking-[-0.045em]">
            <SplitText text={profile.firstName} delay={0.2} />
            <br />
            <span className="flex items-baseline gap-4">
              <SplitText text={profile.lastName} delay={0.45} className="outline-text" />
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.1, type: 'spring', stiffness: 200 }}
                className="inline-block h-[0.18em] w-[0.18em] shrink-0 rounded-full bg-accent"
              />
            </span>
          </h1>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }}>
            <p className="mt-8 font-display text-xl font-medium sm:text-2xl md:text-3xl">
              <RotatingRole />
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">{profile.tagline}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <PillButton onClick={() => scrollTo('#work')}>
                See my work <ArrowDown size={16} />
              </PillButton>
              <PillButton href={profile.resume} variant="ghost" external>
                Résumé <ArrowUpRight size={16} />
              </PillButton>
            </div>
          </motion.div>
        </div>

        <Portrait />
      </motion.div>

      <Stickers bounds={ref} />

      <div className="absolute inset-x-0 bottom-6 mx-auto flex max-w-7xl items-center justify-between px-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted md:px-8">
        <span className="flex items-center gap-2">
          <MapPin size={12} /> {profile.location} · {time}
        </span>
        <button onClick={() => scrollTo('#about')} className="hidden items-center gap-2 hover:text-fg sm:flex">
          Scroll
          <motion.span animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
            ↓
          </motion.span>
        </button>
      </div>
    </section>
  )
}
