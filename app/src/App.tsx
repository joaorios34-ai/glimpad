import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { tela as variantesTela } from '@/lib/animacoes'
import { ProvedorConexao, useConexao } from '@/lib/conexao'
import { Navegacao, type Tela } from '@/components/Navegacao'
import { Inicio } from '@/screens/Inicio'
import { Apps } from '@/screens/Apps'
import { PC } from '@/screens/PC'
import { Musica } from '@/screens/Musica'
import { Pareamento } from '@/screens/Pareamento'
import { Horizontal } from '@/lib/orientacao'
import { emModoNoturno, useProtecaoTela, useRelogio, useTelaAcesa } from '@/hooks/uteis'

function RelogioNoturno({ deslocamento }: { deslocamento: { x: number; y: number } }) {
  const agora = useRelogio(10_000)
  // Anda pela tela devagar para não marcar o display.
  const passo = Math.floor(agora.getTime() / 60_000) % 8
  const pos = [[-40, -20], [30, -30], [40, 20], [-30, 30], [0, -40], [-50, 0], [50, 0], [0, 40]][passo]
  return (
    <div className="flex h-full items-center justify-center bg-black">
      <motion.div
        className="text-center"
        animate={{ x: pos[0] + deslocamento.x * 4, y: pos[1] + deslocamento.y * 4 }}
        transition={{ duration: 8, ease: 'easeInOut' }}
      >
        <div className="text-[120px] leading-none font-semibold tracking-tighter text-slate-500 tabular-nums">
          {agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="mt-2 text-sm text-slate-600 first-letter:uppercase">
          {agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </motion.div>
    </div>
  )
}

// Lembra a última orientação, para não girar errado enquanto conecta.
// A chave mantém o nome antigo ("painel-pc") para não perder o que já está salvo nos celulares.
function useOrientacaoSalva(doServidor?: { travarHorizontal: boolean; lado: 'esquerda' | 'direita' }) {
  const padrao = { travarHorizontal: true, lado: 'esquerda' as const }
  if (doServidor) {
    try { localStorage.setItem('painel-pc-orientacao', JSON.stringify(doServidor)) } catch { /* ignore */ }
    return doServidor
  }
  try { return JSON.parse(localStorage.getItem('painel-pc-orientacao') ?? '') as typeof doServidor & object } catch { return padrao }
}

function Painel() {
  const { estado, config, pc } = useConexao()
  const [tela, setTela] = useState<Tela>('inicio')
  const [noturnoDispensado, setNoturnoDispensado] = useState(false)
  const agora = useRelogio(30_000)
  const { deslocamento, escuro } = useProtecaoTela(config)
  useTelaAcesa()

  const orientacao = useOrientacaoSalva(config?.orientacao)

  if (estado === 'sem-token') return <Horizontal ativo={orientacao.travarHorizontal} lado={orientacao.lado}><Pareamento /></Horizontal>

  const noturno = emModoNoturno(config, agora) && !noturnoDispensado

  return (
    <Horizontal ativo={orientacao.travarHorizontal} lado={orientacao.lado}>
    <AnimatePresence mode="wait" initial={false}>
    {noturno ? (
      <motion.button
        key="noturno"
        type="button"
        className="block size-full"
        aria-label="Sair do modo noturno"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.03 }}
        transition={{ duration: 0.8 }}
        onClick={() => {
          setNoturnoDispensado(true)
          setTimeout(() => setNoturnoDispensado(false), 5 * 60_000) // volta ao relógio noturno depois de 5 min
        }}
      >
        <RelogioNoturno deslocamento={deslocamento} />
      </motion.button>
    ) : (
    <motion.div
      key="painel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="relative h-full"
      style={{
        paddingTop: 'max(12px, var(--seguro-topo))',
        paddingBottom: 'max(12px, var(--seguro-baixo))',
        paddingLeft: 'max(16px, var(--seguro-esquerda))',
        paddingRight: 'max(16px, var(--seguro-direita))',
      }}
    >
      <div className="deslocar flex h-full flex-col gap-2.5" style={{ transform: `translate(${deslocamento.x}px, ${deslocamento.y}px)` }}>
        <Navegacao tela={tela} mudar={setTela} />
        <AnimatePresence mode="wait">
          <motion.div
            key={tela}
            variants={variantesTela}
            initial="inicial"
            animate="visivel"
            exit="saida"
            className="flex min-h-0 flex-1 flex-col"
          >
            {tela === 'inicio' && <Inicio />}
            {tela === 'apps' && <Apps />}
            {tela === 'pc' && <PC />}
            {tela === 'musica' && <Musica />}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {estado !== 'conectado' && !pc && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/90 text-center backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
              <RefreshCw className="size-7 animate-spin text-indigo-300" aria-hidden />
            </motion.div>
            <p className="font-semibold">Procurando o PC…</p>
            <p className="max-w-xs text-sm text-muted-foreground">Confira se o PC está ligado e o painel está rodando nele.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Escurece depois de um tempo sem toque; qualquer toque volta. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-[1500ms]"
        style={{ opacity: escuro ? 0.75 : 0 }}
      />
    </motion.div>
    )}
    </AnimatePresence>
    </Horizontal>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ProvedorConexao>
        <Painel />
      </ProvedorConexao>
    </MotionConfig>
  )
}
