import { motion } from 'motion/react'
import { CardAnimado } from '@/components/ui/card'
import { BarraProgresso, Capa, Controles, Volume, nomeDoApp } from '@/components/Midia'
import { Equalizador, TextoTrocado } from '@/components/Animados'
import { useConexao } from '@/lib/conexao'
import { item } from '@/lib/animacoes'

export function Musica() {
  const { midia } = useConexao()
  const subtitulo = midia.ativo ? [midia.artista, midia.album].filter(Boolean).join(' · ') : 'Spotify, YouTube ou qualquer player do Windows aparece aqui'
  return (
    <div className="flex min-h-0 flex-1 gap-3.5">
      <motion.div variants={item} className="flex aspect-square h-full max-h-[300px] items-center">
        <Capa tamanho={300} className="max-h-full max-w-full rounded-[22px]" />
      </motion.div>
      <CardAnimado className="min-w-0 flex-1 gap-3.5 px-5 py-4">
        <div className="flex items-center gap-2">
          {midia.ativo ? (
            <span className="flex items-center gap-2 rounded-full bg-emerald-950 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
              <Equalizador ativo={!!midia.tocando} cor="var(--color-success)" />
              {nomeDoApp(midia.app)}
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground">Nenhum player ativo no PC</span>
          )}
        </div>
        <div className="min-w-0">
          <TextoTrocado chave={`${midia.ativo}|${midia.titulo}`} className="text-2xl font-bold">
            {midia.ativo ? midia.titulo || 'Sem título' : 'Nada tocando'}
          </TextoTrocado>
          <TextoTrocado chave={subtitulo} className="mt-1 text-[15px] text-muted-foreground">{subtitulo}</TextoTrocado>
        </div>
        <BarraProgresso grossa />
        <Controles grande extras />
        <div className="mt-auto">
          <Volume />
        </div>
      </CardAnimado>
    </div>
  )
}
