import { Music, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Slider } from '@/components/ui/slider'
import { useConexao } from '@/lib/conexao'
import { cn, formatarTempo } from '@/lib/utils'
import { mola } from '@/lib/animacoes'
import { usePosicaoMidia } from '@/hooks/uteis'

export function nomeDoApp(app?: string) {
  if (!app) return 'Player'
  const a = app.toLowerCase()
  if (a.includes('spotify')) return 'Spotify'
  if (a.includes('chrome')) return 'Chrome'
  if (a.includes('msedge') || a.includes('edge')) return 'Edge'
  if (a.includes('firefox')) return 'Firefox'
  if (a.includes('zunemusic') || a.includes('media')) return 'Media Player'
  return app.replace(/\.exe$/i, '').split(/[!\\]/).pop() ?? 'Player'
}

/** Capa do álbum: troca com fade e "respira" um brilho enquanto toca. */
export function Capa({ tamanho, className }: { tamanho: number; className?: string }) {
  const { midia } = useConexao()
  const chave = midia.capa || midia.capaHD ? `${midia.titulo}|${midia.artista}` : 'vazia'
  return (
    <div className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
      <motion.div
        aria-hidden
        className={cn('absolute -inset-2 bg-indigo-500/40 blur-2xl', className)}
        animate={midia.tocando ? { opacity: [0.35, 0.7, 0.35], scale: [0.92, 1, 0.92] } : { opacity: 0, scale: 0.9 }}
        transition={midia.tocando ? { duration: 4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.6 }}
      />
      <motion.div
        className={cn('relative flex size-full items-center justify-center overflow-hidden bg-indigo-950', className)}
        animate={{ scale: midia.tocando || !midia.ativo ? 1 : 0.94 }}
        transition={mola}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={chave}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            {midia.capa || midia.capaHD ? (
              <>
                {midia.capa && <img src={midia.capa} alt="" className="absolute inset-0 size-full object-cover" />}
                {midia.capaHD && <CapaHD url={midia.capaHD} />}
              </>
            ) : (
              <motion.span
                animate={midia.tocando ? { rotate: [0, -8, 8, 0], y: [0, -3, 0] } : {}}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="flex"
              >
                <Music className="text-indigo-200" style={{ width: tamanho * 0.36, height: tamanho * 0.36 }} strokeWidth={1.5} aria-hidden />
              </motion.span>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

/** A versão em alta resolução aparece por cima da miniatura quando termina de carregar. */
function CapaHD({ url }: { url: string }) {
  const [carregou, setCarregou] = useState(false)
  useEffect(() => setCarregou(false), [url])
  return (
    <motion.img
      src={url}
      alt=""
      onLoad={() => setCarregou(true)}
      className="absolute inset-0 size-full object-cover"
      initial={{ opacity: 0 }}
      animate={{ opacity: carregou ? 1 : 0 }}
      transition={{ duration: 0.6 }}
    />
  )
}

export function BarraProgresso({ grossa = false }: { grossa?: boolean }) {
  const { midia, midiaRecebidaEm } = useConexao()
  const posicao = usePosicaoMidia(midia, midiaRecebidaEm)
  const duracao = midia.duracao ?? 0
  const p = duracao > 0 ? (posicao / duracao) * 100 : 0
  return (
    <div className="flex items-center gap-2 text-[11px] tabular-nums text-muted-foreground">
      <span className="w-8">{formatarTempo(posicao)}</span>
      <div className={cn('relative flex-1 overflow-hidden rounded-full bg-muted', grossa ? 'h-1.5' : 'h-1')}>
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-indigo-300 transition-[width] duration-500 ease-linear" style={{ width: `${p}%` }} />
      </div>
      <span className="w-8 text-right">{formatarTempo(duracao)}</span>
    </div>
  )
}

function BotaoRedondo({ rotulo, onClick, className, children, pressionado }: { rotulo: string; onClick: () => void; className?: string; children: ReactNode; pressionado?: boolean }) {
  return (
    <motion.button
      type="button"
      aria-label={rotulo}
      aria-pressed={pressionado}
      onClick={onClick}
      whileTap={{ scale: 0.86 }}
      transition={mola}
      className={cn('flex shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', className)}
    >
      {children}
    </motion.button>
  )
}

export function Controles({ grande = false, extras = false }: { grande?: boolean; extras?: boolean }) {
  const { midia, enviar } = useConexao()
  const cmd = (comando: string) => () => enviar({ tipo: 'midia', comando })
  const pequeno = grande ? 'size-13' : 'size-11'
  const principal = grande ? 'size-16' : 'size-[52px]'
  const RepetirIcone = midia.repetir === 1 ? Repeat1 : Repeat
  const repetindo = (midia.repetir ?? 0) > 0
  return (
    <div className="flex items-center justify-center gap-3.5">
      {extras && (
        <BotaoRedondo rotulo="Aleatório" pressionado={!!midia.aleatorio} onClick={cmd('aleatorio')} className="size-11">
          <Shuffle className={cn('size-5 transition-colors', midia.aleatorio ? 'text-indigo-300' : 'text-muted-foreground')} />
        </BotaoRedondo>
      )}
      <BotaoRedondo rotulo="Faixa anterior" onClick={cmd('anterior')} className={cn(pequeno, 'bg-secondary text-secondary-foreground')}>
        <SkipBack className="size-5" />
      </BotaoRedondo>
      <BotaoRedondo rotulo={midia.tocando ? 'Pausar' : 'Tocar'} onClick={cmd('tocar-pausar')} className={cn(principal, 'bg-primary text-white shadow-lg shadow-indigo-500/30')}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={midia.tocando ? 'pausa' : 'play'}
            className="flex"
            initial={{ scale: 0.3, rotate: -90, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.3, rotate: 90, opacity: 0 }}
            transition={mola}
          >
            {midia.tocando ? <Pause className="size-6" fill="currentColor" /> : <Play className="size-6 translate-x-0.5" fill="currentColor" />}
          </motion.span>
        </AnimatePresence>
      </BotaoRedondo>
      <BotaoRedondo rotulo="Próxima faixa" onClick={cmd('proxima')} className={cn(pequeno, 'bg-secondary text-secondary-foreground')}>
        <SkipForward className="size-5" />
      </BotaoRedondo>
      {extras && (
        <BotaoRedondo rotulo="Repetir" pressionado={repetindo} onClick={cmd('repetir')} className="size-11">
          <RepetirIcone className={cn('size-5 transition-colors', repetindo ? 'text-indigo-300' : 'text-muted-foreground')} />
        </BotaoRedondo>
      )}
    </div>
  )
}

export function Volume({ compacto = false }: { compacto?: boolean }) {
  const { audio, enviar } = useConexao()
  // Valor local enquanto o dedo arrasta, para não "pular" com as atualizações do PC.
  const [arrastando, setArrastando] = useState<number | null>(null)
  const ultimoEnvio = useRef(0)
  const valor = arrastando ?? audio.volume ?? 0

  useEffect(() => {
    if (arrastando === null) return
    const t = setTimeout(() => setArrastando(null), 1500)
    return () => clearTimeout(t)
  }, [arrastando])

  const mudar = ([v]: number[]) => {
    setArrastando(v)
    const agora = Date.now()
    if (agora - ultimoEnvio.current > 80) {
      ultimoEnvio.current = agora
      enviar({ tipo: 'midia', comando: 'volume', valor: v })
    }
  }

  const Icone = audio.mudo || valor === 0 ? VolumeX : valor < 50 ? Volume1 : Volume2
  return (
    <div className="flex w-full items-center gap-3">
      <BotaoRedondo
        rotulo={audio.mudo ? 'Tirar do mudo' : 'Mudo'}
        onClick={() => enviar({ tipo: 'midia', comando: 'mudo' })}
        className={compacto ? 'size-9' : 'size-11 rounded-lg bg-secondary'}
      >
        <motion.span key={audio.mudo ? 'm' : 'v'} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={mola} className="flex">
          <Icone className={cn('size-5', audio.mudo && 'text-amber-400')} />
        </motion.span>
      </BotaoRedondo>
      <Slider
        value={[valor]}
        max={100}
        step={1}
        onValueChange={mudar}
        onValueCommit={([v]) => enviar({ tipo: 'midia', comando: 'volume', valor: v })}
        className={cn(audio.mudo && 'opacity-50')}
      />
      {!compacto && <span className="w-10 text-right text-sm font-semibold tabular-nums">{Math.round(valor)}%</span>}
    </div>
  )
}
