import { Boxes, Check, Cloud, GitBranch, Workflow } from 'lucide-react'
import { SiKubernetes } from 'react-icons/si'
import { cloudLearning } from '../data/content'
import { Reveal, SectionLabel } from './ui'

const icons = { azure: Cloud, containers: Boxes, automation: Workflow, kubernetes: SiKubernetes, pipelines: GitBranch }

export default function CloudLearning() {
  return (
    <section id="cloud-learning" className="mx-auto max-w-7xl px-4 pb-28 md:px-8 md:pb-36">
      <SectionLabel index="04">Cloud learning</SectionLabel>
      <Reveal>
        <h2 className="max-w-4xl font-display text-5xl font-extrabold tracking-tight md:text-7xl">
          What I've learned in the <span className="font-serif font-normal italic text-accent">cloud</span>
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-4 lg:grid-cols-3">
        {cloudLearning.learned.map((item, i) => {
          const Icon = icons[item.icon]
          return (
            <Reveal
              key={item.title}
              delay={i * 0.08}
              className="flex flex-col rounded-3xl border border-line bg-card p-6 transition-colors hover:border-accent md:p-8"
            >
              <Icon size={28} className="text-accent" aria-hidden />
              <h3 className="mt-6 font-display text-2xl font-bold">{item.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{item.takeaway}</p>
              <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-sm">
                {item.topics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2.5">
                    <Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                    {topic}
                  </li>
                ))}
              </ul>
            </Reveal>
          )
        })}
      </div>

      <Reveal className="mt-4 rounded-3xl border border-line bg-card p-6 md:p-8">
        <h3 className="font-display text-2xl font-bold">Going deeper now</h3>
        <div className="mt-6 grid gap-6 md:grid-cols-2 md:gap-10">
          {cloudLearning.current.map((item) => {
            const Icon = icons[item.icon]
            return (
              <div key={item.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-bg text-accent">
                  <Icon size={20} aria-hidden />
                </span>
                <div>
                  <h4 className="font-display text-lg font-semibold">{item.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.goal}</p>
                </div>
              </div>
            )
          })}
        </div>
      </Reveal>
    </section>
  )
}
