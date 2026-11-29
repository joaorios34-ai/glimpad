import {
  ArrowDown, ArrowUp, BatteryCharging, BatteryMedium, Bluetooth, Cable, CircleDashed, Cpu, Gamepad2, HardDrive, Headphones, Keyboard,
  Layers, Lock, MemoryStick, Moon, Mouse, Power, Smartphone, Speaker, Thermometer, Watch, Wifi, WifiOff,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { CardAnimado as Card, CardHeader } from '@/components/ui/card'
import { NumeroAnimado } from '@/components/Animados'
import { Grafico } from '@/components/Grafico'
import { BotaoConfirmar } from '@/components/BotaoConfirmar'
import { useConexao } from '@/lib/conexao'
import { formatarBytes, formatarDuracao } from '@/lib/utils'
import type { Metrica } from '@/lib/tipos'
import { CORES } from './Inicio'

function CardMetrica({ nome, sub, Icone, cor, m, rodape, IconeRodape = Thermometer }: { nome: string; sub?: string; Icone: LucideIcon; cor: string; m?: Metrica | null; rodape: string; IconeRodape?: LucideIcon }) {
  return (
    <Card className="min-w-0 gap-1 p-3.5">
      <div className="flex items-center gap-2 text-xs font-semibold">
        <Icone className="size-4" style={{ color: cor }} aria-hidden />
        {nome}
      </div>
      <div className="truncate text-[11px] text-muted-foreground">{sub || ' '}</div>
      <div className="mt-0.5 flex items-baseline gap-0.5">
        <NumeroAnimado valor={m?.uso} className="text-4xl font-bold tracking-tight" />
        <span className="text-sm text-muted-foreground">%</span>
      </div>
      <Grafico valores={m?.historico ?? []} cor={cor} altura={34} />
      <div className="mt-auto flex items-center gap-1.5 text-xs text-slate-300">
        <IconeRodape className="size-3.5 text-muted-foreground" aria-hidden />
        {rodape}
      </div>
    </Card>
  )
}

const temp = (t?: number | null) => (t == null ? 'sem sensor' : `${Math.round(t)} °C`)

export function PC() {
  const { pc, enviar } = useConexao()
  const acao = (acao: string) => () => enviar({ tipo: 'acao', acao })
  const ramLivre = pc ? pc.ram.total - pc.ram.usado : null
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="grid min-h-0 flex-1 grid-cols-4 gap-2.5">
        <CardMetrica nome="CPU" sub={pc?.cpu.nome} Icone={Cpu} cor={CORES.cpu} m={pc?.cpu} rodape={temp(pc?.cpu.temp)} />
        <CardMetrica nome="GPU" sub={pc?.gpu.nome} Icone={Layers} cor={CORES.gpu} m={pc?.gpu} rodape={temp(pc?.gpu.temp)} />
        <CardMetrica nome="RAM" sub={pc ? `${formatarBytes(pc.ram.usado)} de ${formatarBytes(pc.ram.total)}` : ''} Icone={MemoryStick} cor={CORES.ram} m={pc?.ram} rodape={`${formatarBytes(ramLivre)} livre`} IconeRodape={CircleDashed} />
        <CardMetrica nome="Disco C:" sub={pc?.disco ? `${formatarBytes(pc.disco.usado, 0)} de ${formatarBytes(pc.disco.total, 0)}` : ''} Icone={HardDrive} cor={CORES.disco} m={pc?.disco} rodape={temp(pc?.disco?.temp)} />
      </div>

      <div className="flex h-[108px] shrink-0 gap-2.5">
        <CardRede />
        <CardBluetooth />
        <Card className="w-[132px] shrink-0 justify-between p-3">
          <CardHeader>
            {pc?.bateria?.carregando ? <BatteryCharging className="size-3.5" aria-hidden /> : <BatteryMedium className="size-3.5" aria-hidden />}
            Sistema
          </CardHeader>
          <div className="flex flex-col gap-0.5 text-xs">
            {pc?.bateria && <div className="flex justify-between gap-2"><span className="text-muted-foreground">Bateria</span><span className="font-semibold">{Math.round(pc.bateria.nivel)}%</span></div>}
            <div className="flex justify-between gap-2"><span className="text-muted-foreground">Ligado há</span><span className="font-semibold">{formatarDuracao(pc?.ligadoHaSegundos)}</span></div>
            {pc?.bateria?.naTomada && <div className="text-[11px] font-medium text-success">na tomada</div>}
          </div>
        </Card>
        <div className="grid w-[246px] shrink-0 grid-cols-3 gap-2">
          <BotaoConfirmar rotulo="Bloquear" cor="#be123c" pedirConfirmacao={false} icone={<Lock className="size-[22px]" strokeWidth={1.8} />} aoConfirmar={acao('bloquear')} />
          <BotaoConfirmar rotulo="Suspender" cor="#334155" icone={<Moon className="size-[22px]" strokeWidth={1.8} />} aoConfirmar={acao('suspender')} />
          <BotaoConfirmar rotulo="Desligar" cor="#334155" icone={<Power className="size-[22px]" strokeWidth={1.8} />} aoConfirmar={acao('desligar')} />
        </div>
      </div>
    </div>
  )
}

/** Barrinhas de sinal do Wi-Fi (0 a 4), acendendo conforme a força. */
function BarrasSinal({ sinal }: { sinal: number | null }) {
  const acesas = sinal == null ? 0 : sinal >= 80 ? 4 : sinal >= 60 ? 3 : sinal >= 35 ? 2 : 1
  return (
    <span className="flex h-3.5 items-end gap-[2px]" aria-label={sinal == null ? undefined : `Sinal ${sinal}%`}>
      {[0.35, 0.55, 0.78, 1].map((h, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full"
          style={{ height: `${h * 100}%` }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1, backgroundColor: i < acesas ? '#22c55e' : '#334155' }}
          transition={{ delay: 0.2 + i * 0.08, type: 'spring', stiffness: 300, damping: 20 }}
        />
      ))}
    </span>
  )
}

function CardRede() {
  const { pc } = useConexao()
  const c = pc?.conexao
  const Icone = c?.tipo === 'cabo' ? Cable : c?.tipo === 'desconectado' ? WifiOff : Wifi
  return (
    <Card className="min-w-0 flex-[1.3] justify-between p-3">
      <CardHeader className="justify-between">
        <span className="flex items-center gap-2"><Icone className="size-3.5" aria-hidden />Rede</span>
        {c?.tipo === 'wifi' && <BarrasSinal sinal={c.sinal} />}
      </CardHeader>
      <div className="min-w-0">
        <div className="truncate text-sm font-bold">{c?.tipo === 'desconectado' ? 'Sem conexão' : c?.nome ?? '–'}</div>
        <div className="truncate text-[11px] text-muted-foreground">
          {[c?.ip, c?.velocidadeMbps ? `${Math.round(c.velocidadeMbps)} Mbps` : null, c?.padrao].filter(Boolean).join(' · ') || ' '}
        </div>
      </div>
      <div className="flex gap-3 text-xs tabular-nums">
        <span className="flex items-center gap-1"><ArrowDown className="size-3 text-sky-400" aria-hidden />{formatarBytes(pc?.rede.baixando)}/s</span>
        <span className="flex items-center gap-1"><ArrowUp className="size-3 text-violet-400" aria-hidden />{formatarBytes(pc?.rede.enviando)}/s</span>
      </div>
    </Card>
  )
}

function CardBluetooth() {
  const { pc } = useConexao()
  const conectados = (pc?.bluetooth ?? []).filter((d) => d.conectado)
  const mostrar = conectados.slice(0, 2)
  return (
    <Card className="min-w-0 flex-1 gap-1.5 p-3">
      <CardHeader className="justify-between">
        <span className="flex items-center gap-2"><Bluetooth className="size-3.5" aria-hidden />Bluetooth</span>
        {conectados.length > 0 && (
          <motion.span
            key={conectados.length}
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            className="flex size-5 items-center justify-center rounded-full bg-sky-500/20 text-[11px] font-bold tracking-normal text-sky-300"
            aria-label={`${conectados.length} conectado(s)`}
          >
            {conectados.length}
          </motion.span>
        )}
      </CardHeader>
      {conectados.length === 0 ? (
        <div className="flex flex-1 items-center text-xs text-muted-foreground">Nenhum aparelho conectado</div>
      ) : (
        <div className="flex flex-col gap-1">
          <AnimatePresence initial={false}>
            {mostrar.map((d) => (
              <motion.div
                key={d.nome}
                layout
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                className="flex items-center gap-2 rounded-lg bg-secondary/60 px-2 py-1 text-xs"
              >
                <IconeAparelho nome={d.nome} />
                <span className="min-w-0 flex-1 truncate font-medium">{d.nome}</span>
                {d.bateria != null && (
                  <span className={d.bateria <= 20 ? 'font-semibold text-rose-400' : 'text-muted-foreground'}>{d.bateria}%</span>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </Card>
  )
}

/** Escolhe um ícone pelo nome do aparelho (fone, mouse, teclado, controle...). */
function IconeAparelho({ nome }: { nome: string }) {
  const n = nome.toLowerCase()
  const Icone = /buds|pods|fone|head|ear|jbl|wh-|wf-|airdots|qcy/.test(n) ? Headphones
    : /mouse|mx /.test(n) ? Mouse
    : /keyboard|teclado|keys/.test(n) ? Keyboard
    : /controller|controle|xbox|dualsense|dualshock|gamepad/.test(n) ? Gamepad2
    : /speaker|caixa|soundbar|boom|flip|charge/.test(n) ? Speaker
    : /watch|band|rel.gio/.test(n) ? Watch
    : /phone|iphone|galaxy|moto|xiaomi|redmi/.test(n) ? Smartphone
    : Bluetooth
  return <Icone className="size-3.5 shrink-0 text-sky-400" aria-hidden />
}
