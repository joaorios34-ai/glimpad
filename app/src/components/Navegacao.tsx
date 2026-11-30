import { House, LayoutGrid, LockOpen, Monitor, Music, Wifi, WifiOff } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/utils'
import { useConexao } from '@/lib/conexao'
import { mola } from '@/lib/animacoes'
import { semCriptografia } from '@/lib/seguranca'

export type Tela = 'inicio' | 'apps' | 'pc' | 'musica'

const ABAS: { id: Tela; nome: string; Icone: typeof House }[] = [
  { id: 'inicio', nome: 'Início', Icone: House },
  { id: 'apps', nome: 'Apps & Sites', Icone: LayoutGrid },
  { id: 'pc', nome: 'PC', Icone: Monitor },
  { id: 'musica', nome: 'Música', Icone: Music },
]

export function Navegacao({ tela, mudar }: { tela: Tela; mudar: (t: Tela) => void }) {
  const { estado, config } = useConexao()
  const online = estado === 'conectado'
  return (
    <nav aria-label="Telas" className="flex h-9 shrink-0 items-center gap-1">
      {ABAS.map(({ id, nome, Icone }) => {
        const ativa = tela === id
        return (
          <motion.button
            key={id}
            type="button"
            onClick={() => mudar(id)}
            aria-current={ativa ? 'page' : undefined}
            whileTap={{ scale: 0.93 }}
            className={cn(
              'relative flex h-9 items-center gap-1.5 rounded-full px-3 text-xs transition-colors duration-300',
              ativa ? 'font-semibold text-white' : 'font-medium text-muted-foreground',
            )}
          >
            {/* A "pílula" desliza de uma aba para a outra. */}
            {ativa && <motion.span layoutId="aba-ativa" className="absolute inset-0 rounded-full bg-secondary" transition={mola} />}
            <motion.span className="relative flex" animate={ativa ? { rotate: [0, -12, 8, 0], scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.45 }}>
              <Icone className="size-3.5" strokeWidth={2} aria-hidden />
            </motion.span>
            <span className="relative">{nome}</span>
          </motion.button>
        )
      })}
      <div className="flex-1" />
      {semCriptografia() && (
        <span className="mr-2 flex items-center gap-1 text-[11px] text-amber-300" title="Conexão sem criptografia. Use o Tailscale para proteger.">
          <LockOpen className="size-3.5" aria-hidden /> sem criptografia
        </span>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={online ? 'on' : 'off'}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
        >
          {online ? (
            <span className="relative flex">
              <Wifi className="size-3.5 text-success" aria-hidden />
            </span>
          ) : (
            <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }} className="flex">
              <WifiOff className="size-3.5 text-amber-400" aria-hidden />
            </motion.span>
          )}
          {online ? config?.nomeDoPC ?? 'PC' : 'Reconectando…'}
        </motion.span>
      </AnimatePresence>
    </nav>
  )
}
