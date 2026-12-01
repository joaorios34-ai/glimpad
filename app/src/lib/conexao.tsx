import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { ConfigPublica, EstadoAudio, EstadoConexao, EstadoMidia, EstadoPC } from './tipos'
import { ehAppAndroid, lerServidor, postNativo, SocketNativo } from './nativo'

// O WebSocket do navegador ou, no app Android, a conexão nativa com a mesma cara.
type Socket = Pick<WebSocket, 'readyState' | 'send' | 'close'> | SocketNativo

// Nome antigo de propósito: mudar a chave tiraria o acesso de todo celular já pareado.
const CHAVE_TOKEN = 'painel-pc-token'

type Dados = {
  estado: EstadoConexao
  config: ConfigPublica | null
  pc: EstadoPC | null
  midia: EstadoMidia
  midiaRecebidaEm: number
  audio: EstadoAudio
  enviar: (msg: Record<string, unknown>) => void
  salvarToken: (token: string) => void
  esquecerToken: () => void
}

const Contexto = createContext<Dados | null>(null)

export function useConexao() {
  const c = useContext(Contexto)
  if (!c) throw new Error('useConexao fora do ProvedorConexao')
  return c
}

// O token fica no armazenamento do app e também num cookie do próprio painel.
// No iPhone, ao "Adicionar à Tela de Início", só os cookies passam do Safari
// para o app; assim quem pareou pelo QR code no Safari não precisa parear de novo.
function lerCookie() {
  const m = document.cookie.match(new RegExp('(?:^|; )' + CHAVE_TOKEN + '=([^;]*)'))
  return m ? decodeURIComponent(m[1]) : null
}

function gravarCookie(valor: string | null) {
  const seguro = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = valor
    ? `${CHAVE_TOKEN}=${encodeURIComponent(valor)}; Max-Age=${60 * 60 * 24 * 400}; Path=/; SameSite=Strict${seguro}`
    : `${CHAVE_TOKEN}=; Max-Age=0; Path=/; SameSite=Strict${seguro}`
}

function lerToken() {
  try {
    const salvo = localStorage.getItem(CHAVE_TOKEN)
    if (salvo) return salvo
  } catch { /* modo privado */ }
  const doCookie = lerCookie()
  if (doCookie) {
    try { localStorage.setItem(CHAVE_TOKEN, doCookie) } catch { /* ignore */ }
  }
  return doCookie
}

export function ProvedorConexao({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(lerToken)
  const [estado, setEstado] = useState<EstadoConexao>(token ? 'conectando' : 'sem-token')
  const [config, setConfig] = useState<ConfigPublica | null>(null)
  const [pc, setPc] = useState<EstadoPC | null>(null)
  const [midia, setMidia] = useState<EstadoMidia>({ ativo: false })
  const [midiaRecebidaEm, setMidiaRecebidaEm] = useState(0)
  const [audio, setAudio] = useState<EstadoAudio>({ volume: null, mudo: false })
  const wsRef = useRef<Socket | null>(null)

  const salvarToken = useCallback((t: string) => {
    try { localStorage.setItem(CHAVE_TOKEN, t) } catch { /* modo privado */ }
    gravarCookie(t)
    setToken(t)
    setEstado('conectando')
  }, [])

  const esquecerToken = useCallback(() => {
    try { localStorage.removeItem(CHAVE_TOKEN) } catch { /* ignore */ }
    gravarCookie(null)
    setToken(null)
    setEstado('sem-token')
  }, [])

  useEffect(() => {
    if (!token) return
    let parado = false
    let tentativas = 0
    let timer: ReturnType<typeof setTimeout> | undefined

    const conectar = () => {
      if (parado) return
      // O token vai na primeira mensagem, nunca na URL.
      const servidor = lerServidor()
      if (ehAppAndroid && !servidor) return esquecerToken()
      // Com reserva (Tailscale), alterna entre o Wi-Fi de casa e o .ts.net a cada falha.
      const alvo = servidor?.reserva && tentativas % 2 === 1 ? { base: servidor.reserva } : servidor
      const ws = ehAppAndroid && alvo
        ? new SocketNativo(alvo)
        : new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`)
      wsRef.current = ws

      ws.onopen = () => ws.send(JSON.stringify({ tipo: 'auth', token }))
      ws.onmessage = (ev: { data: string }) => {
        let msg: any
        try { msg = JSON.parse(ev.data) } catch { return }
        if (msg.tipo === 'autenticado') {
          tentativas = 0
          setEstado('conectado')
        } else if (msg.tipo === 'config') setConfig(msg.config)
        else if (msg.tipo === 'pc') setPc(msg.pc)
        else if (msg.tipo === 'audio') setAudio(msg.audio)
        else if (msg.tipo === 'midia') {
          setMidiaRecebidaEm(performance.now())
          setMidia((anterior) => (msg.capaMudou ? msg.midia : { ...msg.midia, capa: anterior.capa }))
        }
      }
      ws.onclose = async (ev: { code: number }) => {
        if (parado) return
        wsRef.current = null
        // 4001: o PC recusou o token (aparelho removido na página /parear).
        if (ev.code === 4001) return esquecerToken()
        setEstado('reconectando')
        tentativas++
        // Depois de algumas falhas, confere se o problema é o token (PC pareado de novo, por ex.).
        if (tentativas === 3) {
          try {
            if (ehAppAndroid) {
              const s = lerServidor()
              const r = s ? await postNativo(s, '/api/verificar', { token }) : null
              if (r?.ok && !r.json.valido) return esquecerToken()
            } else {
              const r = await fetch('/api/verificar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token }),
              })
              if (r.ok && !(await r.json()).valido) return esquecerToken()
            }
          } catch { /* PC fora do ar: segue tentando */ }
        }
        const espera = Math.min(1000 * 2 ** Math.min(tentativas, 4), 15000)
        timer = setTimeout(conectar, espera)
      }
    }

    conectar()

    // Quando o app volta para a frente, reconecta na hora.
    const aoVoltar = () => {
      if (document.visibilityState === 'visible' && !wsRef.current) {
        clearTimeout(timer)
        tentativas = 0
        conectar()
      }
    }
    document.addEventListener('visibilitychange', aoVoltar)

    return () => {
      parado = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', aoVoltar)
      wsRef.current?.close()
    }
  }, [token, esquecerToken])

  const enviar = useCallback((msg: Record<string, unknown>) => {
    const ws = wsRef.current
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg))
  }, [])

  return (
    <Contexto.Provider value={{ estado, config, pc, midia, midiaRecebidaEm, audio, enviar, salvarToken, esquecerToken }}>
      {children}
    </Contexto.Provider>
  )
}
