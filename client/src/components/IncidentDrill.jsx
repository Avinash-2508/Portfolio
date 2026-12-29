import { useRef, useState } from 'react'
import { Activity, CircleAlert, CircleCheck, Database, Globe, Play, RotateCcw, Search, Terminal } from 'lucide-react'

const stages = {
  ready: {
    health: 'Healthy',
    instruction: 'Apply a bad API configuration and watch the readiness probe.',
    action: 'Simulate failed release',
    ActionIcon: Play,
    next: 'failed',
    events: [{ source: 'probe', message: 'GET /ready → 200 OK', level: 'ok' }],
  },
  failed: {
    health: 'Degraded',
    instruction: 'The web app is serving pages. Check why the API is failing readiness.',
    action: 'Inspect API logs',
    ActionIcon: Search,
    next: 'diagnosed',
    events: [
      { source: 'release', message: 'Applied a new API configuration.', level: 'info' },
      { source: 'probe', message: 'GET /ready → 503 Service Unavailable', level: 'error' },
    ],
  },
  diagnosed: {
    health: 'Degraded',
    instruction: 'The volume is attached. The API configuration is missing the path to it.',
    action: 'Roll back config',
    ActionIcon: RotateCcw,
    next: 'recovered',
    events: [{ source: 'api', message: 'Readiness failed. Storage path missing from configuration.', level: 'error' }],
  },
  restarted: {
    health: 'Degraded',
    instruction: 'Restarting loaded the same faulty configuration. Restore the last working one.',
    action: 'Roll back config',
    ActionIcon: RotateCcw,
    next: 'recovered',
    events: [{ source: 'restart', message: 'Restarted with the same config. GET /ready → 503.', level: 'error' }],
  },
  recovered: {
    health: 'Recovered',
    instruction: 'The API passes readiness again. The data volume stayed attached throughout.',
    action: 'Reset drill',
    ActionIcon: RotateCcw,
    next: 'ready',
    events: [
      { source: 'rollback', message: 'Restored the last working API configuration.', level: 'info' },
      { source: 'probe', message: 'GET /ready → 200 OK', level: 'ok' },
    ],
  },
}

export default function IncidentDrill({ hidden }) {
  const [history, setHistory] = useState(['ready'])
  const actionButton = useRef(null)
  const current = history.at(-1)
  const { health, instruction, action, ActionIcon, next } = stages[current]
  const degraded = health === 'Degraded'
  const HealthIcon = degraded ? CircleAlert : CircleCheck
  const events = history.flatMap((stage) => stages[stage].events)

  function advance() {
    setHistory((previous) => next === 'ready' ? ['ready'] : [...previous, next])
  }

  function restart() {
    setHistory((previous) => [...previous, 'restarted'])
    actionButton.current?.focus()
  }

  return (
    <div hidden={hidden} className="lab-incident">
      <div className="lab-content">
        <div className="lab-context">
          <h3>Canteen incident drill</h3>
          <span>Simulation</span>
        </div>

        <dl className="incident-checks" aria-label="Service health checks">
          <div>
            <dt><Globe size={15} aria-hidden /> Web</dt>
            <dd>200 OK</dd>
          </div>
          <div data-degraded={degraded}>
            <dt><Activity size={15} aria-hidden /> API readiness</dt>
            <dd>{degraded ? '503 Unavailable' : '200 OK'}</dd>
          </div>
          <div>
            <dt><Database size={15} aria-hidden /> Volume</dt>
            <dd>Attached</dd>
          </div>
        </dl>

        <div className="incident-console">
          <div className="incident-console-heading"><Terminal size={14} aria-hidden /> Event log</div>
          <ol aria-label="Incident event log">
            {events.map(({ source, message, level }, index) => (
              <li key={index} data-level={level}>
                <span>{source}</span>
                <span>{message}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="incident-controls">
        <div aria-live="polite" aria-atomic="true" className="incident-instructions">
          <strong data-degraded={degraded}><HealthIcon size={14} aria-hidden /> {health}</strong>
          <p>{instruction}</p>
        </div>
        <div className="incident-actions">
          {current === 'diagnosed' && (
            <button type="button" className="incident-secondary" onClick={restart}>
              Try restart
            </button>
          )}
          <button ref={actionButton} type="button" className="lab-run" onClick={advance}>
            <ActionIcon size={15} aria-hidden /> {action}
          </button>
        </div>
      </div>
    </div>
  )
}
