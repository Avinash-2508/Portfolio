import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { journey } from '../data/content'
import { Reveal, SectionLabel } from './ui'

export default function Journey() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 25 })

  return (
    <section id="journey" className="mx-auto max-w-5xl px-4 pb-28 md:px-8 md:pb-36">
      <SectionLabel index="06">Journey</SectionLabel>
      <Reveal>
        <h2 className="font-display text-5xl font-extrabold tracking-tight md:text-7xl">
          How I got <span className="font-serif font-normal italic text-accent">here</span>
        </h2>
      </Reveal>

      <div ref={ref} className="relative mt-16 pl-8 md:pl-0">
        {/* The line fills as you scroll */}
        <div className="absolute bottom-0 left-[7px] top-0 w-px bg-line md:left-1/2" />
        <motion.div style={{ scaleY }} className="absolute bottom-0 left-[7px] top-0 w-px origin-top bg-accent md:left-1/2" />

        <div className="space-y-12">
          {journey.map((j, i) => {
            const right = i % 2 === 1
            return (
              <div key={j.title} className={`relative md:grid md:grid-cols-2 md:gap-16 ${right ? '' : 'md:text-right'}`}>
                <motion.span
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, margin: '-40% 0px' }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="absolute -left-8 top-2 h-[15px] w-[15px] rounded-full border-[3px] border-bg bg-accent ring-1 ring-accent md:left-1/2 md:-translate-x-1/2"
                />
                <Reveal className={right ? 'md:col-start-2' : ''} y={24}>
                  <div className="font-mono text-xs uppercase tracking-widest text-accent">{j.when}</div>
                  <h3 className="mt-2 font-display text-2xl font-bold md:text-3xl">{j.title}</h3>
                  <div className="mt-1 text-muted">{j.place}</div>
                  <p className="mt-3 inline-block rounded-2xl border border-line bg-card px-4 py-2 text-sm">{j.note}</p>
                </Reveal>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
