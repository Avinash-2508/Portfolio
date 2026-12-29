import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Check, Ticket } from 'lucide-react'
import { SiGithub } from 'react-icons/si'
import { featured, moreFeatured } from '../data/content'
import { Reveal, SectionLabel, PillButton } from './ui'
import { scrollTo } from '../lib/scroll'

const MINUTES_PER_TOKEN = 2

/* A tiny simulation of WaitLess: two counters calling tokens, live */
function QueueDemo() {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-100px' })
  const next = useRef(48)
  const [queue, setQueue] = useState([42, 43, 44, 45, 46, 47].map((n) => ({ n, you: false })))
  const [counters, setCounters] = useState([40, 41])
  const [flash, setFlash] = useState(null)
  const [mine, setMine] = useState(null)
  const [called, setCalled] = useState(null)

  const queueRef = useRef(queue)
  queueRef.current = queue

  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => {
      const q = queueRef.current
      if (!q.length) return
      const [head, ...rest] = q
      const c = Math.random() > 0.5 ? 0 : 1
      // Walk-in customers keep the line moving
      if (rest.length < 5 && Math.random() > 0.35) rest.push({ n: next.current++, you: false })
      setQueue(rest)
      setCounters((cs) => cs.map((v, i) => (i === c ? head.n : v)))
      setFlash(c)
      if (head.you) setCalled(c + 1)
    }, 2600)
    return () => clearInterval(t)
  }, [inView])

  useEffect(() => {
    if (!called) return
    const t = setTimeout(() => {
      setCalled(null)
      setMine(null)
    }, 4000)
    return () => clearTimeout(t)
  }, [called])

  function takeToken() {
    if (mine) return
    const n = next.current++
    setMine(n)
    setQueue((q) => [...q, { n, you: true }])
  }

  const ahead = mine ? queue.findIndex((t) => t.you) : -1

  return (
    <div ref={ref} className="relative rounded-[28px] border border-white/10 bg-white/[0.05] p-5 md:p-7">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-white/50">WaitLess · demo clinic</div>
          <div className="font-display text-xl font-semibold">Live queue</div>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> live
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {counters.map((n, i) => (
          <motion.div
            key={i}
            animate={flash === i ? { borderColor: ['rgba(255,106,43,1)', 'rgba(255,255,255,0.1)'] } : {}}
            transition={{ duration: 1.4 }}
            onAnimationComplete={() => setFlash(null)}
            className="rounded-2xl border border-white/10 bg-black/30 p-3 min-[400px]:p-4"
          >
            <div className="text-xs text-white/50">Counter {i + 1} · now serving</div>
            <div className="relative mt-1 h-12 overflow-hidden whitespace-nowrap font-display text-lg font-bold min-[350px]:text-2xl min-[400px]:text-3xl sm:text-4xl">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={n}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -40, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                  className={n === mine ? 'text-[#ff6a2b]' : ''}
                >
                  A-{String(n).padStart(3, '0')}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 text-xs text-white/50">Waiting · {queue.length}</div>
      <motion.ul layout className="mt-2 flex min-h-[44px] flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {queue.map((t) => (
            <motion.li
              key={t.n}
              layout
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              className={`rounded-full px-3 py-1.5 font-mono text-xs ${t.you ? 'bg-[#ff6a2b] font-semibold text-[#0d0c0b]' : 'bg-white/10 text-white/80'}`}
            >
              A-{String(t.n).padStart(3, '0')}
              {t.you && ' · you'}
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <div className="mt-6 flex min-h-[52px] items-center justify-between gap-4 rounded-2xl bg-black/30 p-3 pl-4">
        <AnimatePresence mode="wait">
          {called ? (
            <motion.div key="called" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-sm text-emerald-300">
              <Check size={16} /> It's your turn! Head to counter {called}.
            </motion.div>
          ) : mine ? (
            <motion.div key="waiting" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm">
              <span className="text-white/60">Your token </span>
              <b>A-{String(mine).padStart(3, '0')}</b>
              <span className="text-white/60"> · {ahead} ahead · ~{Math.max(1, ahead * MINUTES_PER_TOKEN)} min</span>
            </motion.div>
          ) : (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-white/60">
              Try it: join the queue like a customer would.
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={takeToken}
          disabled={!!mine}
          className="flex shrink-0 items-center gap-2 rounded-full bg-[#ff6a2b] px-4 py-2 text-sm font-medium text-[#0d0c0b] transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
        >
          <Ticket size={15} /> Take a token
        </button>
      </div>
    </div>
  )
}

const FLASHCARDS = [
  { q: 'What does a page table map?', a: 'Virtual page numbers to physical frame numbers.' },
  { q: 'Why does TCP use a three-way handshake?', a: 'Both sides agree on starting sequence numbers before data flows.' },
  { q: 'What makes a schema 3NF?', a: 'No non-key column depends on another non-key column.' },
]

/* A tiny StuHub: one uploaded PDF and its AI flashcards, click to flip */
function StuHubDemo() {
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [coins, setCoins] = useState(12)
  const card = FLASHCARDS[i]

  function next() {
    setFlipped(false)
    setI((v) => (v + 1) % FLASHCARDS.length)
  }

  return (
    <div className="rounded-[24px] border border-white/10 bg-black/25 p-5 md:p-6">
      <div className="mb-5 flex items-center justify-between font-mono text-[11px] text-white/50">
        <span>stuhub / materials / CS301</span>
        <span className="rounded-full bg-[#e5b85c]/15 px-2.5 py-1 text-[#e5b85c]">🪙 {coins} coins</span>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <span className="flex h-12 w-10 shrink-0 items-center justify-center rounded-md bg-[#e5b85c] font-mono text-[10px] font-bold text-ink">PDF</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">Operating Systems: Unit 3 notes.pdf</div>
          <div className="mt-0.5 font-mono text-[11px] text-white/50">★ 4.6 · 128 downloads · #memory #paging</div>
        </div>
      </div>

      <div className="mt-5 text-xs text-white/50">AI flashcards · {i + 1} / {FLASHCARDS.length}</div>
      <button
        onClick={() => setFlipped((f) => !f)}
        style={{ perspective: 900 }}
        className="mt-2 block h-36 w-full text-left"
        aria-label={flipped ? 'Show question' : 'Show answer'}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative h-full w-full"
        >
          <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#e5b85c]/40 bg-[#e5b85c]/10 p-5 [backface-visibility:hidden]">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#e5b85c]">Question</span>
            <span className="font-display text-lg font-semibold leading-snug">{card.q}</span>
          </div>
          <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.06] p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">Answer</span>
            <span className="text-base leading-snug text-white/90">{card.a}</span>
          </div>
        </motion.div>
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-white/50">Tap the card to flip it</span>
        <div className="flex gap-2">
          <button
            onClick={() => setCoins((c) => Math.max(0, c - 1))}
            disabled={!coins}
            className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 transition-colors hover:border-[#e5b85c] disabled:opacity-40"
          >
            Summarise · 1 🪙
          </button>
          <button onClick={next} className="rounded-full bg-[#e5b85c] px-3 py-1.5 text-xs font-medium text-ink transition-transform hover:scale-105">
            Next card
          </button>
        </div>
      </div>
    </div>
  )
}

/* A browser window showing a real screenshot of this site's hero */
function PortfolioDemo() {
  return (
    <div className="group overflow-hidden rounded-[24px] border border-white/10 bg-black/25">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 truncate rounded-full bg-white/[0.06] px-3 py-1 font-mono text-[11px] text-white/50">avinash.dev</span>
        <button
          onClick={() => scrollTo('#home')}
          className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[10px] text-white/70 transition-colors hover:border-[#7aa2ff] hover:text-white"
        >
          ↑ see it live
        </button>
      </div>
      <div className="relative overflow-hidden">
        <img
          src="/images/portfolio-hero.webp"
          alt="Screenshot of this portfolio's hero section, with the name, photo card and draggable tech stickers"
          loading="lazy"
          width={2000}
          height={1078}
          className="block w-full transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white/80">
          Hero · dark mode
        </span>
      </div>
    </div>
  )
}

const demos = { WaitLess: QueueDemo, StuHub: StuHubDemo, 'This portfolio': PortfolioDemo }
const accents = { WaitLess: '#ff6a2b', StuHub: '#e5b85c', 'This portfolio': '#7aa2ff' }

/* Where a stacking card pins. A card that fits on screen pins just under the navbar,
   each one a little lower so the edges of earlier cards peek out. A card taller than
   the screen (phones) pins once its bottom reaches the bottom of the screen, so the
   whole card is seen before the next one slides over it. */
function useStickyTop(index) {
  const ref = useRef(null)
  const preferred = (window.innerWidth < 768 ? 76 : 96) + index * 28
  const [value, setValue] = useState(preferred)

  useEffect(() => {
    const el = ref.current
    function measure() {
      const base = (window.innerWidth < 768 ? 76 : 96) + index * 28
      const fitsAt = window.innerHeight - el.offsetHeight - 16
      setValue(Math.min(base, fitsAt))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [index])

  return { ref, value }
}

/* One project card that pins under the navbar while the next one slides over it */
function StackCard({ project, index, total, progress }) {
  const accent = accents[project.name] ?? '#ff6a2b'
  const Demo = demos[project.name]
  // Cards underneath shrink and dim a little as the stack grows on top of them
  const start = index / total
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - index) * 0.04])
  const dim = useTransform(progress, [start, 1], [0, (total - 1 - index) * 0.25])
  // Reduced motion: cards still stack, but nothing shrinks or dims while scrolling
  const reduce = useReducedMotion()
  const top = useStickyTop(index)

  return (
    <div ref={top.ref} className="sticky mb-8 lg:mb-16" style={{ top: top.value }}>
      <motion.article
        style={{ scale: reduce ? 1 : scale, borderTopColor: accent }}
        className="relative origin-top overflow-hidden rounded-[28px] border border-t-2 border-white/10 bg-[#151210] p-6 shadow-2xl shadow-black/50 will-change-transform md:p-10 lg:p-12"
      >
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full opacity-25"
          style={{ background: `radial-gradient(circle, ${accent}, transparent 65%)` }}
        />
        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <div className="flex items-center justify-between font-mono text-xs" style={{ color: accent }}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <span className="text-paper/50">{project.year}</span>
            </div>
            <h3 className="mt-4 font-display text-5xl font-extrabold tracking-tight md:text-7xl">{project.name}</h3>
            <div className="mt-3 font-mono text-xs uppercase tracking-[0.2em]" style={{ color: accent }}>
              {project.kicker}
            </div>
            <p className="mt-5 max-w-xl leading-relaxed text-paper/70 md:text-lg">{project.summary}</p>

            <ul className="mt-6 space-y-2.5">
              {project.points.map((p) => (
                <li key={p} className="flex gap-3 text-sm text-paper/85 md:text-base">
                  <span className="mt-[0.7em] h-px w-3 shrink-0" style={{ background: accent }} />
                  {p}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <span key={s} className="rounded-md border border-white/15 px-3 py-1 font-mono text-xs text-paper/80">
                  {s}
                </span>
              ))}
            </div>

            {project.github && (
              <div className="mt-8 [&_a]:bg-paper [&_a]:text-ink">
                <PillButton href={project.github} external cursor="Code">
                  <SiGithub size={16} /> View on GitHub
                </PillButton>
              </div>
            )}
          </div>

          {Demo && <Demo />}
        </div>
        {/* Darkens this card as later ones stack over it */}
        <motion.div style={{ opacity: reduce ? 0 : dim }} className="pointer-events-none absolute inset-0 bg-black" />
      </motion.article>
    </div>
  )
}

export default function Featured() {
  const stackRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ['start start', 'end end'] })
  const all = [{ ...featured, name: 'WaitLess' }, ...moreFeatured]

  return (
    <section id="work" className="px-2 md:px-4">
      {/* overflow-clip (not hidden) so the sticky cards still stick */}
      <div className="relative overflow-clip rounded-[32px] bg-ink px-4 py-24 text-paper md:rounded-[48px] md:px-12 md:py-32">
        <div className="pointer-events-none absolute -right-60 -top-60 h-[760px] w-[760px] rounded-full bg-[radial-gradient(circle,rgba(255,106,43,0.28),transparent_65%)]" />
        <div className="pointer-events-none absolute -bottom-60 -left-40 h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(52,211,153,0.12),transparent_65%)]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="text-paper/60">
            <SectionLabel index="02">Featured projects</SectionLabel>
          </div>
          <Reveal>
            <h2 className="mb-14 font-display text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
              Things I'm <span className="font-serif font-normal italic text-[#ff6a2b]">proud of.</span>
            </h2>
          </Reveal>

          <div ref={stackRef} className="relative">
            {all.map((p, i) => (
              <StackCard key={p.name} project={p} index={i} total={all.length} progress={scrollYProgress} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
