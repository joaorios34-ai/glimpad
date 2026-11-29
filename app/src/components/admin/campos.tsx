// Peças de formulário da tela de administração.
import type { ComponentProps, ReactNode } from 'react'
import { motion } from 'motion/react'
import { Loader2, Power } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { mola } from '@/lib/animacoes'
import type { EstadoReinicio } from './tipos'

export function BotaoReiniciar({ estado, onClick, destaque }: { estado: EstadoReinicio; onClick: () => void; destaque?: boolean }) {
  return (
    <Button
      size="sm"
      variant={estado === 'confirmar' ? 'destructive' : destaque ? 'default' : 'outline'}
      onClick={onClick}
      disabled={estado === 'sim'}
      className="h-[38px]"
    >
      {estado === 'sim' ? <Loader2 className="size-4 animate-spin" /> : <Power className="size-4" />}
      {estado === 'confirmar' ? 'Confirmar reinício' : 'Reiniciar servidor'}
    </Button>
  )
}

export function TelaCheia({ children }: { children: ReactNode }) {
  return <div className="grid h-full place-items-center"><div className="flex flex-col items-center gap-4">{children}</div></div>
}

export function Secao({ titulo, icone, extra, children }: { titulo: string; icone?: ReactNode; extra?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{icone}{titulo}</h2>
        <div className="text-xs text-muted-foreground">{extra}</div>
      </div>
      {children}
    </section>
  )
}

export function Campo({ rotulo, ajuda, children }: { rotulo: string; ajuda?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{rotulo}</span>
      {children}
      {ajuda && <span className="text-xs text-muted-foreground">{ajuda}</span>}
    </label>
  )
}

export function Entrada({ onChange, className, ...props }: Omit<ComponentProps<'input'>, 'onChange'> & { onChange: (v: string) => void }) {
  return (
    <input
      {...props}
      onChange={(e) => onChange(e.target.value)}
      className={cn('h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-[3px] focus:ring-primary/25 [color-scheme:dark]', className)}
    />
  )
}

export function Interruptor({ rotulo, ajuda, valor, onMudar }: { rotulo: string; ajuda?: string; valor: boolean; onMudar: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={valor} onClick={() => onMudar(!valor)} className="flex items-center justify-between gap-4 text-left">
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{rotulo}</span>
        {ajuda && <span className="text-xs text-muted-foreground">{ajuda}</span>}
      </span>
      <span className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', valor ? 'bg-primary' : 'bg-secondary')}>
        <motion.span layout transition={mola} className={cn('absolute top-1 size-4 rounded-full bg-white', valor ? 'right-1' : 'left-1')} />
      </span>
    </button>
  )
}

export function Opcao({ ativo, onClick, titulo, texto }: { ativo: boolean; onClick: () => void; titulo: string; texto: string }) {
  return (
    <button type="button" onClick={onClick} className={cn('flex flex-col gap-1 rounded-lg border p-3 text-left transition', ativo ? 'border-primary bg-primary/10' : 'hover:bg-accent')}>
      <span className="text-sm font-semibold">{titulo}</span>
      <span className="text-xs text-muted-foreground">{texto}</span>
    </button>
  )
}
