// Lista, prévia e editor de atalhos da tela de administração.
import { useState } from 'react'
import { motion, Reorder, useDragControls } from 'motion/react'
import { Check, GripVertical, Home, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ICONES, IconeAtalho } from '@/components/icones'
import { cn } from '@/lib/utils'
import { mola } from '@/lib/animacoes'
import { Campo, Entrada, Interruptor, Opcao, Secao } from './campos'
import { CORES, type AtalhoEd } from './tipos'

export function PreviaBotao({ atalho, onClick }: { atalho: AtalhoEd; onClick?: () => void }) {
  return (
    <motion.button
      type="button" layout onClick={onClick} transition={mola}
      style={{ background: atalho.cor }}
      className="relative flex h-[72px] min-w-0 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl px-2 text-xs font-semibold text-white"
    >
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" aria-hidden />
      <IconeAtalho nome={atalho.icone} className="relative size-[22px]" />
      <span className="relative max-w-full truncate">{atalho.nome || 'Sem nome'}</span>
    </motion.button>
  )
}

export function ItemAtalho({ atalho, ativo, onSelecionar }: { atalho: AtalhoEd; ativo: boolean; onSelecionar: () => void }) {
  const controles = useDragControls()
  return (
    <Reorder.Item
      value={atalho} dragListener={false} dragControls={controles}
      className={cn('flex items-center gap-2 rounded-lg border bg-card pr-3 transition-colors', ativo ? 'border-primary/70 bg-primary/10' : 'hover:bg-accent')}
      whileDrag={{ scale: 1.02, boxShadow: '0 12px 30px rgba(0,0,0,.45)' }}
    >
      <span onPointerDown={(e) => controles.start(e)} className="cursor-grab touch-none px-2 py-3 text-muted-foreground active:cursor-grabbing" aria-label="Arrastar">
        <GripVertical className="size-4" />
      </span>
      <button type="button" onClick={onSelecionar} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg text-white" style={{ background: atalho.cor }}>
          <IconeAtalho nome={atalho.icone} className="size-4" />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{atalho.nome || 'Sem nome'}</span>
        {atalho.noInicio && <Home className="size-3.5 text-muted-foreground" aria-label="Na tela Início" />}
        <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">{atalho.tipo}</span>
      </button>
    </Reorder.Item>
  )
}

export function EditorAtalho({ atalho, onMudar, onRemover }: { atalho: AtalhoEd; onMudar: (p: Partial<AtalhoEd>) => void; onRemover: () => void }) {
  const [confirmar, setConfirmar] = useState(false)
  return (
    <Secao titulo="Editar atalho" extra={
      <Button size="sm" variant={confirmar ? 'destructive' : 'ghost'} onClick={() => (confirmar ? onRemover() : setConfirmar(true))} onBlur={() => setConfirmar(false)}>
        <Trash2 className="size-4" /> {confirmar ? 'Confirmar' : 'Remover'}
      </Button>
    }>
      <div className="flex items-start gap-4">
        <div className="w-28 shrink-0"><PreviaBotao atalho={atalho} /></div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Campo rotulo="Nome"><Entrada value={atalho.nome} maxLength={30} onChange={(nome) => onMudar({ nome })} /></Campo>
          <div className="grid grid-cols-2 gap-2">
            <Opcao ativo={atalho.tipo === 'app'} onClick={() => onMudar({ tipo: 'app', abrirNo: undefined })} titulo="Programa" texto="Abre no PC" />
            <Opcao ativo={atalho.tipo === 'site'} onClick={() => onMudar({ tipo: 'site' })} titulo="Site" texto="Abre no PC ou no celular" />
          </div>
        </div>
      </div>

      <Campo
        rotulo={atalho.tipo === 'site' ? 'Endereço' : 'Programa ou pasta'}
        ajuda={atalho.tipo === 'site' ? 'Começa com https:// ou http://' : 'Caminho completo, ex.: C:\\Program Files\\...\\programa.exe'}
      >
        <Entrada value={atalho.alvo} onChange={(alvo) => onMudar({ alvo })} className="font-mono text-[13px]" spellCheck={false} />
      </Campo>

      {atalho.tipo === 'site' && (
        <div className="grid grid-cols-2 gap-2">
          <Opcao ativo={atalho.abrirNo !== 'celular'} onClick={() => onMudar({ abrirNo: undefined })} titulo="Abrir no PC" texto="O navegador do PC abre o site" />
          <Opcao ativo={atalho.abrirNo === 'celular'} onClick={() => onMudar({ abrirNo: 'celular' })} titulo="Abrir no celular" texto="Abre no navegador do celular" />
        </div>
      )}

      <Interruptor rotulo="Mostrar na tela Início" ajuda="Cabem até 6." valor={atalho.noInicio} onMudar={(noInicio) => onMudar({ noInicio })} />

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Ícone</span>
        <div className="grid grid-cols-9 gap-1.5">
          {Object.keys(ICONES).map((nome) => (
            <button
              key={nome} type="button" title={nome} onClick={() => onMudar({ icone: nome })}
              className={cn('grid aspect-square place-items-center rounded-lg border transition', atalho.icone === nome ? 'border-primary bg-primary/15 text-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground')}
            >
              <IconeAtalho nome={nome} className="size-[18px]" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Cor</span>
        <div className="flex flex-wrap items-center gap-2">
          {CORES.map((cor) => (
            <button
              key={cor} type="button" onClick={() => onMudar({ cor })} aria-label={cor}
              className={cn('grid size-8 place-items-center rounded-full transition', atalho.cor.toLowerCase() === cor && 'ring-2 ring-white ring-offset-2 ring-offset-card')}
              style={{ background: cor }}
            >
              {atalho.cor.toLowerCase() === cor && <Check className="size-4 text-white" />}
            </button>
          ))}
          <label className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed text-muted-foreground hover:text-foreground" title="Outra cor">
            <Plus className="size-4" />
            <input type="color" value={atalho.cor} onChange={(e) => onMudar({ cor: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </div>
      </div>
    </Secao>
  )
}
