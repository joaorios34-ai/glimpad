import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { LockOpen, MonitorSmartphone, QrCode } from 'lucide-react'
import { LeitorQR } from '@/components/LeitorQR'
import { Button } from '@/components/ui/button'
import { useConexao } from '@/lib/conexao'
import { semCriptografia } from '@/lib/seguranca'
import { ehAppAndroid, lerLinkDoQR, lerServidor, postNativo, salvarServidor, type Servidor } from '@/lib/nativo'

export function Pareamento() {
  const { salvarToken } = useConexao()
  const [codigo, setCodigo] = useState('')
  // App Android: endereço do PC pelo Tailscale (https://...ts.net). A rede local entra pelo QR code.
  const [endereco, setEndereco] = useState(() => lerServidor()?.base ?? '')
  // Último PC conhecido (do QR ou já salvo), com a impressão: vale enquanto o endereço não mudar.
  const conhecido = useRef<Servidor | null>(lerServidor())
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [lendo, setLendo] = useState(false)

  // Veio pelo QR code (?parear=123456): preenche e pareia sozinho.
  const doQR = useRef(new URLSearchParams(location.search).get('parear')?.replace(/\D/g, '').slice(0, 6) ?? '')
  useEffect(() => {
    const c = doQR.current
    doQR.current = ''
    history.replaceState(null, '', location.pathname) // tira o código da barra de endereço
    if (c.length === 6) { setCodigo(c); parear(c) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    parear(codigo)
  }

  const parear = async (codigo: string, doLeitor?: Servidor) => {
    setErro('')
    setEnviando(true)
    try {
      if (ehAppAndroid) {
        const s = doLeitor ?? (conhecido.current?.base === endereco ? conhecido.current : servidorDigitado(endereco))
        if (!s) throw new Error('Leia o QR code, ou use o endereço do Tailscale (começa com https:// e termina em .ts.net).')
        const r = await postNativo(s, '/api/parear', { codigo, nome: 'Android' })
        if (!r.ok) throw new Error(String(r.json.erro || 'Não deu certo. Tente de novo.'))
        salvarServidor(s)
        salvarToken(String(r.json.token))
        return
      }
      const r = await fetch('/api/parear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo, nome: /iPhone/.test(navigator.userAgent) ? 'iPhone' : 'Celular' }),
      })
      const dados = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(dados.erro || 'Não deu certo. Tente de novo.')
      salvarToken(dados.token)
    } catch (err) {
      setErro(err instanceof Error && err.message !== 'Failed to fetch' ? err.message : 'Não achei o PC. Ele está ligado e na mesma rede?')
    } finally {
      setEnviando(false)
    }
  }

  // Leu o QR da página Parear celular: endereço, código e, na rede local, a impressão do certificado.
  const aoLer = useCallback((texto: string) => {
    setLendo(false)
    const r = lerLinkDoQR(texto)
    if (!r || r.codigo.length !== 6) {
      setErro('Esse QR code não é do Glimpad, ou o PC está numa versão antiga sem conexão criptografada.')
      return
    }
    conhecido.current = r.servidor
    setEndereco(r.servidor.base)
    setCodigo(r.codigo)
    parear(r.codigo, r.servidor)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (lendo) return <LeitorQR aoLer={aoLer} aoFechar={() => setLendo(false)} />

  return (
    <main className="flex h-full items-center justify-center p-6">
      <form onSubmit={enviar} className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
        <MonitorSmartphone className="size-10 text-indigo-300" strokeWidth={1.6} aria-hidden />
        <div>
          <h1 className="text-xl font-bold">Parear com o PC</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {ehAppAndroid
              ? <>No PC, abra <span className="font-semibold text-foreground">Parear celular</span> e leia o QR code. Pelo Tailscale, também dá para digitar o endereço e o código.</>
              : <>No PC, abra <span className="font-semibold text-foreground">localhost:3000/parear</span> e escaneie o QR code com a câmera, ou digite o código aqui.</>}
          </p>
        </div>
        {ehAppAndroid && (
          <>
            <Button type="button" onClick={() => setLendo(true)} className="w-56"><QrCode className="size-4" aria-hidden /> Ler o QR code</Button>
            <label htmlFor="endereco" className="sr-only">Endereço do PC</label>
            <input
              id="endereco"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value.trim())}
              className="h-12 w-full rounded-xl border bg-card px-3 text-center text-sm outline-none focus:ring-[3px] focus:ring-ring/50 placeholder:text-slate-600"
              placeholder="https://nome-do-pc.exemplo.ts.net"
            />
          </>
        )}
        <label htmlFor="codigo" className="sr-only">Código de 6 dígitos</label>
        <input
          id="codigo"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
          className="h-14 w-56 rounded-xl border bg-card text-center text-3xl font-bold tracking-[0.4em] outline-none focus:ring-[3px] focus:ring-ring/50 placeholder:text-slate-700"
          placeholder="000000"
        />
        {erro && <p role="alert" className="text-sm text-rose-400">{erro}</p>}
        {semCriptografia() && (
          <p className="flex gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-left text-xs text-amber-200">
            <LockOpen className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Esta conexão pelo Wi-Fi não é criptografada: alguém na mesma rede poderia ver o que passa. Para proteger, use o Tailscale.
          </p>
        )}
        <Button type="submit" disabled={codigo.length !== 6 || enviando} className="w-56">
          {enviando ? 'Pareando…' : 'Parear'}
        </Button>
      </form>
    </main>
  )
}

/** Endereço digitado no app Android: só HTTPS (Tailscale); um link de QR com a porta criptografada também vale. */
function servidorDigitado(texto: string): Servidor | null {
  if (!texto) return null
  const comEsquema = /^[a-z]+:\/\//i.test(texto) ? texto : `https://${texto}`
  return lerLinkDoQR(comEsquema)?.servidor ?? null
}
