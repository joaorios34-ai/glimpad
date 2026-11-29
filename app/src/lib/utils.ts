import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatarBytes(bytes: number | null | undefined, casas = 1) {
  if (bytes == null || !Number.isFinite(bytes)) return '–'
  const unidades = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  let v = bytes
  while (v >= 1024 && i < unidades.length - 1) {
    v /= 1024
    i++
  }
  return `${v.toLocaleString('pt-BR', { maximumFractionDigits: i === 0 ? 0 : casas })} ${unidades[i]}`
}

export function formatarTempo(segundos: number | null | undefined) {
  if (segundos == null || !Number.isFinite(segundos)) return '0:00'
  const s = Math.max(0, Math.floor(segundos))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function formatarDuracao(segundos: number | null | undefined) {
  if (segundos == null) return '–'
  const h = Math.floor(segundos / 3600)
  const m = Math.floor((segundos % 3600) / 60)
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`
  return h > 0 ? `${h}h ${m}min` : `${m}min`
}

export const pct = (v: number | null | undefined) => (v == null ? '–' : String(Math.round(v)))
