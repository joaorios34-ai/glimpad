import { useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/utils'
import { useConexao } from '@/lib/conexao'
import { item, mola, toque } from '@/lib/animacoes'
import type { Atalho } from '@/lib/tipos'
import { IconeAtalho } from './icones'
import { pontoNoElemento, useGiro } from '@/lib/orientacao'

type Onda = { id: number; x: number; y: number }

// Abre o atalho no PC (pelo servidor) ou direto no iPhone, conforme o config.
export function BotaoAtalho({ atalho, variante = 'coluna', className }: { atalho: Atalho; variante?: 'coluna' | 'linha'; className?: string }) {
  const { enviar } = useConexao()
  const giro = useGiro()
  const [ondas, setOndas] = useState<Onda[]>([])

  const abrir = (e: MouseEvent<HTMLButtonElement>) => {
    const p = pontoNoElemento(giro, e.currentTarget, e.clientX, e.clientY)
    const onda = { id: Date.now(), x: p.x, y: p.y }
    setOndas((o) => [...o, onda])
    setTimeout(() => setOndas((o) => o.filter((x) => x.id !== onda.id)), 650)

    if (atalho.abrirNo === 'celular' && atalho.endereco) {
      window.open(atalho.endereco, '_blank', 'noopener')
    } else {
      enviar({ tipo: 'atalho', id: atalho.id })
    }
  }

  return (
    <motion.button
      type="button"
      onClick={abrir}
      variants={item}
      whileTap={toque}
      transition={mola}
      style={{ background: atalho.cor ?? '#334155' }}
      className={cn(
        'relative flex min-h-11 min-w-0 overflow-hidden rounded-xl text-white',
        variante === 'coluna' ? 'flex-col items-center justify-center gap-1.5 px-2 text-xs font-semibold' : 'items-center gap-3 px-3.5 text-left',
        className,
      )}
    >
      {/* Brilho sutil no topo para dar volume ao botão. */}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" aria-hidden />
      <AnimatePresence>
        {ondas.map((o) => (
          <motion.span
            key={o.id}
            className="pointer-events-none absolute size-10 rounded-full bg-white/35"
            style={{ left: o.x - 20, top: o.y - 20 }}
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: 6, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            aria-hidden
          />
        ))}
      </AnimatePresence>
      <IconeAtalho nome={atalho.icone} className="relative size-[22px] shrink-0" />
      {variante === 'coluna' ? (
        <span className="relative max-w-full truncate">{atalho.nome}</span>
      ) : (
        <span className="relative flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold">{atalho.nome}</span>
          {atalho.endereco && <span className="truncate text-[11px] text-white/75">{atalho.endereco.replace(/^https?:\/\//, '')}</span>}
        </span>
      )}
    </motion.button>
  )
}
