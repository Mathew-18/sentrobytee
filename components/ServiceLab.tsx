import {
  FileInput,
  ScanText,
  UserCheck,
  Send,
  Package,
  Rocket,
  Route,
  Activity,
  Archive,
  Copy,
  RotateCcw,
} from 'lucide-react'
import { ArchitectureBench } from './ArchitectureBench'
import { useState } from 'react'
import {
  Cpu,
  HardDrive,
  Layers,
  Monitor,
  Shield,
  Network,
  Database,
  Laptop,
  Wifi,
  Router,
  Cloud,
  FileText,
  Server,
  CheckCircle,
  CircuitBoard,
} from 'lucide-react'
import { localPath } from '../lib/hosting'
import type { Service } from '../lib/site'

type Scene = {
  theme: string
  prompt: string
  labels: string[]
  notes: string[]
  names: string[]
  accent: string
}
const scenes: Record<string, Scene> = {
  support: {
    theme: 'Operations Command Centre',
    prompt: 'Select a managed device',
    labels: ['Reception PC', 'Design laptop', 'File server'],
    notes: [
      'A sign-in issue starts with identity and connectivity checks before escalation.',
      'A storage warning prompts an inventory review, backup check and maintenance window.',
      'A stopped service moves from event review to controlled restart and verification.',
    ],
    names: ['Device intake', 'Maintenance queue'],
    accent: '#65dccc',
  },
  servers: {
    theme: 'Digital Data Centre',
    prompt: 'Select a physical host to inspect its guests',
    labels: ['Host · compute', 'Host · applications', 'Host · recovery'],
    notes: [
      'Directory and DNS guests share the first physical host with separate resource allocations.',
      'Application and database guests use independent disks and resource reservations.',
      'A test recovery host isolates restored virtual machines for verification.',
    ],
    names: ['Host enclosure', 'Virtualization handover'],
    accent: '#8db8ff',
  },
  storage: {
    theme: 'Data Protection Vault',
    prompt: 'Trace a recovery sequence',
    labels: ['NAS', 'Snapshot', 'Backup', 'Restore'],
    notes: [
      'A managed share holds the working files and enforces access permissions.',
      'A snapshot captures a point-in-time view of that volume.',
      'A separate backup destination holds a recoverable copy outside the source array.',
      'Restore a selected version into a test folder and check its contents.',
    ],
    names: ['Disk array', 'Secondary destination'],
    accent: '#6dddc0',
  },
  web: {
    theme: 'Digital Experience Studio',
    prompt: 'Preview the same business portal at three widths',
    labels: ['Desktop', 'Tablet', 'Mobile'],
    notes: [
      'A wider viewport keeps the navigation, overview and request list together.',
      'The medium layout stacks the request list beneath the overview.',
      'The compact layout reduces navigation and gives the primary task a full-width control.',
    ],
    names: ['Interface study', 'Component review'],
    accent: '#a8c7ff',
  },
  automation: {
    theme: 'Intelligence Network',
    prompt: 'Follow an assisted document workflow',
    labels: ['Input', 'Processing', 'Approval', 'Output'],
    notes: [
      'A submitted record enters with an identifier and its source document.',
      'A parser extracts fields and flags uncertain values for review.',
      'A reviewer accepts or corrects the proposed data before release.',
      'The approved record is written to the destination and its outcome is logged.',
    ],
    names: ['Document intake', 'Human review'],
    accent: '#b0abff',
  },
  hardware: {
    theme: 'Digital Hardware Lab',
    prompt: 'Inspect a workstation component',
    labels: [
      'CPU',
      'RAM',
      'SSD',
      'GPU',
      'HDD',
      'Power supply',
      'Cooling',
      'Network card',
    ],
    notes: [
      'The processor executes instructions. Socket, power and thermal limits constrain upgrades.',
      'Working memory holds active data. Module type and supported capacity guide selection.',
      'Solid-state storage retains files. Interface, endurance and backup affect replacement planning.',
      'The graphics processor handles parallel visual workloads. Check power, clearance and driver support.',
      'A SATA hard drive needs separate data and power connections. In a server, check the supported backplane and drive carrier.',
      'The power supply feeds the motherboard, CPU and peripherals. Check rated load, connectors and chassis fit.',
      'The heatsink and fan move heat away from the processor. Laptop cooling assemblies are usually model-specific.',
      'A network interface connects the host to the network. Check PCIe lanes, drivers and supported link speed.',
    ],
    names: ['Component inspection', 'Bench diagnostics'],
    accent: '#f0bd84',
  },
  security: {
    theme: 'Cyber Defence Centre',
    prompt: 'Choose a sample connection to inspect its policy result',
    labels: [
      'Approved HTTPS',
      'Restricted segment',
      'Unknown inbound',
      'Verified VPN',
    ],
    notes: [
      'The policy permits this illustrative web connection from the approved user segment.',
      'The example inter-segment policy blocks a guest device from reaching an internal share.',
      'The default inbound policy denies an unsolicited connection and records the decision.',
      'A verified VPN device uses an encrypted tunnel and a scoped access rule to reach the authorized internal service.',
    ],
    names: ['Perimeter hardware', 'Policy review'],
    accent: '#60d9d0',
  },
  cloud: {
    theme: 'Cloud Infrastructure Grid',
    prompt: 'Trace a deployment through the environment',
    labels: ['Build', 'Release', 'Route', 'Observe'],
    notes: [
      'Package a tested application version and record its configuration requirements.',
      'Deploy the release to the intended compute environment.',
      'Route requests through the entry point to healthy application instances.',
      'Inspect application logs and health checks before widening traffic.',
    ],
    names: ['Compute layer', 'Continuity planning'],
    accent: '#8acfff',
  },
  network: {
    theme: 'Connected Network Architecture',
    prompt: 'Select a node to illuminate the route',
    labels: [
      'Router',
      'Firewall',
      'Core switch',
      'Access switch',
      'Wi-Fi AP',
      'Endpoint',
    ],
    notes: [
      'The edge router connects the site to the upstream network.',
      'The firewall applies access and segmentation policy.',
      'The core switch aggregates traffic between network segments.',
      'The access switch connects floor-level ports and uplinks.',
      'The access point bridges authorized wireless devices onto the local network.',
      'The endpoint receives its network settings and reaches the permitted services.',
    ],
    names: ['Switch fabric', 'Wireless edge'],
    accent: '#55e2ee',
  },
  consulting: {
    theme: 'Technology Architecture Lab',
    prompt: 'Follow an assessment into an action plan',
    labels: ['Assessment', 'Findings', 'Recommendations', 'Action plan'],
    notes: [
      'Record the current assets, ownership, dependencies and evidence.',
      'Separate observed gaps from assumptions and describe their business impact.',
      'Prioritize feasible changes against risk, cost and operational effort.',
      'Assign an owner, dependencies, acceptance evidence and review point to each action.',
    ],
    names: ['Evidence mapping', 'Architecture review'],
    accent: '#a7d7c6',
  },
}
const flowIcons = {
  network: [Router, Shield, Network, Server, Wifi, Laptop],
  storage: [HardDrive, Copy, Archive, RotateCcw],
  automation: [FileInput, ScanText, UserCheck, Send],
  cloud: [Package, Rocket, Route, Activity],
}
export function ServiceLab({ s }: { s: Service }) {
  const [active, set] = useState(0),
    scene = scenes[s.slug],
    label = scene.labels[active]
  const chooser = (
    <div className="lab-controls" role="group" aria-label={scene.prompt}>
      {scene.labels.map((l, i) => (
        <button key={l} aria-pressed={active === i} onClick={() => set(i)}>
          {l}
        </button>
      ))}
    </div>
  )
  const flow = (
    <div className={'lab-flow flow-' + s.slug}>
      {scene.labels.map((l, i) => {
        const icons =
          flowIcons[s.slug as keyof typeof flowIcons] || flowIcons.network
        const Icon = icons[i % icons.length]
        return (
          <button
            aria-label={'Inspect ' + l}
            key={l}
            className={i <= active ? 'energized' : ''}
            onClick={() => set(i)}
          >
            <Icon />
            <span>{l}</span>
          </button>
        )
      })}
    </div>
  )
  let vis
  switch (s.slug) {
    case 'web':
      vis = (
        <div className={'viewport-model device-' + active}>
          <header>
            <i />
            <i />
            <i />
          </header>
          <strong>Service desk</strong>
          <p>Workspace overview</p>
          <div>
            <span>Requests</span>
            <span>Devices</span>
          </div>
          <footer>Recent activity</footer>
        </div>
      )
      break
    case 'servers':
      vis = (
        <div className="host-map">
          {scene.labels.map((l, i) => (
            <button key={l} onClick={() => set(i)} aria-expanded={i === active}>
              <Server />
              {l}
              {i === active && (
                <span>
                  {[
                    ['Directory VM', 'DNS VM'],
                    ['App VM', 'Database VM'],
                    ['Restore VM', 'Test VM'],
                  ][i].map((x) => (
                    <em key={x}>{x}</em>
                  ))}
                </span>
              )}
            </button>
          ))}
        </div>
      )
      break
    case 'hardware':
      vis = (
        <div className="board-model">
          {scene.labels.map((l, i) => (
            <button
              key={l}
              className={i === active ? 'energized' : ''}
              onClick={() => set(i)}
            >
              <CircuitBoard />
              {l}
            </button>
          ))}
        </div>
      )
      break
    case 'security':
      vis = (
        <div
          className={
            'perimeter ' +
            (active === 1 || active === 2 ? 'blocked' : 'permitted')
          }
        >
          <Laptop />
          <i />
          <Shield />
          <i />
          <Server />
          <strong>
            {active === 1 || active === 2
              ? 'Policy result · Blocked'
              : 'Policy result · Allowed'}
          </strong>
        </div>
      )
      break
    case 'support':
      vis = (
        <div className="ops-model">
          <Monitor />
          <div>
            <small>Selected asset</small>
            <h3>{label}</h3>
            <strong>
              {
                ['Identity check', 'Maintenance review', 'Service review'][
                  active
                ]
              }
            </strong>
            <p>Intake → Diagnosis → Verification</p>
          </div>
        </div>
      )
      break
    case 'consulting':
      vis = (
        <div className="blueprint-model">
          <FileText />
          <span>Assessment worksheet</span>
          <h3>{label}</h3>
          {[
            'Asset register',
            'Evidence log',
            'Priority list',
            'Delivery roadmap',
          ].map((l, i) => (
            <div key={l} className={active === i ? 'energized' : ''}>
              {i === active ? '◆' : '◇'} {l}
            </div>
          ))}
        </div>
      )
      break
    case 'storage':
      vis = (
        <div className="vault-model">
          <div>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={i <= active ? 'energized' : ''}>
                <HardDrive />
              </span>
            ))}
          </div>
          {flow}
        </div>
      )
      break
    default:
      vis = flow
  }
  return (
    <section
      className={'section lab lab-' + s.slug}
      style={{ '--lab-accent': scene.accent } as React.CSSProperties}
    >
      <div className="wrap">
        <div className="lab-heading">
          <span className="eyebrow">
            Interactive demonstration · simulated environment
          </span>
          <h2>{scene.theme}</h2>
          <p>{scene.prompt}.</p>
        </div>
        <div className="lab-grid">
          <div className="lab-workspace">
            <ArchitectureBench
              key={s.slug + active}
              slug={s.slug}
              selection={active}
            />
          </div>
          <div className="lab-inspector">
            {chooser}
            <div className="selection-model">{vis}</div>
            <div aria-live="polite">
              <h3>{label}</h3>
              <p>{scene.notes[active]}</p>
            </div>
          </div>
        </div>
        <div className="lab-gallery">
          {scene.names.map((n, i) => (
            <figure key={n}>
              <img
                loading="lazy"
                src={localPath(
                  '/nexus-art/' +
                    s.slug +
                    (i ? '-context.webp' : '-detail.webp'),
                )}
                alt={s.short + ' — ' + n}
              />
              <figcaption>{n}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
