// App Android (Capacitor): a conexão com o PC vai pelo plugin nativo ConexaoSegura,
// sempre criptografada. No iPhone e no navegador nada disto é usado.
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core'

type ConexaoSegura = {
  post(o: { url: string; corpo: string; impressao?: string }): Promise<{ status: number; corpo: string }>
  conectar(o: { url: string; impressao?: string }): Promise<void>
  enviar(o: { texto: string }): Promise<void>
  fechar(): Promise<void>
  addListener(evento: 'aberta', f: () => void): Promise<PluginListenerHandle>
  addListener(evento: 'mensagem', f: (m: { texto: string }) => void): Promise<PluginListenerHandle>
  addListener(evento: 'fechada', f: (m: { codigo: number; motivo: string }) => void): Promise<PluginListenerHandle>
}

const ConexaoSegura = registerPlugin<ConexaoSegura>('ConexaoSegura')

export const ehAppAndroid = Capacitor.getPlatform() === 'android'

/**
 * O PC escolhido no app: endereço HTTPS e, na rede local, a impressão do certificado (do QR code).
 * "reserva": com o PC no modo Tailscale, o endereço .ts.net, para quando o Wi-Fi de casa não alcança.
 */
export type Servidor = { base: string; impressao?: string; reserva?: string }
const CHAVE_SERVIDOR = 'glimpad-servidor'

export function lerServidor(): Servidor | null {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SERVIDOR) ?? 'null') as Servidor | null
    return s?.base?.startsWith('https://') ? s : null
  } catch {
    return null
  }
}

export function salvarServidor(s: Servidor | null) {
  try {
    if (s) localStorage.setItem(CHAVE_SERVIDOR, JSON.stringify(s))
    else localStorage.removeItem(CHAVE_SERVIDOR)
  } catch { /* ignore */ }
}

/** POST com JSON até o PC. Devolve o status e o corpo já lido. */
export async function postNativo(s: Servidor, caminho: string, corpo: unknown) {
  const r = await ConexaoSegura.post({ url: s.base + caminho, corpo: JSON.stringify(corpo), impressao: s.impressao })
  let json: Record<string, unknown> = {}
  try { json = JSON.parse(r.corpo) } catch { /* ignore */ }
  return { ok: r.status >= 200 && r.status < 300, status: r.status, json }
}

/**
 * Parecido com o WebSocket do navegador (onopen, onmessage, onclose, send, close), para o
 * resto do app não precisar saber se está no Android.
 */
export class SocketNativo {
  readyState = 0 // 0 conectando, 1 aberto, 3 fechado
  onopen: (() => void) | null = null
  onmessage: ((ev: { data: string }) => void) | null = null
  onclose: ((ev: { code: number }) => void) | null = null
  private escutas: Promise<PluginListenerHandle>[] = []

  constructor(s: Servidor) {
    this.escutas = [
      ConexaoSegura.addListener('aberta', () => { this.readyState = 1; this.onopen?.() }),
      ConexaoSegura.addListener('mensagem', (m) => this.onmessage?.({ data: m.texto })),
      ConexaoSegura.addListener('fechada', (m) => { this.encerrar(); this.onclose?.({ code: m.codigo }) }),
    ]
    const url = s.base.replace(/^https:/, 'wss:') + '/ws'
    ConexaoSegura.conectar({ url, impressao: s.impressao }).catch(() => { this.encerrar(); this.onclose?.({ code: 1006 }) })
  }

  send(texto: string) {
    if (this.readyState === 1) ConexaoSegura.enviar({ texto }).catch(() => {})
  }

  close() {
    this.encerrar()
    ConexaoSegura.fechar().catch(() => {})
  }

  private encerrar() {
    this.readyState = 3
    for (const e of this.escutas) e.then((h) => h.remove()).catch(() => {})
    this.escutas = []
  }
}

/** Lê o link do QR code (https://pc/?parear=123456 ou http://ip:3000/?parear=...&tls=3001&fp=...). */
export function lerLinkDoQR(texto: string): { servidor: Servidor; codigo: string } | null {
  try {
    const u = new URL(texto.trim())
    const codigo = u.searchParams.get('parear')?.replace(/\D/g, '') ?? ''
    const tls = u.searchParams.get('tls')
    const fp = u.searchParams.get('fp')
    // Preferência: a porta criptografada do Wi-Fi (funciona sem Tailscale). No modo Tailscale o link
    // principal é o .ts.net e o IP do Wi-Fi vem em "lan".
    const lan = u.searchParams.get('lan')
    const hostLan = lan && /^[\d.]+$/.test(lan) ? lan : u.protocol === 'http:' ? u.hostname : null
    if (hostLan && tls && fp && /^[A-Za-z0-9_-]{43}$/.test(fp) && /^\d+$/.test(tls)) {
      const reserva = u.protocol === 'https:' ? u.origin : undefined
      return { servidor: { base: `https://${hostLan}:${tls}`, impressao: fp, reserva }, codigo }
    }
    if (u.protocol === 'https:') return { servidor: { base: u.origin }, codigo }
    return null // http sem a porta criptografada: o Android não aceita
  } catch {
    return null
  }
}
