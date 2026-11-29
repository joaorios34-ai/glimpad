import {
  AppWindow, Film, FlaskConical, Folder, Gamepad2, Gauge, Globe, Mail, MessageSquare, Music, Printer,
  ShoppingBag, Sparkles, Terminal, Code, Calendar, Camera, Box, type LucideIcon,
} from 'lucide-react'

// Nomes que podem ser usados em "icone" no config.json.
export const ICONES: Record<string, LucideIcon> = {
  globe: Globe,
  folder: Folder,
  printer: Printer,
  flask: FlaskConical,
  'shopping-bag': ShoppingBag,
  sparkles: Sparkles,
  gauge: Gauge,
  terminal: Terminal,
  code: Code,
  music: Music,
  film: Film,
  mail: Mail,
  chat: MessageSquare,
  game: Gamepad2,
  calendar: Calendar,
  camera: Camera,
  box: Box,
}

export function IconeAtalho({ nome, className }: { nome?: string; className?: string }) {
  const Icone = (nome && ICONES[nome]) || AppWindow
  return <Icone className={className} strokeWidth={1.8} aria-hidden />
}
