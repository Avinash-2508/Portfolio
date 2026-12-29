import { forwardRef, useState } from 'react'
import { AnimatePresence, motion, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { projects, profile } from '../data/content'
import { Reveal, SectionLabel } from './ui'

const filters = ['All', ...new Set(projects.map((p) => p.type))]

/* Card with a cursor spotlight and a soft 3D tilt */
const ProjectCard = forwardRef(function ProjectCard({ p, i }, ref) {
  // Motion values update the transform directly, without re-rendering React
  const rotateX = useSpring(0, { stiffness: 200, damping: 20 })
  const rotateY = useSpring(0, { stiffness: 200, damping: 20 })

  function onMove(e) {
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    e.currentTarget.style.setProperty('--mx', `${px * 100}%`)
    e.currentTarget.style.setProperty('--my', `${py * 100}%`)
    rotateX.set((0.5 - py) * 6)
    rotateY.set((px - 0.5) * 6)
  }
  function onLeave() {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-card transition-colors duration-200 hover:border-accent/50"
    >
      <div className="spotlight pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <a href={p.github} target="_blank" rel="noreferrer" data-cursor="Open" className="relative block h-44 overflow-hidden" aria-label={`${p.name} on GitHub`}>
        <div
          className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
          style={{
            background: `radial-gradient(circle at 25% 20%, hsl(${p.hue} 90% 65% / .55), transparent 55%), radial-gradient(circle at 80% 90%, hsl(${(p.hue + 60) % 360} 80% 55% / .45), transparent 50%), hsl(${p.hue} 25% 12%)`,
          }}
        />
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:22px_22px]" />
        <span className="absolute left-5 top-5 rounded-full bg-black/40 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white">
          {p.type}
        </span>
        <span className="absolute bottom-3 right-5 text-6xl transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-12">
          {p.glyph}
        </span>
      </a>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl font-bold tracking-tight">{p.name}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.blurb}</p>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <span key={s} className="rounded-full bg-fg/5 px-2.5 py-1 font-mono text-[11px] text-muted">
              {s}
            </span>
          ))}
        </div>
        <div className="relative z-20 mt-6 flex gap-2">
          <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-fg px-4 py-3 text-xs sm:py-2 font-medium text-bg transition-colors hover:bg-accent hover:text-ink">
            <SiGithub size={13} /> Code
          </a>
          {p.live && (
            <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-2 text-xs font-medium transition-colors hover:border-accent hover:text-accent">
              Live <ArrowUpRight size={13} />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  )
})

export default function Projects() {
  const [filter, setFilter] = useState('All')
  const shown = filter === 'All' ? projects : projects.filter((p) => p.type === filter)

  return (
    <section className="mx-auto max-w-7xl px-4 py-28 md:px-8 md:py-36">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <SectionLabel index="03">More work</SectionLabel>
          <Reveal>
            <h2 className="font-display text-5xl font-extrabold tracking-tight md:text-7xl">
              Things I've <span className="font-serif font-normal italic text-accent">built</span>
            </h2>
          </Reveal>
        </div>
        <Reveal className="flex gap-1 rounded-full border border-line p-1 max-md:self-start">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`relative whitespace-nowrap rounded-full px-3 py-2.5 text-[13px] transition-colors sm:px-4 sm:py-2 sm:text-sm ${filter === f ? 'text-bg' : 'text-muted hover:text-fg'}`}
            >
              {filter === f && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-fg" />}
              <span className="relative">{f}</span>
            </button>
          ))}
        </Reveal>
      </div>

      <motion.div layout className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <ProjectCard key={p.name} p={p} i={i} />
          ))}
        </AnimatePresence>
      </motion.div>

      <Reveal className="mt-12 flex justify-center">
        <a href={`${profile.github}?tab=repositories`} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-3 font-display text-xl font-semibold">
          <span className="border-b-2 border-accent pb-1">See everything on GitHub</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-ink transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight size={18} />
          </span>
        </a>
      </Reveal>
    </section>
  )
}
