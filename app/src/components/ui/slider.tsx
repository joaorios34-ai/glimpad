// Slider no visual do shadcn, feito à mão para funcionar também com o painel
// girado (o do Radix calcula a posição só pelo eixo X da tela).
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '@/lib/utils'
import { pontoNoElemento, useGiro } from '@/lib/orientacao'

type Props = {
  value: number[]
  min?: number
  max?: number
  step?: number
  onValueChange?: (v: number[]) => void
  onValueCommit?: (v: number[]) => void
  className?: string
  'aria-label'?: string
}

function Slider({ value, min = 0, max = 100, step = 1, onValueChange, onValueCommit, className, ...resto }: Props) {
  const giro = useGiro()
  const trilho = useRef<HTMLDivElement>(null)
  const [arrastando, setArrastando] = useState(false)
  const atual = value[0] ?? min
  const pct = ((atual - min) / (max - min)) * 100

  const valorNoPonto = (e: PointerEvent) => {
    const p = pontoNoElemento(giro, trilho.current!, e.clientX, e.clientY)
    const fracao = Math.min(1, Math.max(0, p.x / p.largura))
    const bruto = min + fracao * (max - min)
    return Math.round(bruto / step) * step
  }

  const mudar = (v: number, confirmar = false) => {
    const limitado = Math.min(max, Math.max(min, v))
    onValueChange?.([limitado])
    if (confirmar) onValueCommit?.([limitado])
  }

  const teclas = (e: KeyboardEvent) => {
    const passos: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }
    if (e.key in passos) { e.preventDefault(); mudar(atual + passos[e.key], true) }
    else if (e.key === 'Home') { e.preventDefault(); mudar(min, true) }
    else if (e.key === 'End') { e.preventDefault(); mudar(max, true) }
  }

  return (
    <div
      ref={trilho}
      role="slider"
      tabIndex={0}
      aria-label={resto['aria-label'] ?? 'Volume'}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(atual)}
      data-slot="slider"
      className={cn('relative flex h-6 w-full cursor-pointer touch-none items-center select-none outline-none', className)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setArrastando(true)
        mudar(valorNoPonto(e))
      }}
      onPointerMove={(e) => { if (arrastando) mudar(valorNoPonto(e)) }}
      onPointerUp={(e) => { if (arrastando) { setArrastando(false); mudar(valorNoPonto(e), true) } }}
      onPointerCancel={() => { if (arrastando) { setArrastando(false); onValueCommit?.([atual]) } }}
      onKeyDown={teclas}
    >
      <div data-slot="slider-track" className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <div data-slot="slider-range" className="absolute inset-y-0 left-0 bg-gradient-to-r from-slate-300 to-white" style={{ width: `${pct}%` }} />
      </div>
      <div
        data-slot="slider-thumb"
        className={cn('absolute top-1/2 block size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-md transition-transform duration-200', arrastando && 'scale-125')}
        style={{ left: `${pct}%` }}
      />
    </div>
  )
}

export { Slider }
