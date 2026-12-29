import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, cancelFrame, frame } from 'framer-motion'
import Lenis from 'lenis'
import { setLenis, prefersReducedMotion } from './lib/scroll'
import { Cursor, Preloader, ScrollProgress } from './components/ui'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About, { Marquee } from './components/About'
import Featured from './components/Featured'
import Projects from './components/Projects'
import InfrastructureLab from './components/InfrastructureLab'
import CloudLearning from './components/CloudLearning'
import Skills from './components/Skills'
import Journey from './components/Journey'
import Contact from './components/Contact'

export default function App() {
  // The intro plays on every load (skipped only for visitors who ask for reduced motion)
  const [loading, setLoading] = useState(() => !prefersReducedMotion())
  const done = useCallback(() => setLoading(false), [])

  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({ lerp: 0.1 })
    setLenis(lenis)
    // Step Lenis inside Framer Motion's frame loop, so scroll-linked animations
    // read the new scroll position in the same frame instead of one frame late
    const update = ({ timestamp }) => lenis.raf(timestamp)
    frame.update(update, true)
    return () => {
      cancelFrame(update)
      lenis.destroy()
      setLenis(null)
    }
  }, [])

  return (
    // reducedMotion="user": if the visitor's OS asks for less motion, Framer skips
    // movement and scaling and keeps only fades
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{loading && <Preloader onDone={done} />}</AnimatePresence>
      <Cursor />
      <ScrollProgress />
      {!loading && (
        <>
          <Navbar />
          <main>
            <Hero />
            <Marquee />
            <About />
            <Featured />
            <Projects />
            <section id="lab" aria-labelledby="lab-section-heading" className="mx-auto max-w-7xl px-4 pb-28 md:px-8 md:pb-36">
              <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-14">
                <div>
                  <h2 id="lab-section-heading" className="font-display text-5xl font-extrabold tracking-tight md:text-7xl">
                    Cloud &amp; <span className="font-serif font-normal italic text-accent">DevOps</span>
                  </h2>
                  <p className="mt-5 max-w-sm text-base leading-relaxed text-muted md:text-lg">
                    Trace a request through my Canteen Pre-order app, practice recovering from an API outage, or deploy a simulated Azure environment based on my AZ-104 topics.
                  </p>
                </div>
                <InfrastructureLab />
              </div>
            </section>
            <CloudLearning />
            <Skills />
            <Journey />
            <Contact />
          </main>
        </>
      )}
    </MotionConfig>
  )
}
