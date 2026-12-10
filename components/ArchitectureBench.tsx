import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Cable,
  CircuitBoard,
  Cloud,
  Cpu,
  Database,
  FileCheck2,
  FileText,
  Fingerprint,
  GitBranch,
  HardDrive,
  Laptop,
  Layers,
  LockKeyhole,
  Monitor,
  Network,
  Pause,
  Play,
  Printer,
  RadioTower,
  Router,
  Server,
  ShieldCheck,
  Wifi,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { sequences } from './labSequences'
import { motionEvent, pausedMotion } from './Motion'

function Tile({
  x,
  y,
  label,
  icon: Icon,
  on,
  w = 100,
}: {
  x: number
  y: number
  label: string
  icon: LucideIcon
  on: boolean
  w?: number
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={'plate-tile ' + (on ? 'lit' : '')}
    >
      <rect width={w} height="45" rx="5" />
      <Icon x={8} y={7} width={16} height={16} />
      <text x={8} y={36}>
        {label}
      </text>
    </g>
  )
}
function Wire({
  d,
  on = true,
  blocked = false,
}: {
  d: string
  on?: boolean
  blocked?: boolean
}) {
  return (
    <g className={'wire ' + (blocked ? 'cut' : on ? 'lit' : '')}>
      <path d={d} />
      {on && !blocked && <path className="packet" d={d} pathLength="100" />}
    </g>
  )
}
function Caption({
  x,
  y,
  children,
}: {
  x: number
  y: number
  children: ReactNode
}) {
  return (
    <text className="plate-caption" x={x} y={y}>
      {children}
    </text>
  )
}
function Frame({
  x,
  y,
  w,
  h,
  label,
}: {
  x: number
  y: number
  w: number
  h: number
  label: string
}) {
  return (
    <g className="plate-frame">
      <rect x={x} y={y} width={w} height={h} rx={7} />
      <Caption x={x + 10} y={y + 17}>
        {label}
      </Caption>
    </g>
  )
}
function NetworkPlate({ k }: { k: number }) {
  return (
    <>
      <Frame x={8} y={8} w={544} h={82} label="WAN HANDOFF" />
      <Frame x={8} y={105} w={544} h={149} label="SITE LAN" />
      <Wire d="M107 55H146 M244 55H282 M382 55H420" on={k >= 0} />
      <Wire d="M471 76V130H279V143" on={k >= 1} />
      <Wire d="M280 165H130V190" on={k >= 2} blocked={k === 4} />
      <Wire d="M280 165H433V190" on={k >= 2} />
      <Tile
        x={15}
        y={34}
        w={95}
        label="Internet / ISP"
        icon={Cloud}
        on={k === 0}
      />
      <Tile x={148} y={34} w={95} label="Fibre ONT" icon={Cable} on={k === 0} />
      <Tile
        x={283}
        y={34}
        w={95}
        label="Edge router"
        icon={Router}
        on={k <= 1}
      />
      <Tile
        x={424}
        y={34}
        w={110}
        label="Firewall"
        icon={ShieldCheck}
        on={k === 1}
      />
      <Tile x={231} y={139} label="Core switch" icon={Network} on={k >= 2} />
      <Tile
        x={27}
        y={193}
        w={202}
        label={k === 4 ? 'Staff uplink down' : 'Access A · staff VLAN 10'}
        icon={Wifi}
        on={k >= 2 && k !== 4}
      />
      <Tile
        x={329}
        y={193}
        w={204}
        label="Access B · server VLAN 20"
        icon={Server}
        on={k >= 2}
      />
      <Wire
        d="M125 239V251H40V261 M125 251H195V261"
        on={k >= 3}
        blocked={k === 4}
      />
      <Wire d="M431 239V258" on={k >= 3} />
      <Wifi x={26} y={261} width={20} height={20} color="#83cacb" />
      <Printer x={185} y={261} width={18} height={18} color="#83cacb" />
      <Server x={345} y={261} width={18} height={18} color="#83cacb" />
      <Caption x={50} y={276}>
        AP · laptop
      </Caption>
      <Caption x={210} y={276}>
        PC / printer
      </Caption>
      <Caption x={371} y={276}>
        Application servers
      </Caption>
    </>
  )
}
function ServerPlate({ k, selection }: { k: number; selection: number }) {
  const guests = [
    ['Windows · AD / DNS', 'Linux · DHCP'],
    ['Linux · application', 'Linux · database'],
    ['Restore guest', 'Verification guest'],
  ][selection]
  return (
    <>
      <Frame x={14} y={14} w={164} h={265} label="PHYSICAL RACK" />
      {Array.from({ length: 8 }, (_, i) => (
        <g
          key={i}
          className={'rack-unit ' + (i === selection + 2 ? 'lit' : '')}
        >
          <rect x="26" y={46 + i * 25} width="140" height="18" rx="2" />
          <path d={`M35 ${55 + i * 25}h65m7 0h18`} />
          <circle cx="151" cy={55 + i * 25} r="2.5" />
        </g>
      ))}
      <Wire d={`M169 ${55 + (selection + 2) * 25}H190V243H209`} />
      <Frame x={203} y={14} w={339} h={265} label="HOST VIRTUALIZATION STACK" />
      {guests.map((g, i) => (
        <Tile
          key={g}
          x={218 + i * 155}
          y={53}
          w={148}
          label={k >= 3 ? g : 'Guest powered off'}
          icon={Monitor}
          on={k >= 3}
        />
      ))}
      <Wire d="M290 100V126 M446 100V126" on={k >= 3} />
      <Tile
        x={218}
        y={129}
        w={300}
        label={
          k >= 1
            ? 'Hypervisor · host resources online'
            : 'Hypervisor · waiting for firmware'
        }
        icon={Layers}
        on={k >= 1}
      />
      <Tile
        x={218}
        y={205}
        w={300}
        label="16 cores  /  64 GB RAM  /  SSD datastore"
        icon={Cpu}
        on={true}
      />
      <Caption x={220} y={190}>
        {k >= 2
          ? 'Each guest · 2 vCPU / 8 GB RAM'
          : 'Physical resources available'}
      </Caption>
    </>
  )
}
function SupportPlate({ k, selection }: { k: number; selection: number }) {
  return (
    <>
      <Frame x={13} y={12} w={211} h={258} label="ASSET INVENTORY" />
      {['Reception PC', 'Design laptop', 'File server'].map((v, i) => (
        <Tile
          key={v}
          x={28}
          y={45 + i * 69}
          w={181}
          label={v}
          icon={[Monitor, Laptop, Server][i]}
          on={selection === i}
        />
      ))}
      <Wire d={`M210 ${67 + selection * 69}H239V86H259`} />
      <Frame x={254} y={12} w={291} h={258} label="REMOTE SUPPORT TICKET" />
      <Caption x={271} y={68}>
        {
          [
            'Request received',
            'Asset matched',
            'Technician assigned',
            'Remote diagnosis',
            'Verification check',
            'Ticket closed',
          ][k]
        }
      </Caption>
      {[
        'Asset identified',
        'Technician assigned',
        'Maintenance checked',
        'User task verified',
        'Device healthy',
      ].map((a, i) => (
        <g key={a} className={'check-row ' + (i < k ? 'lit' : '')}>
          <circle cx="281" cy={99 + i * 31} r="5" />
          <text x="298" y={103 + i * 31}>
            {a}
          </text>
        </g>
      ))}
    </>
  )
}
function HardwarePlate({
  k,
  expanded,
  selection,
}: {
  k: number
  expanded: boolean
  selection: number
}) {
  const parts = [
    ['CPU', 121, 92, 68, 58],
    ['DIMM A / B', 218, 65, 85, 24],
    ['M.2 SSD', 178, 168, 113, 21],
    ['GPU · PCIe', 97, 211, 226, 27],
    ['SATA HDD', 374, 140, 133, 58],
    ['PSU', 376, 206, 110, 45],
    ['CPU cooler', 367, 53, 117, 57],
    ['NIC', 93, 251, 114, 18],
  ] as const
  return (
    <>
      <Frame x={40} y={17} w={305} h={259} label="MAINBOARD • TOP VIEW" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          className="board-trace"
          d={`M${130 + i * 6} 151v${9 + i * 3}l-30 30v17 M190 ${108 + i * 4}h20l20 -20h55`}
        />
      ))}
      <Wire d="M304 180H375 M343 224H374" on={k >= 3} />
      {parts.map(([label, x, y, w, h], i) => {
        const offset = expanded
          ? i === 0
            ? -16
            : i === 1
              ? -13
              : i === 3
                ? 8
                : i === 6
                  ? -19
                  : 0
          : 0
        return (
          <g
            key={label}
            className={
              'board-part ' +
              (selection === i ||
              [[-1], [0, 6], [1], [2, 4], [3, 7], [5]][k].includes(i)
                ? 'lit'
                : '')
            }
            style={{ transform: `translateY(${offset}px)` }}
          >
            <rect x={x} y={y} width={w} height={h} rx={i === 0 ? 5 : 2} />
            {i === 6 && <circle cx={x + 21} cy={y + 24} r="16" />}
            <text x={x + 5} y={y + h - 6}>
              {label}
            </text>
          </g>
        )
      })}
    </>
  )
}
function SecurityPlate({ k, selection }: { k: number; selection: number }) {
  const allowed = selection === 0 || selection === 3,
    vpn = selection === 3
  return (
    <>
      <Frame x={10} y={26} w={140} h={204} label="SOURCE ZONE" />
      <Frame x={202} y={26} w={149} h={204} label="POLICY BOUNDARY" />
      <Frame x={405} y={26} w={143} h={204} label="PRIVATE ZONE" />
      <Wire d="M135 122H213" on={k >= 0} />
      <Wire d="M336 122H417" on={k >= 3} blocked={!allowed && k >= 3} />
      <Tile
        x={23}
        y={99}
        w={112}
        icon={vpn ? LockKeyhole : Laptop}
        label={
          ['Staff device', 'Guest device', 'Internet host', 'VPN client'][
            selection
          ]
        }
        on={true}
      />
      <Tile
        x={214}
        y={99}
        w={124}
        icon={ShieldCheck}
        label="Policy firewall"
        on={k >= 1}
      />
      <Tile
        x={418}
        y={99}
        w={118}
        icon={Server}
        label="Internal service"
        on={allowed && k >= 3}
      />
      <Caption x={26} y={187}>
        {vpn ? 'Encrypted tunnel' : 'Session request'}
      </Caption>
      <Caption x={217} y={187}>
        {k < 2 ? 'Awaiting policy' : allowed ? 'Permit rule' : 'Default deny'}
      </Caption>
      <Caption x={15} y={267}>
        {k === 4
          ? allowed
            ? 'Event recorded · authorized session'
            : 'Event recorded · denied at boundary'
          : 'Simulated policy evaluation'}
      </Caption>
    </>
  )
}
function StoragePlate({ k }: { k: number }) {
  return (
    <>
      <Frame x={12} y={21} w={232} h={246} label="NAS • LOCAL FAILURE DOMAIN" />
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i} className={'drive-bay ' + (k >= 1 ? 'lit' : '')}>
          <rect x={27 + i * 51} y="63" width="43" height="101" rx="5" />
          <path d={`M${40 + i * 51} 84v56m8-56v56`} />
          <circle cx={48 + i * 51} cy="152" r="3" />
        </g>
      ))}
      <Caption x={28} y={195}>
        RAID pool → shared folder
      </Caption>
      <Caption x={28} y={222}>
        {k >= 2 ? 'Snapshot captured' : 'Working volume'}
      </Caption>
      <Wire d="M244 118H272V68H295 M272 118V166H295" on={k >= 3} />
      <Tile
        x={298}
        y={43}
        w={242}
        icon={Database}
        label="Versioned backup repository"
        on={k >= 3}
      />
      <Tile
        x={298}
        y={141}
        w={242}
        icon={Cloud}
        label="Remote replication target"
        on={k >= 4}
      />
      <Wire d="M411 89V245H294" on={k === 5} />
      <Caption x={299} y={270}>
        {k === 5 ? 'Restore verified in test folder' : 'Recovery destination'}
      </Caption>
    </>
  )
}
function WebPlate({ k, selection }: { k: number; selection: number }) {
  const w = [211, 168, 114][selection]
  return (
    <>
      <Frame
        x={9}
        y={12}
        w={540}
        h={256}
        label="APPLICATION REQUEST / RESPONSE"
      />
      <g className="browser-window">
        <rect x="24" y="55" width={w} height="147" rx="7" />
        <path d={`M24 82h${w}`} />
        <circle cx="36" cy="69" r="2" />
        <circle cx="46" cy="69" r="2" />
        <text x="35" y="116">
          Portal
        </text>
        <text x="35" y="142">
          {k >= 4 ? 'Request ready' : 'View request'}
        </text>
      </g>
      <Wire d={`M${24 + w} 123H301`} on={k <= 3} />
      <Tile
        x={307}
        y={48}
        w={216}
        label="TLS endpoint · application API"
        icon={LockKeyhole}
        on={k <= 2}
      />
      <Wire d="M411 94V164" on={k >= 2} />
      <Tile
        x={307}
        y={165}
        w={216}
        label="Private SQL database"
        icon={Database}
        on={k === 2 || k === 3}
      />
      <Caption x={28} y={246}>
        {k === 5
          ? 'Pipeline · test → stage → deploy'
          : 'Browser → HTTPS → authorized application'}
      </Caption>
    </>
  )
}
function CloudPlate({ k }: { k: number }) {
  return (
    <>
      <Frame x={148} y={10} w={398} h={263} label="VIRTUAL PRIVATE CLOUD" />
      <Tile x={12} y={65} w={111} label="Clients" icon={Laptop} on={true} />
      <Tile
        x={12}
        y={197}
        w={111}
        label="On-premises"
        icon={Network}
        on={k >= 4}
      />
      <Wire d="M123 88H168 M281 88H308V64H340 M308 88V142H340" on={k >= 2} />
      <Wire d="M123 219H172" on={k >= 4} />
      <Tile
        x={168}
        y={65}
        w={116}
        label="Load balancer"
        icon={GitBranch}
        on={k >= 2}
      />
      <Tile
        x={339}
        y={41}
        w={182}
        label="Private subnet A · VM 1"
        icon={Server}
        on={true}
      />
      <Tile
        x={339}
        y={120}
        w={182}
        label={k >= 3 ? 'Private subnet B · VM 2' : 'Scale-out reservation'}
        icon={Server}
        on={k >= 3}
      />
      <Tile
        x={170}
        y={198}
        w={138}
        label="Private database"
        icon={Database}
        on={k >= 1}
      />
      <Wire d="M307 220H339" on={k >= 4} />
      <Tile
        x={339}
        y={198}
        w={182}
        label="Object backup"
        icon={HardDrive}
        on={k >= 4}
      />
    </>
  )
}
function AutomationPlate({ k, review }: { k: number; review: boolean }) {
  return (
    <>
      <Frame x={10} y={15} w={537} h={253} label="SAMPLE DOCUMENT PIPELINE" />
      <Tile x={24} y={90} w={94} label="Intake API" icon={FileText} on={true} />
      <Wire d="M118 113H156" />
      <Tile
        x={156}
        y={90}
        w={117}
        label="Field extraction"
        icon={Cpu}
        on={k >= 1}
      />
      <Wire d="M273 113H295V64H318" on={k >= 2 && review} />
      <Wire d="M273 113H295V166H318" on={k >= 2 && !review} />
      <Tile
        x={316}
        y={42}
        w={201}
        label="Low confidence · review"
        icon={Fingerprint}
        on={k >= 2 && review}
      />
      <Tile
        x={316}
        y={143}
        w={201}
        label="Validated fields · accept"
        icon={FileCheck2}
        on={k >= 2 && !review}
      />
      <Wire d={review ? 'M518 64H530V224H479' : 'M416 189V224'} on={k >= 4} />
      <Tile
        x={173}
        y={208}
        w={306}
        label="ERP record → CRM reference → reporting"
        icon={Database}
        on={k >= 4}
      />
    </>
  )
}
function AuditPlate({ k }: { k: number }) {
  return (
    <>
      <Frame
        x={12}
        y={15}
        w={267}
        h={252}
        label="RISK MATRIX • EXAMPLE FINDING"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          className={'risk-cell ' + (k >= 2 && i === 2 ? 'flagged' : '')}
          x={35 + (i % 3) * 72}
          y={55 + Math.floor(i / 3) * 52}
          width="66"
          height="47"
          rx="2"
        />
      ))}
      <Caption x={35} y={242}>
        Impact → / Likelihood ↑
      </Caption>
      <Frame x={294} y={15} w={251} h={252} label="EVIDENCE & ROADMAP" />
      {[
        'Asset inventory',
        'Access review',
        'Restore evidence',
        'Risk register',
        'Remediation owner',
        'Review milestone',
      ].map((s, i) => (
        <g key={s} className={'check-row ' + (i <= k ? 'lit' : '')}>
          <circle cx="316" cy={57 + i * 33} r="5" />
          <text x="331" y={62 + i * 33}>
            {s}
          </text>
        </g>
      ))}
    </>
  )
}
export function ArchitectureBench({
  slug,
  selection,
}: {
  slug: string
  selection: number
}) {
  const sequence = sequences[slug],
    [k, setK] = useState(
      (
        {
          network: [0, 1, 2, 2, 3, 3],
          storage: [0, 2, 3, 5],
          automation: [0, 1, 3, 4],
          consulting: [0, 2, 3, 5],
          cloud: [0, 1, 2, 5],
        } as Record<string, number[]>
      )[slug]?.[selection] ?? 0,
    ),
    [playing, play] = useState(false),
    [expanded, expand] = useState(false),
    [review, setReview] = useState(true),
    [zoomed, zoom] = useState(false)
  const host = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!playing) return
    function stop() {
      play(false)
    }
    function preference() {
      if (pausedMotion()) stop()
    }
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop()
    })
    if (host.current) io.observe(host.current)
    media.addEventListener('change', preference)
    window.addEventListener(motionEvent, preference)
    document.addEventListener('visibilitychange', stop)
    const timer = setTimeout(() => {
      if (k < sequence.stages.length - 1) setK(k + 1)
      else stop()
    }, 1400)
    return () => {
      clearTimeout(timer)
      io.disconnect()
      media.removeEventListener('change', preference)
      window.removeEventListener(motionEvent, preference)
      document.removeEventListener('visibilitychange', stop)
    }
  }, [playing, k, sequence])
  function pick(next: number) {
    play(false)
    setK(next)
  }
  const plates: Record<string, ReactNode> = {
    network: <NetworkPlate k={k} />,
    support: <SupportPlate k={k} selection={selection} />,
    servers: <ServerPlate k={k} selection={selection} />,
    hardware: <HardwarePlate k={k} expanded={expanded} selection={selection} />,
    security: <SecurityPlate k={k} selection={selection} />,
    storage: <StoragePlate k={k} />,
    web: <WebPlate k={k} selection={selection} />,
    cloud: <CloudPlate k={k} />,
    automation: <AutomationPlate k={k} review={review} />,
    consulting: <AuditPlate k={k} />,
  }
  return (
    <article className="bench" ref={host}>
      <header>
        <span>Architecture simulation</span>
        <h3>{sequence.title}</h3>
      </header>
      <div
        className={'plate-scroll ' + (zoomed ? 'zoomed' : '')}
        role="region"
        aria-label="Architecture drawing"
        tabIndex={zoomed ? 0 : undefined}
      >
        <svg
          className="technical-plate"
          viewBox="0 0 560 296"
          role="img"
          aria-label={sequence.title + ' · ' + sequence.stages[k][0]}
        >
          {plates[slug]}
        </svg>
      </div>
      <div className="bench-actions">
        <button
          type="button"
          onClick={() => {
            if (playing) {
              play(false)
              return
            }
            if (pausedMotion()) {
              pick((k + 1) % sequence.stages.length)
              return
            }
            if (k === sequence.stages.length - 1) setK(0)
            play(true)
          }}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}{' '}
          {playing ? 'Pause sequence' : 'Advance sequence'}
        </button>
        <button
          type="button"
          className="drawing-zoom"
          aria-pressed={zoomed}
          onClick={() => zoom(!zoomed)}
        >
          {zoomed ? 'Fit drawing' : 'Enlarge drawing'}
        </button>
        {slug === 'hardware' && (
          <button
            type="button"
            aria-pressed={expanded}
            onClick={() => expand(!expanded)}
          >
            {expanded ? 'Assemble view' : 'Explode view'}
          </button>
        )}
        {slug === 'automation' && (
          <button
            type="button"
            aria-pressed={review}
            onClick={() => setReview(!review)}
          >
            {review ? 'Input: needs review' : 'Input: validated'}
          </button>
        )}
      </div>
      <div role="group" aria-label="Simulation stages" className="bench-stages">
        {sequence.stages.map(([name], i) => (
          <button key={name} aria-pressed={i === k} onClick={() => pick(i)}>
            {name}
          </button>
        ))}
      </div>
      <p aria-live={playing ? 'off' : 'polite'}>
        <strong>{sequence.stages[k][0]}.</strong>{' '}
        {slug === 'automation' && !review && k === 3
          ? 'All example fields passed validation. The record can proceed under the configured approval policy.'
          : sequence.stages[k][1]}
      </p>
    </article>
  )
}
