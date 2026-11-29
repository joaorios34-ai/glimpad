import { Calendar, Cpu, HardDrive, Layers, Lock, MemoryStick, Timer, VolumeX } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { CardAnimado, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { BotaoAtalho } from '@/components/BotaoAtalho'
import { BotaoConfirmar } from '@/components/BotaoConfirmar'
import { BarraProgresso, Capa, Controles, Volume, nomeDoApp } from '@/components/Midia'
import { Equalizador, NumeroAnimado, TextoTrocado } from '@/components/Animados'
import { useConexao } from '@/lib/conexao'
import { item, mola, toque } from '@/lib/animacoes'
import { formatarBytes, formatarTempo } from '@/lib/utils'
import { useFoco, useRelogio } from '@/hooks/uteis'

export const CORES = { cpu: '#38bdf8', gpu: '#a78bfa', ram: '#fbbf24', disco: '#f87171' }

/** Cada dígito da hora desliza quando muda. */
function Digito({ d }: { d: string }) {
  return (
    <span className="relative inline-block overflow-hidden" style={{ width: '0.62em' }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={d}
          className="inline-block w-full text-center"
          initial={{ y: '70%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-70%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        >
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Relogio() {
  const agora = useRelogio()
  const foco = useFoco(25)
  const data = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', '')
  const dataTexto = data.charAt(0).toUpperCase() + data.slice(1)
  const [h, m] = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }).split(':')
  const progressoFoco = 1 - foco.restante / (25 * 60)
  return (
    <CardAnimado className="w-[30%] max-w-56 min-w-44 justify-between">
      <div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Calendar className="size-3.5" aria-hidden />
          {dataTexto}
        </div>
        <div className="mt-1 flex text-[64px] leading-[1.05] font-bold tracking-tighter" aria-label={`${h}:${m}`}>
          {h.split('').map((d, i) => <Digito key={`h${i}`} d={d} />)}
          <motion.span animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="-mt-1 px-0.5">:</motion.span>
          {m.split('').map((d, i) => <Digito key={`m${i}`} d={d} />)}
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <CardHeader className="gap-1.5">
          <motion.span className="flex" animate={foco.rodando ? { rotate: [0, 15, -15, 0] } : { rotate: 0 }} transition={{ duration: 1, repeat: foco.rodando ? Infinity : 0, repeatDelay: 2 }}>
            <Timer className="size-3.5" aria-hidden />
          </motion.span>
          Foco
        </CardHeader>
        <div className="flex items-center gap-2">
          <span className="text-xl font-semibold tabular-nums">{formatarTempo(foco.restante)}</span>
          <motion.button
            type="button"
            whileTap={toque}
            transition={mola}
            onClick={foco.alternar}
            onDoubleClick={foco.zerar}
            className="relative ml-auto h-9 overflow-hidden rounded-full bg-secondary px-3.5 text-sm font-semibold"
          >
            {/* O botão vai se enchendo conforme o tempo de foco passa. */}
            <motion.span className="absolute inset-y-0 left-0 bg-indigo-500/35" animate={{ width: `${progressoFoco * 100}%` }} transition={{ duration: 0.4 }} aria-hidden />
            <span className="relative">{foco.rodando ? 'Pausar' : foco.restante === 0 ? 'De novo' : 'Iniciar'}</span>
          </motion.button>
        </div>
      </div>
    </CardAnimado>
  )
}

function PlayerMini() {
  const { midia } = useConexao()
  return (
    <CardAnimado className="min-w-0 flex-1 gap-3">
      <div className="flex items-center gap-3.5">
        <Capa tamanho={88} className="rounded-xl" />
        <div className="min-w-0 flex-1">
          {midia.ativo ? (
            <>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-success">
                <Equalizador ativo={!!midia.tocando} cor="var(--color-success)" />
                {nomeDoApp(midia.app)} · {midia.tocando ? 'tocando' : 'pausado'}
              </div>
              <TextoTrocado chave={`${midia.titulo}`} className="mt-1 text-[17px] font-bold">{midia.titulo || 'Sem título'}</TextoTrocado>
              <TextoTrocado chave={`${midia.artista}`} className="text-[13px] text-muted-foreground">{midia.artista}</TextoTrocado>
            </>
          ) : (
            <>
              <div className="text-[15px] font-semibold">Nada tocando</div>
              <div className="text-[13px] text-muted-foreground">Toque algo no PC para aparecer aqui</div>
            </>
          )}
        </div>
      </div>
      <BarraProgresso />
      <div className="flex items-center gap-2">
        <Controles />
        <div className="ml-1 min-w-0 flex-1">
          <Volume compacto />
        </div>
      </div>
    </CardAnimado>
  )
}

function ResumoPC() {
  const { pc } = useConexao()
  const linhas = [
    { nome: 'CPU', Icone: Cpu, cor: CORES.cpu, uso: pc?.cpu.uso, detalhe: pc?.cpu.temp != null ? `${Math.round(pc.cpu.temp)} °C` : '' },
    { nome: 'GPU', Icone: Layers, cor: CORES.gpu, uso: pc?.gpu.uso, detalhe: pc?.gpu.temp != null ? `${Math.round(pc.gpu.temp)} °C` : '' },
    { nome: 'RAM', Icone: MemoryStick, cor: CORES.ram, uso: pc?.ram.uso, detalhe: pc ? `${formatarBytes(pc.ram.usado)} / ${formatarBytes(pc.ram.total, 0)}` : '' },
    { nome: 'Disco', Icone: HardDrive, cor: CORES.disco, uso: pc?.disco?.uso, detalhe: 'C:' },
  ]
  return (
    <CardAnimado className="w-[30%] max-w-60 min-w-48 gap-2.5">
      <CardHeader className="justify-between">
        <span>PC</span>
        <span className="truncate pl-2 normal-case tracking-normal">{pc?.cpu.nome?.replace(/AMD |Intel\(R\) |Core\(TM\) |with Radeon Graphics/gi, '')}</span>
      </CardHeader>
      {linhas.map(({ nome, Icone, cor, uso, detalhe }, i) => (
        <motion.div
          key={nome}
          className="flex flex-col gap-1.5"
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...mola, delay: 0.15 + i * 0.06 }}
        >
          <div className="flex items-center gap-2 text-xs">
            <Icone className="size-[15px]" style={{ color: cor }} aria-hidden />
            <span className="w-9 font-semibold">{nome}</span>
            <span className="truncate text-[11px] text-muted-foreground">{detalhe}</span>
            <span className="ml-auto text-sm font-bold">
              <NumeroAnimado valor={uso} />%
            </span>
          </div>
          <Progress value={uso} cor={cor} />
        </motion.div>
      ))}
    </CardAnimado>
  )
}

export function Inicio() {
  const { config, enviar, audio } = useConexao()
  const atalhos = (config?.atalhos ?? []).filter((a) => a.noInicio).slice(0, 6)
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="flex min-h-0 flex-1 gap-2.5">
        <Relogio />
        <PlayerMini />
        <ResumoPC />
      </div>
      <div className="flex h-[82px] shrink-0 gap-2.5">
        <BotaoConfirmar
          rotulo="Bloquear"
          cor="#be123c"
          icone={<Lock className="size-[22px]" strokeWidth={1.8} />}
          pedirConfirmacao={false}
          aoConfirmar={() => enviar({ tipo: 'acao', acao: 'bloquear' })}
          className="flex-1"
        />
        <motion.button
          type="button"
          variants={item}
          whileTap={toque}
          onClick={() => enviar({ tipo: 'midia', comando: 'mudo' })}
          style={{ backgroundColor: audio.mudo ? '#b45309' : '#334155' }}
          className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl text-xs font-semibold text-white transition-colors duration-300"
        >
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" aria-hidden />
          <VolumeX className="relative size-[22px]" strokeWidth={1.8} aria-hidden />
          <span className="relative">{audio.mudo ? 'No mudo' : 'Mudo'}</span>
        </motion.button>
        {atalhos.map((a) => (
          <BotaoAtalho key={a.id} atalho={a} className="flex-1" />
        ))}
      </div>
    </div>
  )
}
