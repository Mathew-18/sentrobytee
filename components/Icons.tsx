import {
  Headset,
  Network,
  Server,
  Cpu,
  ShieldCheck,
  HardDrive,
  PanelsTopLeft,
  Cloud,
  Workflow,
  DraftingCompass,
} from 'lucide-react'
const icons = {
  support: Headset,
  network: Network,
  servers: Server,
  hardware: Cpu,
  security: ShieldCheck,
  storage: HardDrive,
  web: PanelsTopLeft,
  cloud: Cloud,
  automation: Workflow,
  consulting: DraftingCompass,
}
export function ServiceIcon({
  name,
  size = 22,
}: {
  name: string
  size?: number
}) {
  const Icon = icons[name as keyof typeof icons] || Cpu
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />
}
