import { CardAnimado as Card, CardHeader } from '@/components/ui/card'
import { BotaoAtalho } from '@/components/BotaoAtalho'
import { useConexao } from '@/lib/conexao'

export function Apps() {
  const { config } = useConexao()
  const atalhos = config?.atalhos ?? []
  const apps = atalhos.filter((a) => a.tipo === 'app')
  const sites = atalhos.filter((a) => a.tipo === 'site')
  return (
    <div className="grid min-h-0 flex-1 grid-cols-2 gap-3">
      <Card className="min-h-0 gap-2.5 overflow-y-auto">
        <CardHeader>Apps</CardHeader>
        <div className="grid grid-cols-2 gap-2.5">
          {apps.map((a) => (
            <BotaoAtalho key={a.id} atalho={a} variante="linha" className="min-h-14" />
          ))}
        </div>
        {apps.length === 0 && <Vazio />}
      </Card>
      <Card className="min-h-0 gap-2.5 overflow-y-auto">
        <CardHeader>Sites</CardHeader>
        <div className="flex flex-col gap-2.5">
          {sites.map((a) => (
            <BotaoAtalho key={a.id} atalho={a} variante="linha" className="min-h-14" />
          ))}
        </div>
        {sites.length === 0 && <Vazio />}
      </Card>
    </div>
  )
}

function Vazio() {
  return <p className="text-sm text-muted-foreground">Adicione atalhos no config.json, no PC.</p>
}
