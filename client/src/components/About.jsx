import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { about, profile, marquee } from '../data/content'
import { Reveal, SectionLabel, CountUp } from './ui'

/* Two tilted rows of skills scrolling in opposite directions */
export function Marquee() {
  const row = (reverse) => (
    <div className={`flex w-max ${reverse ? 'animate-marquee-rev' : 'animate-marquee'}`}>
      {[...marquee, ...marquee].map((item, i) => (
        <span key={i} className="flex items-center gap-6 px-6 font-display text-2xl font-semibold md:text-4xl">
          {item}
          <span className="text-accent">✦</span>
        </span>
      ))}
    </div>
  )
  return (
    <div className="relative py-10" aria-hidden>
      <div className="-rotate-2 overflow-hidden border-y border-line bg-fg py-4 text-bg">{row(false)}</div>
      <div className="mt-[-12px] rotate-1 overflow-hidden border-y border-line bg-accent py-4 text-ink">{row(true)}</div>
    </div>
  )
}

/* Each word brightens as the paragraph scrolls past */
function ScrollText({ text }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className="flex flex-wrap font-display text-xl leading-snug font-medium md:text-[1.7rem]">
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  )
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.18, 1])
  return (
    <motion.span style={{ opacity }} className="mr-[0.27em] mt-1">
      {children}
    </motion.span>
  )
}

/* Polaroid stack: drag a photo away or click it to send it to the back */
function PhotoStack() {
  const [order, setOrder] = useState(profile.photos.stack.map((_, i) => i))
  const tilts = [-6, 4, -2]
  // On touch screens drag sideways only, so swiping up or down over the photo still scrolls the page
  const [dragMode] = useState(() => (window.matchMedia('(pointer: coarse)').matches ? 'x' : true))

  function sendToBack(idx) {
    setOrder((o) => [...o.filter((i) => i !== idx), idx])
  }

  return (
    <div className="relative mx-auto h-[440px] w-full max-w-[340px] md:h-[500px]">
      {order.map((idx, pos) => {
        const p = profile.photos.stack[idx]
        const top = pos === 0
        return (
          <motion.figure
            key={p.src}
            drag={top && dragMode}
            dragSnapToOrigin
            onDragEnd={(_, info) => Math.hypot(info.offset.x, info.offset.y) > 90 && sendToBack(idx)}
            onClick={() => top && sendToBack(idx)}
            data-cursor={top ? 'Drag' : undefined}
            animate={{ rotate: tilts[pos], scale: 1 - pos * 0.05, y: pos * 18, zIndex: 10 - pos }}
            whileHover={top ? { scale: 1.03, rotate: 0 } : undefined}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="absolute inset-x-0 top-0 rounded-2xl border border-line bg-card p-3 pb-12 shadow-2xl shadow-black/15"
          >
            <img src={p.src} alt={p.caption} draggable={false} decoding="async" className="pointer-events-none h-[340px] w-full rounded-xl object-cover md:h-[400px]" />
            <figcaption className="absolute inset-x-0 bottom-3 text-center font-serif text-xl italic text-muted">{p.caption}</figcaption>
          </motion.figure>
        )
      })}
      <p className="absolute -bottom-10 inset-x-0 text-center font-mono text-[11px] uppercase tracking-widest text-muted">
        drag or tap the photo
      </p>
    </div>
  )
}

export default function About() {
  return (
    <section id="about" className="relative mx-auto max-w-7xl px-4 py-28 md:px-8 md:py-36">
      <div className="grid items-start gap-16 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="lg:sticky lg:top-28">
          <PhotoStack />
        </Reveal>

        <div>
          <SectionLabel index="01">About</SectionLabel>
          <Reveal>
            <h2 className="font-display text-5xl font-extrabold tracking-tight md:text-7xl">
              Hey, I'm Avinash<span className="font-serif font-normal italic text-accent">.</span>
            </h2>
          </Reveal>

          <div className="mt-10 space-y-8">
            {about.paragraphs.map((p) => (
              <ScrollText key={p} text={p} />
            ))}
          </div>

          <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line">
            {about.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="bg-bg p-6 md:p-8">
                <div className="font-display text-4xl font-bold md:text-5xl">
                  <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
                </div>
                <div className="mt-2 text-sm text-muted">{s.label}</div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8 flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-2 font-mono text-xs uppercase tracking-widest text-muted">I speak</span>
            {about.languages.map((l) => (
              <span key={l} className="rounded-full border border-line px-4 py-1.5">
                {l}
              </span>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
