// Painel de administração: abre só no próprio PC (o servidor recusa o resto).
// Edita o config.json; o celular recebe as mudanças na hora.
// As peças ficam em components/admin/.
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, Reorder } from 'motion/react'
import { AlertTriangle, Check, Home, Loader2, Moon, Plus, QrCode, RotateCcw, Shield, Smartphone, Wifi, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BotaoReiniciar, Campo, Entrada, Interruptor, Opcao, Secao, TelaCheia } from '@/components/admin/campos'
import { EditorAtalho, ItemAtalho, PreviaBotao } from '@/components/admin/atalhos'
import { CORES, novaChave, semChaves, type AtalhoEd, type ConfigEd, type EstadoReinicio } from '@/components/admin/tipos'
import { cn } from '@/lib/utils'
import { mola } from '@/lib/animacoes'

export default function Admin() {
  const [original, setOriginal] = useState<ConfigEd | null>(null)
  const [cfg, setCfg] = useState<ConfigEd | null>(null)
  const [dispositivos, setDispositivos] = useState(0)
  const [tailscale, setTailscale] = useState<{ ok: boolean | null; mensagem: string; link: string | null; endereco: string | null } | null>(null)
  const [erroCarregar, setErroCarregar] = useState('')
  const [selecionado, setSelecionado] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [erros, setErros] = useState<string[]>([])
  const [aviso, setAviso] = useState<string | null>(null)
  const [pedirReinicio, setPedirReinicio] = useState(false)
  const [reiniciando, setReiniciando] = useState<EstadoReinicio>('nao')

  useEffect(() => {
    document.title = 'Painel do PC — Administração'
    fetch('/api/admin/config')
      .then(async (r) => {
        const dados = await r.json()
        if (!r.ok) throw new Error(dados.erro || 'Não consegui carregar.')
        const c: ConfigEd = { ...dados.config, atalhos: dados.config.atalhos.map((a: Omit<AtalhoEd, '_k'>) => ({ ...a, _k: novaChave() })) }
        setOriginal(c)
        setCfg(c)
        setDispositivos(dados.dispositivos)
        setTailscale(dados.tailscale)
        setSelecionado(c.atalhos[0]?._k ?? null)
      })
      .catch((e) => setErroCarregar(e.message))
  }, [])

  const mudou = useMemo(
    () => !!cfg && !!original && JSON.stringify(semChaves(cfg)) !== JSON.stringify(semChaves(original)),
    [cfg, original],
  )

  // Avisa antes de fechar a aba com mudanças não salvas.
  useEffect(() => {
    if (!mudou) return
    const f = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', f)
    return () => window.removeEventListener('beforeunload', f)
  }, [mudou])

  if (erroCarregar) return <TelaCheia><Shield className="size-10 text-muted-foreground" /><p className="max-w-sm text-center text-muted-foreground">{erroCarregar}<br />Abra <b className="text-foreground">http://localhost:3000/admin</b> no navegador do PC.</p></TelaCheia>
  if (!cfg) return <TelaCheia><Loader2 className="size-8 animate-spin text-muted-foreground" /></TelaCheia>

  const atualizar = (parcial: Partial<ConfigEd>) => setCfg({ ...cfg, ...parcial })
  const atualizarAtalho = (k: string, parcial: Partial<AtalhoEd>) =>
    atualizar({ atalhos: cfg.atalhos.map((a) => (a._k === k ? { ...a, ...parcial } : a)) })

  const adicionar = () => {
    const a: AtalhoEd = { _k: novaChave(), id: '', nome: 'Novo atalho', tipo: 'site', alvo: 'https://', icone: 'globe', cor: CORES[(cfg.atalhos.length * 3) % CORES.length], noInicio: false }
    atualizar({ atalhos: [...cfg.atalhos, a] })
    setSelecionado(a._k)
  }
  const remover = (k: string) => {
    const resto = cfg.atalhos.filter((a) => a._k !== k)
    atualizar({ atalhos: resto })
    if (selecionado === k) setSelecionado(resto[0]?._k ?? null)
  }

  const salvar = async () => {
    setSalvando(true)
    setErros([])
    try {
      const r = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: semChaves(cfg) }),
      })
      const dados = await r.json()
      if (!r.ok) return setErros(dados.erros ?? [dados.erro ?? 'Não deu para salvar.'])
      // Ids gerados pelo servidor para atalhos novos voltam na próxima leitura.
      const novo = await (await fetch('/api/admin/config')).json()
      const chaves = cfg.atalhos.map((a) => a._k)
      const c: ConfigEd = { ...novo.config, atalhos: novo.config.atalhos.map((a: Omit<AtalhoEd, '_k'>, i: number) => ({ ...a, _k: chaves[i] ?? novaChave() })) }
      setOriginal(c)
      setCfg(c)
      if (dados.precisaReiniciar) {
        setPedirReinicio(true)
        setAviso('Salvo. Reinicie o servidor para aplicar a porta ou o modo de acesso.')
      } else {
        setAviso('Salvo. O celular já recebeu as mudanças.')
        setTimeout(() => setAviso(null), 4000)
      }
    } catch {
      setErros(['O servidor não respondeu. Ele está rodando?'])
    } finally {
      setSalvando(false)
    }
  }

  const reiniciar = async () => {
    if (reiniciando === 'nao') { setReiniciando('confirmar'); setTimeout(() => setReiniciando((r) => (r === 'confirmar' ? 'nao' : r)), 4000); return }
    if (reiniciando !== 'confirmar') return
    setReiniciando('sim')
    let porta = Number(location.port || 80)
    try {
      const r = await fetch('/api/admin/reiniciar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      porta = (await r.json()).porta ?? porta
    } catch { /* o servidor já pode ter caído */ }
    // Espera o servidor voltar (na porta nova, se mudou) e recarrega a página.
    const destino = Number(location.port || 80) === porta ? '/admin' : `${location.protocol}//${location.hostname}:${porta}/admin`
    const inicio = Date.now()
    await new Promise((r) => setTimeout(r, 1500))
    while (Date.now() - inicio < 30_000) {
      if (destino === '/admin') {
        try { const r = await fetch('/api/admin/config', { cache: 'no-store' }); if (r.ok) break } catch { /* ainda subindo */ }
        await new Promise((r) => setTimeout(r, 700))
      } else {
        await new Promise((r) => setTimeout(r, 3000))
        break
      }
    }
    location.href = destino
  }

  const atual = cfg.atalhos.find((a) => a._k === selecionado) ?? null
  const noInicio = cfg.atalhos.filter((a) => a.noInicio)

  return (
    <div className="h-full overflow-y-auto select-text">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 pb-32 pt-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Painel do PC</p>
            <h1 className="text-2xl font-bold">Administração</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/parear" className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-accent">
              <QrCode className="size-4" /> Parear celular
              <span className="flex items-center gap-1 text-muted-foreground"><Smartphone className="size-3.5" />{dispositivos}</span>
            </a>
            <BotaoReiniciar estado={reiniciando} onClick={reiniciar} />
          </div>
        </header>

        {/* Prévia da fileira de atalhos da tela Início */}
        <Secao titulo="Prévia da tela Início" icone={<Home className="size-4" />} extra={<span className={cn(noInicio.length > 6 && 'text-rose-400')}>{noInicio.length}/6 atalhos</span>}>
          <div className="grid grid-cols-6 gap-2 rounded-xl bg-background p-3">
            {Array.from({ length: 6 }, (_, i) => noInicio[i]).map((a, i) =>
              a ? <PreviaBotao key={a._k} atalho={a} onClick={() => setSelecionado(a._k)} />
                : <div key={i} className="h-[72px] rounded-xl border border-dashed" />,
            )}
          </div>
        </Secao>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <Secao titulo="Atalhos" extra={<Button size="sm" variant="secondary" onClick={adicionar}><Plus className="size-4" /> Novo</Button>}>
            <p className="mb-3 text-sm text-muted-foreground">Arraste pela alça para mudar a ordem.</p>
            <Reorder.Group axis="y" values={cfg.atalhos} onReorder={(atalhos) => atualizar({ atalhos })} className="flex flex-col gap-1.5">
              {cfg.atalhos.map((a) => (
                <ItemAtalho key={a._k} atalho={a} ativo={a._k === selecionado} onSelecionar={() => setSelecionado(a._k)} />
              ))}
            </Reorder.Group>
            {cfg.atalhos.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Nenhum atalho ainda.</p>}
          </Secao>

          <AnimatePresence mode="wait">
            {atual ? (
              <motion.div key={atual._k} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
                <EditorAtalho atalho={atual} onMudar={(p) => atualizarAtalho(atual._k, p)} onRemover={() => remover(atual._k)} />
              </motion.div>
            ) : (
              <div className="grid place-items-center rounded-xl border border-dashed p-10 text-sm text-muted-foreground">Escolha um atalho para editar.</div>
            )}
          </AnimatePresence>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Secao titulo="Tela do celular" icone={<Moon className="size-4" />}>
            <Campo rotulo="Nome do PC" ajuda="Vazio usa o nome do Windows.">
              <Entrada value={cfg.nomeDoPC} onChange={(v) => atualizar({ nomeDoPC: v })} placeholder="Meu PC" />
            </Campo>
            <Interruptor rotulo="Sempre na horizontal" ajuda="Com a rotação do celular travada em retrato, o painel aparece deitado e não gira mais." valor={cfg.orientacao.travarHorizontal} onMudar={(travarHorizontal) => atualizar({ orientacao: { ...cfg.orientacao, travarHorizontal } })} />
            {cfg.orientacao.travarHorizontal && (
              <div className="grid grid-cols-2 gap-2">
                <Opcao ativo={cfg.orientacao.lado === 'esquerda'} onClick={() => atualizar({ orientacao: { ...cfg.orientacao, lado: 'esquerda' } })} titulo="Deitado para a esquerda" texto="A câmera fica do lado esquerdo" />
                <Opcao ativo={cfg.orientacao.lado === 'direita'} onClick={() => atualizar({ orientacao: { ...cfg.orientacao, lado: 'direita' } })} titulo="Deitado para a direita" texto="A câmera fica do lado direito" />
              </div>
            )}
            <Interruptor rotulo="Modo noturno" ajuda="Escurece o painel e mostra só o relógio." valor={cfg.modoNoturno.ativo} onMudar={(ativo) => atualizar({ modoNoturno: { ...cfg.modoNoturno, ativo } })} />
            {cfg.modoNoturno.ativo && (
              <div className="grid grid-cols-2 gap-3">
                <Campo rotulo="Começa às"><Entrada type="time" value={cfg.modoNoturno.inicio} onChange={(inicio) => atualizar({ modoNoturno: { ...cfg.modoNoturno, inicio } })} /></Campo>
                <Campo rotulo="Termina às"><Entrada type="time" value={cfg.modoNoturno.fim} onChange={(fim) => atualizar({ modoNoturno: { ...cfg.modoNoturno, fim } })} /></Campo>
              </div>
            )}
            <Interruptor rotulo="Mover a tela de leve" ajuda="Evita marcas na tela quando o painel fica ligado o dia todo." valor={cfg.protecaoDeTela.moverPixels} onMudar={(moverPixels) => atualizar({ protecaoDeTela: { ...cfg.protecaoDeTela, moverPixels } })} />
            <Campo rotulo="Escurecer depois de (minutos sem tocar)" ajuda="0 desliga.">
              <Entrada type="number" min={0} max={240} value={String(cfg.protecaoDeTela.escurecerAposMinutos)} onChange={(v) => atualizar({ protecaoDeTela: { ...cfg.protecaoDeTela, escurecerAposMinutos: Number(v) } })} />
            </Campo>
          </Secao>

          <div className="flex flex-col gap-6">
            <Secao titulo="Privacidade" icone={<Shield className="size-4" />}>
              <Interruptor rotulo="Capa em alta resolução" ajuda="Manda o nome da música e do artista para a busca do iTunes (Apple)." valor={cfg.capaEmAltaResolucao} onMudar={(capaEmAltaResolucao) => atualizar({ capaEmAltaResolucao })} />
              <Interruptor rotulo="Log detalhado" ajuda="Mostra músicas e nomes de aparelhos no terminal. Ligue só para achar problemas." valor={cfg.logDetalhado} onMudar={(logDetalhado) => atualizar({ logDetalhado })} />
            </Secao>

            <Secao titulo="Conexão" icone={<Wifi className="size-4" />} extra={<span>precisa reiniciar</span>}>
              {tailscale?.ok === false && (
                <div className="rounded-lg border border-amber-700 bg-amber-950/60 p-3 text-sm text-amber-100">
                  <p className="font-semibold">O celular ainda não consegue entrar pelo Tailscale</p>
                  <p className="mt-1">{tailscale.mensagem}</p>
                  {tailscale.link && <a href={tailscale.link} target="_blank" rel="noopener" className="mt-1 block break-all text-amber-300 underline">{tailscale.link}</a>}
                </div>
              )}
              {tailscale?.ok && tailscale.endereco && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Check className="size-4 text-success" />Celular entra por <span className="font-mono text-foreground">{tailscale.endereco}</span></p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Opcao ativo={cfg.acesso === 'tailscale'} onClick={() => atualizar({ acesso: 'tailscale' })} titulo="Tailscale" texto="Só pelo tailscale serve (HTTPS). Recomendado." />
                <Opcao ativo={cfg.acesso === 'rede-local'} onClick={() => atualizar({ acesso: 'rede-local' })} titulo="Rede local" texto="Pelo IP do PC no Wi-Fi. Use só em redes de confiança." />
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-3">
                <Campo rotulo="Porta"><Entrada type="number" value={String(cfg.porta)} onChange={(v) => atualizar({ porta: Number(v) })} /></Campo>
                <Campo rotulo="LibreHardwareMonitor"><Entrada value={cfg.temperatura.libreHardwareMonitorUrl} onChange={(v) => atualizar({ temperatura: { libreHardwareMonitorUrl: v } })} /></Campo>
              </div>
              <Campo rotulo="Endereço do painel no celular" ajuda="Usado no QR code de pareamento. Vazio = descobre sozinho (Tailscale ou IP do Wi-Fi).">
                <Entrada value={cfg.enderecoDoCelular ?? ''} onChange={(enderecoDoCelular) => atualizar({ enderecoDoCelular })} placeholder="https://meu-pc.tailnet.ts.net" className="font-mono text-[13px]" spellCheck={false} />
              </Campo>
            </Secao>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {reiniciando === 'sim' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-20 grid place-items-center bg-background/90 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3 text-center">
              <Loader2 className="size-8 animate-spin text-indigo-300" />
              <p className="text-lg font-semibold">Reiniciando o servidor…</p>
              <p className="text-sm text-muted-foreground">O celular reconecta sozinho em alguns segundos.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Barra de salvar */}
      <AnimatePresence>
        {(mudou || aviso || pedirReinicio || erros.length > 0) && (
          <motion.div
            initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} transition={mola}
            className="fixed inset-x-0 bottom-5 z-10 mx-auto w-[min(640px,calc(100%-2rem))] rounded-2xl border bg-card/95 p-3 shadow-2xl shadow-black/50 backdrop-blur"
          >
            {erros.length > 0 && (
              <ul className="mb-3 flex flex-col gap-1 rounded-lg bg-rose-950/60 p-3 text-sm text-rose-200">
                {erros.map((e) => <li key={e} className="flex gap-2"><AlertTriangle className="mt-0.5 size-4 shrink-0" />{e}</li>)}
              </ul>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 pl-2 text-sm">
                {aviso && !mudou ? <><Check className="size-4 text-success" />{aviso}</> : 'Você tem mudanças não salvas.'}
              </span>
              {mudou && (
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => { setCfg(original); setErros([]) }}><RotateCcw className="size-4" /> Descartar</Button>
                  <Button size="sm" onClick={salvar} disabled={salvando}>{salvando ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Salvar</Button>
                </div>
              )}
              {!mudou && pedirReinicio && <BotaoReiniciar estado={reiniciando} onClick={reiniciar} destaque />}
              {!mudou && erros.length > 0 && <Button size="sm" variant="ghost" onClick={() => setErros([])}><X className="size-4" /></Button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
