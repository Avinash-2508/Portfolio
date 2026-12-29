import { useEffect, useState } from 'react'
import { Activity, ArrowRight, Box, Check, Cloud, Database, Globe, Network, Play, RotateCw, Server, ShieldCheck, Terminal } from 'lucide-react'
import IncidentDrill from './IncidentDrill'
import '../infrastructure-lab.css'

const views = [
  { id: 'podman', label: 'Podman' },
  { id: 'azure', label: 'Azure' },
  { id: 'incident', label: 'Incident drill' },
]

const podmanNodes = [
  { key: 'browser', Icon: Globe, label: 'Browser', detail: 'Customers open the canteen app and send requests to nginx.' },
  { key: 'web', Icon: Box, label: 'nginx + React', detail: 'The web container serves React and forwards API requests to Express.' },
  { key: 'api', Icon: Server, label: 'Express API', detail: 'The API container handles orders over the shared Podman network.' },
  { key: 'volume', Icon: Database, label: 'Podman volume', detail: 'The volume keeps application data between container runs.' },
]

const azureNodes = [
  { key: 'identity', Icon: ShieldCheck, label: 'Entra ID', detail: 'Manage users, roles and access with Microsoft Entra ID and Azure RBAC.' },
  { key: 'networking', Icon: Network, label: 'VNet + NSG', detail: 'The virtual network isolates resources in subnets. Network security groups filter the traffic.' },
  { key: 'compute', Icon: Server, label: 'Virtual machine', detail: 'The VM runs the workload on managed disks inside the subnet.' },
  { key: 'storage', Icon: Database, label: 'Storage account', detail: 'Storage accounts hold blobs and files, with access controlled by roles.' },
  { key: 'operations', Icon: Activity, label: 'Azure Monitor', detail: 'Azure Monitor collects metrics and raises alerts. Backup policies cover recovery.' },
]

const podmanSteps = [
  { label: 'Build', command: 'podman build', status: 'Build the web and API images', node: 'web' },
  { label: 'Network', command: 'podman network create', status: 'Create the shared network', node: 'api' },
  { label: 'Start', command: 'podman run', status: 'Start both containers with persistent storage', node: 'volume' },
  { label: 'Check', command: 'podman ps', status: 'Check that the containers are running', node: 'api' },
]

const azureSteps = [
  { label: 'Network', command: 'az network vnet create', status: 'Create the virtual network and subnet', node: 'networking' },
  { label: 'VM', command: 'az vm create', status: 'Start a virtual machine in the subnet', node: 'compute' },
  { label: 'Storage', command: 'az storage account create', status: 'Create the storage account', node: 'storage' },
  { label: 'Monitor', command: 'az monitor metrics alert create', status: 'Add an alert on VM metrics', node: 'operations' },
]

/* Steps through a simulated deployment, highlighting the matching node */
function useDeployment(steps, selectNode) {
  const [phase, setPhase] = useState(-1)

  useEffect(() => {
    if (phase < 0 || phase >= steps.length) return
    const timeout = setTimeout(() => {
      const next = phase + 1
      setPhase(next)
      if (next < steps.length) selectNode(steps[next].node)
    }, 900)
    return () => clearTimeout(timeout)
  }, [phase, steps, selectNode])

  function run() {
    selectNode(steps[0].node)
    setPhase(0)
  }

  return { steps, phase, run }
}

function Node({ node, active, pending, onSelect }) {
  const { Icon, label, key } = node
  return (
    <button type="button" className="lab-node" data-pending={pending} aria-pressed={active} onClick={() => onSelect(key)}>
      <Icon size={20} aria-hidden />
      <span>{label}</span>
    </button>
  )
}

function PodmanMap({ selected, onSelect }) {
  const [browser, web, api, volume] = podmanNodes
  return (
    <div className="lab-topology">
      <div className="lab-ingress">
        <Node node={browser} active={selected === browser.key} onSelect={onSelect} />
        <ArrowRight size={16} className="lab-connector" aria-hidden />
      </div>
      <div className="lab-cluster">
        <div className="lab-network">
          <div className="lab-network-label"><Network size={13} aria-hidden /> Podman network</div>
          <div className="lab-services">
            <Node node={web} active={selected === web.key} onSelect={onSelect} />
            <ArrowRight size={16} className="lab-connector" aria-hidden />
            <Node node={api} active={selected === api.key} onSelect={onSelect} />
          </div>
        </div>
        <div className="lab-storage">
          <span aria-hidden />
          <Node node={volume} active={selected === volume.key} onSelect={onSelect} />
        </div>
      </div>
    </div>
  )
}

function AzureMap({ selected, onSelect, phase }) {
  const [identity, ...resources] = azureNodes
  const [network, vm, storage, monitor] = resources.map((node) => (
    <Node
      key={node.key}
      node={node}
      active={selected === node.key}
      // While the demo runs, resources that are not created yet stay faded
      pending={phase >= 0 && azureSteps.findIndex((step) => step.node === node.key) > phase}
      onSelect={onSelect}
    />
  ))
  return (
    <div className="lab-topology">
      <div className="lab-ingress">
        <Node node={identity} active={selected === identity.key} onSelect={onSelect} />
        <ArrowRight size={16} className="lab-connector" aria-hidden />
      </div>
      <div className="lab-cluster">
        <div className="lab-network">
          <div className="lab-network-label"><Cloud size={13} aria-hidden /> Resource group</div>
          <div className="lab-services">
            {network}
            <ArrowRight size={16} className="lab-connector" aria-hidden />
            {vm}
          </div>
          <div className="lab-azure-support">
            {storage}
            {monitor}
          </div>
        </div>
      </div>
    </div>
  )
}

function Deployment({ title, idleStatus, steps, phase, run }) {
  const running = phase >= 0 && phase < steps.length
  const finished = phase === steps.length
  const step = steps[phase]

  return (
    <div className="lab-deployment">
      <ol className="lab-steps" aria-label="Deployment steps">
        {steps.map(({ label }, index) => (
          <li key={label} data-complete={index < phase} aria-current={index === phase ? 'step' : undefined}>
            <span className="lab-step-dot">{index < phase ? <Check size={11} aria-hidden /> : index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <div className="lab-run-row">
        <div className="lab-run-status" role="status">
          <span className="lab-command"><Terminal size={14} aria-hidden /> {step?.command ?? title}</span>
          <span>{step?.status ?? (finished ? 'Simulation complete' : idleStatus)}</span>
        </div>
        <button type="button" className="lab-run" onClick={run} disabled={running}>
          {finished ? <RotateCw size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          {running ? 'Running…' : finished ? 'Run again' : 'Run demo'}
        </button>
      </div>
    </div>
  )
}

export default function InfrastructureLab() {
  const [view, setView] = useState('podman')
  const [podmanNode, setPodmanNode] = useState('web')
  const [azureNode, setAzureNode] = useState('identity')
  const podmanDeployment = useDeployment(podmanSteps, setPodmanNode)
  const azureDeployment = useDeployment(azureSteps, setAzureNode)
  const isPodman = view === 'podman'
  const isIncident = view === 'incident'
  const selected = isPodman ? podmanNode : azureNode
  const nodes = isPodman ? podmanNodes : azureNodes
  const detail = nodes.find((node) => node.key === selected).detail

  return (
    <section className="lab-panel" id="infrastructure-lab" aria-labelledby="lab-heading" data-view={view}>
      <header className="lab-header">
        <h2 id="lab-heading"><Terminal size={17} aria-hidden /> Infrastructure lab</h2>
        <div className="lab-switch" role="group" aria-label="Infrastructure view">
          {views.map(({ id, label }) => (
            <button key={id} type="button" onClick={() => setView(id)} aria-pressed={view === id}>{label}</button>
          ))}
        </div>
      </header>
      {!isIncident && (
        <>
          <div className="lab-content">
            <div className="lab-context">
              <h3>{isPodman ? 'Canteen Pre-order' : 'Azure administration'}</h3>
              <span>{isPodman ? 'Local project' : 'AZ-104 topics'}</span>
            </div>
            {isPodman ? (
              <PodmanMap selected={selected} onSelect={setPodmanNode} />
            ) : (
              <AzureMap selected={selected} onSelect={setAzureNode} phase={azureDeployment.phase} />
            )}
            <p className="lab-node-detail" aria-live="polite">{detail}</p>
          </div>
          {isPodman ? (
            <Deployment title="Podman deployment" idleStatus="Local deployment simulation" {...podmanDeployment} />
          ) : (
            <Deployment title="Azure deployment" idleStatus="Simulation, no real resources" {...azureDeployment} />
          )}
          {!isPodman && (
            <div className="lab-azure-footer">
              <ShieldCheck size={21} aria-hidden />
              <div>
                <div>Microsoft Certified</div>
                <span>Azure Administrator Associate</span>
              </div>
              <a href="#skills">View skills <ArrowRight size={15} aria-hidden /></a>
            </div>
          )}
        </>
      )}
      <IncidentDrill hidden={!isIncident} />
    </section>
  )
}
