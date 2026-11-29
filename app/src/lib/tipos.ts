export type Atalho = {
  id: string
  nome: string
  tipo: 'app' | 'site'
  icone?: string
  cor?: string
  noInicio: boolean
  abrirNo: 'pc' | 'celular'
  endereco?: string
}

export type ConfigPublica = {
  nomeDoPC: string
  atalhos: Atalho[]
  modoNoturno: { ativo: boolean; inicio: string; fim: string }
  protecaoDeTela: { moverPixels: boolean; escurecerAposMinutos: number }
  orientacao?: { travarHorizontal: boolean; lado: 'esquerda' | 'direita' }
}

export type Metrica = {
  uso: number | null
  temp?: number | null
  nome?: string
  historico: number[]
}

export type EstadoPC = {
  cpu: Metrica
  gpu: Metrica
  ram: Metrica & { usado: number; total: number }
  disco: (Metrica & { usado: number; total: number }) | null
  rede: { baixando: number; enviando: number }
  conexao: {
    tipo: 'wifi' | 'cabo' | 'desconectado'
    nome: string | null
    sinal: number | null
    padrao: string | null
    velocidadeMbps: number | null
    ip: string | null
  } | null
  bluetooth: { nome: string; conectado: boolean; bateria: number | null }[]
  bateria: { nivel: number; carregando: boolean; naTomada: boolean } | null
  ligadoHaSegundos: number
  temperaturaDisponivel: boolean
}

export type EstadoMidia = {
  ativo: boolean
  titulo?: string
  artista?: string
  album?: string
  app?: string
  tocando?: boolean
  aleatorio?: boolean
  repetir?: number
  posicao?: number
  duracao?: number
  capa?: string | null
  capaHD?: string | null
}

export type EstadoAudio = { volume: number | null; mudo: boolean }

export type EstadoConexao = 'conectando' | 'conectado' | 'reconectando' | 'sem-token'
