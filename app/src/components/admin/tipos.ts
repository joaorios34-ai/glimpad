// Tipos e utilidades da tela de administração.

export type AtalhoEd = {
  _k: string
  id: string
  nome: string
  tipo: 'app' | 'site'
  alvo: string
  abrirNo?: 'pc' | 'celular'
  icone: string
  cor: string
  noInicio: boolean
}

export type ConfigEd = {
  porta: number
  acesso: 'rede-local' | 'tailscale'
  capaEmAltaResolucao: boolean
  logDetalhado: boolean
  nomeDoPC: string
  enderecoDoCelular: string
  atalhos: AtalhoEd[]
  modoNoturno: { ativo: boolean; inicio: string; fim: string }
  protecaoDeTela: { moverPixels: boolean; escurecerAposMinutos: number }
  orientacao: { travarHorizontal: boolean; lado: 'esquerda' | 'direita' }
  temperatura: { libreHardwareMonitorUrl: string }
  [outra: string]: unknown
}

export type EstadoReinicio = 'nao' | 'confirmar' | 'sim'

export const CORES = ['#be123c', '#c2410c', '#b45309', '#15803d', '#0f766e', '#0369a1', '#4f46e5', '#7e22ce', '#be185d', '#b4532f', '#475569']
export const novaChave = () => Math.random().toString(36).slice(2, 10)
export const semChaves = (c: ConfigEd) => ({ ...c, atalhos: c.atalhos.map(({ _k, ...a }) => a) })
