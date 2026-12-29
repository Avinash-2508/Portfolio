import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Award, BadgeCheck } from 'lucide-react'
import {
  SiReact, SiNodedotjs, SiExpress, SiPostgresql, SiTailwindcss, SiPrisma, SiSocketdotio, SiJavascript,
  SiPython, SiGit, SiGithub, SiPodman, SiLinux, SiNginx, SiRedhat, SiDocker, SiKubernetes, SiTerraform,
} from 'react-icons/si'
import { DiJava } from 'react-icons/di'
import { VscVscode, VscAzure } from 'react-icons/vsc'
import { skillGroups, certifications } from '../data/content'
import { Reveal, SectionLabel } from './ui'

const icons = {
  React: SiReact, 'Node.js': SiNodedotjs, Express: SiExpress, PostgreSQL: SiPostgresql, 'Tailwind CSS': SiTailwindcss,
  Prisma: SiPrisma, 'Socket.IO': SiSocketdotio, JavaScript: SiJavascript, Python: SiPython, Java: DiJava, Git: SiGit,
  GitHub: SiGithub, Podman: SiPodman, Docker: SiDocker, Kubernetes: SiKubernetes, Terraform: SiTerraform, Azure: VscAzure, Linux: SiLinux, 'VS Code': VscVscode, nginx: SiNginx,
}

const terminalScript = [
  { cmd: 'podman build -t waitless-api ./server', out: 'STEP 7/7: CMD ["node","index.js"]  ✔ built' },
  { cmd: 'podman network create waitless-net', out: 'waitless-net' },
  { cmd: 'podman volume create pgdata', out: 'pgdata' },
  { cmd: 'podman run -d --net waitless-net -v pgdata:/var/lib/postgresql/data postgres:16', out: '3f9c1a2e7b…  running' },
  { cmd: 'podman ps --format "{{.Names}}  {{.Status}}"', out: 'waitless-api  Up 2 minutes\nwaitless-db   Up 2 minutes' },
]

/* Types out container commands like a real shell session */
function Terminal() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [lines, setLines] = useState([])
  const [typing, setTyping] = useState('')

  useEffect(() => {
    if (!inView) return
    let cancelled = false
    const wait = (ms) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      while (!cancelled) {
        setLines([])
        for (const step of terminalScript) {
          for (let i = 1; i <= step.cmd.length && !cancelled; i++) {
            setTyping(step.cmd.slice(0, i))
            await wait(22 + Math.random() * 30)
          }
          await wait(250)
          if (cancelled) return
          setTyping('')
          setLines((l) => [...l, { t: 'cmd', v: step.cmd }, { t: 'out', v: step.out }].slice(-10))
          await wait(500)
        }
        await wait(3000)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [inView])

  return (
    <div ref={ref} className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b0a] text-[#e8e4dc]">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-[11px] text-white/40">avinash@fedora: ~/waitless</span>
      </div>
      <div className="flex-1 space-y-1 overflow-hidden p-4 font-mono text-[12px] leading-relaxed md:text-[13px]">
        {lines.map((l, i) =>
          l.t === 'cmd' ? (
            <div key={i}>
              <span className="text-[#ff6a2b]">❯</span> {l.v}
            </div>
          ) : (
            <div key={i} className="whitespace-pre-wrap text-emerald-300/80">
              {l.v}
            </div>
          ),
        )}
        <div>
          <span className="text-[#ff6a2b]">❯</span> {typing}
          <span className="caret ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-[#e8e4dc]" />
        </div>
      </div>
    </div>
  )
}

function Tile({ children, className = '', delay = 0 }) {
  return (
    <Reveal delay={delay} className={`rounded-3xl border border-line bg-card p-6 md:p-8 ${className}`}>
      {children}
    </Reveal>
  )
}

function Chip({ name }) {
  const Icon = icons[name]
  return (
    <motion.span
      whileHover={{ y: -4, rotate: -2 }}
      className="inline-flex items-center gap-2 rounded-2xl border border-line bg-bg px-4 py-2.5 text-sm transition-colors hover:border-accent"
      data-hover
    >
      {Icon && <Icon size={16} className="text-accent" />}
      {name}
    </motion.span>
  )
}

const certBrands = {
  redhat: {
    Icon: SiRedhat,
    iconClass: 'text-[#ee0000]',
    base: '#1a0606',
    glow: 'radial-gradient(500px circle at var(--mx) var(--my), rgba(238,0,0,.55), transparent 45%), conic-gradient(from 120deg at var(--mx) var(--my), rgba(255,106,43,.25), rgba(163,214,182,.18), rgba(120,140,255,.2), rgba(255,106,43,.25))',
  },
  azure: {
    Icon: VscAzure,
    iconClass: 'text-[#3ea0f2]',
    base: '#04111f',
    glow: 'radial-gradient(500px circle at var(--mx) var(--my), rgba(0,120,212,.6), transparent 45%), conic-gradient(from 200deg at var(--mx) var(--my), rgba(80,230,255,.22), rgba(120,140,255,.22), rgba(163,214,182,.15), rgba(80,230,255,.22))',
  },
}

/* Holographic certificate that shifts its sheen with the mouse */
function CertCard({ c }) {
  const brand = certBrands[c.brand]
  function onMove(e) {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  return (
    <div
      onMouseMove={onMove}
      data-cursor={c.code}
      className="relative h-full overflow-hidden rounded-3xl p-6 text-white md:p-8"
      style={{ '--mx': '50%', '--my': '30%', backgroundColor: brand.base }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-70 mix-blend-screen" style={{ background: brand.glow }} />
      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between">
          <brand.Icon size={40} className={brand.iconClass} />
          <span className="rounded-full border border-white/20 px-3 py-1 font-mono text-xs">{c.code}</span>
        </div>
        <div className="mt-auto pt-10">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/60">
            <BadgeCheck size={14} className="text-emerald-300" /> Certified · {c.issuer}
          </div>
          <h3 className="mt-2 font-display text-3xl font-bold leading-tight md:text-4xl">{c.title}</h3>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {c.topics.map((t) => (
              <span key={t} className="rounded-full bg-white/10 px-3 py-1 text-xs">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-7xl px-4 pb-28 md:px-8 md:pb-36">
      <SectionLabel index="05">Skills & certifications</SectionLabel>
      <Reveal>
        <h2 className="max-w-3xl font-display text-5xl font-extrabold tracking-tight md:text-7xl">
          From <span className="font-serif font-normal italic text-accent">schema</span> to <span className="font-serif font-normal italic text-accent">shipped</span>
        </h2>
      </Reveal>

      <div className="mt-14 grid auto-rows-[minmax(0,auto)] gap-4 md:grid-cols-6">
        <Tile className="md:col-span-4">
          <div className="font-mono text-xs uppercase tracking-widest text-muted">Full-stack toolkit</div>
          <h3 className="mt-2 font-display text-2xl font-bold">I build the whole thing.</h3>
          <div className="mt-6 flex flex-wrap gap-2">
            {skillGroups.fullstack.map((s) => (
              <Chip key={s} name={s} />
            ))}
          </div>
        </Tile>

        <Tile className="md:col-span-2" delay={0.08}>
          <div className="font-mono text-xs uppercase tracking-widest text-muted">Languages</div>
          <div className="mt-4 space-y-3">
            {skillGroups.languages.map((l) => {
              const Icon = icons[l]
              return (
                <div key={l} className="group flex items-center justify-between border-b border-line pb-3 last:border-0" data-hover>
                  <span className="font-display text-2xl font-semibold transition-transform duration-300 group-hover:translate-x-2">{l}</span>
                  <Icon size={22} className="text-muted transition-colors group-hover:text-accent" />
                </div>
              )
            })}
          </div>
        </Tile>

        {certifications.featured.map((c, i) => (
          <Reveal key={c.code} className="min-h-[300px] md:col-span-3" delay={i * 0.08}>
            <CertCard c={c} />
          </Reveal>
        ))}

        {/* Fixed height on phones: the typed lines wrap there, and a growing box would make the page jump */}
        <Reveal className="h-[480px] md:col-span-4 md:h-auto md:min-h-[300px]">
          <Terminal />
        </Reveal>

        <Tile className="md:col-span-2" delay={0.08}>
          <div className="font-mono text-xs uppercase tracking-widest text-muted">Cloud, DevOps & tools</div>
          <div className="mt-6 flex flex-wrap gap-2">
            {skillGroups.tools.map((s) => (
              <Chip key={s} name={s} />
            ))}
          </div>
        </Tile>

        <Tile className="md:col-span-6">
          <div className="font-mono text-xs uppercase tracking-widest text-muted">Core CS</div>
          <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-display text-xl font-semibold md:text-2xl">
            {skillGroups.core.map((c, i) => (
              <li key={c} className="text-fg/80">
                {c}
                {i < skillGroups.core.length - 1 && <span className="ml-3 text-accent">/</span>}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">Currently sharpening: DSA, one problem a day.</p>
        </Tile>

        <Tile className="md:col-span-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted">
            <Award size={14} /> More certificates & achievements
          </div>
          <div className="mt-6 grid gap-px overflow-hidden rounded-2xl bg-line sm:grid-cols-2 lg:grid-cols-4">
            {certifications.others.map((c) => (
              <div key={c.title} className="group bg-card p-5 transition-colors hover:bg-bg">
                <div className="font-display text-lg font-semibold leading-snug">{c.title}</div>
                <div className="mt-1 text-sm text-muted">{c.issuer}</div>
              </div>
            ))}
          </div>
        </Tile>
      </div>
    </section>
  )
}
