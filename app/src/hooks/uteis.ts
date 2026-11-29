import { useEffect, useRef, useState } from 'react'
import type { ConfigPublica, EstadoMidia } from '@/lib/tipos'

/** Hora atual, atualizada a cada `intervalo` ms. */
export function useRelogio(intervalo = 1000) {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), intervalo)
    return () => clearInterval(t)
  }, [intervalo])
  return agora
}

/** Mantém a tela do iPhone acesa enquanto o app está aberto (quando o Safari permite). */
/**
 * Não deixa a tela do celular apagar enquanto o painel está aberto.
 * 1) Wake Lock (iPhone com iOS 18.4+ como app na tela de início, Android, PC).
 * 2) Se não der, toca em loop um vídeo minúsculo, mudo e invisível,
 *    o truque que funciona nos iPhones mais antigos. Começa no primeiro toque.
 */
export function useTelaAcesa() {
  useEffect(() => {
    let trava: WakeLockSentinel | null = null
    let video: HTMLVideoElement | null = null
    let parado = false

    const usarVideo = () => {
      if (video) { video.play().catch(() => {}); return }
      video = document.createElement('video')
      video.src = '/acordado.mp4'
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.setAttribute('playsinline', '')
      video.setAttribute('aria-hidden', 'true')
      Object.assign(video.style, { position: 'fixed', width: '1px', height: '1px', opacity: '0.01', pointerEvents: 'none', bottom: '0', left: '0' })
      document.body.appendChild(video)
      video.play().catch(() => {})
    }

    const pedir = async () => {
      if (parado || document.visibilityState !== 'visible') return
      if (trava && !trava.released) return
      try {
        if (!('wakeLock' in navigator)) throw new Error('sem suporte')
        trava = await navigator.wakeLock.request('screen')
        trava.addEventListener('release', () => { if (!parado) setTimeout(pedir, 1000) })
        video?.pause()
      } catch {
        usarVideo()
      }
    }

    pedir()
    const aoVoltar = () => { if (document.visibilityState === 'visible') pedir() }
    // Alguns navegadores só liberam depois de um toque; e o iOS solta a trava às vezes.
    const aoTocar = () => pedir()
    document.addEventListener('visibilitychange', aoVoltar)
    document.addEventListener('pointerdown', aoTocar)
    const vigia = setInterval(pedir, 30_000)

    return () => {
      parado = true
      clearInterval(vigia)
      document.removeEventListener('visibilitychange', aoVoltar)
      document.removeEventListener('pointerdown', aoTocar)
      trava?.release().catch(() => {})
      video?.remove()
    }
  }, [])
}

const paraMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

/** true dentro do horário do modo noturno (aceita faixa que passa da meia-noite). */
export function emModoNoturno(config: ConfigPublica | null, agora: Date) {
  if (!config?.modoNoturno?.ativo) return false
  const ini = paraMinutos(config.modoNoturno.inicio)
  const fim = paraMinutos(config.modoNoturno.fim)
  const m = agora.getHours() * 60 + agora.getMinutes()
  return ini <= fim ? m >= ini && m < fim : m >= ini || m < fim
}

/** Proteção contra marcas na tela: desloca o conteúdo e escurece sem uso. */
export function useProtecaoTela(config: ConfigPublica | null) {
  const [deslocamento, setDeslocamento] = useState({ x: 0, y: 0 })
  const [escuro, setEscuro] = useState(false)
  const ultimoToque = useRef(Date.now())

  const mover = config?.protecaoDeTela?.moverPixels ?? true
  const minutos = config?.protecaoDeTela?.escurecerAposMinutos ?? 5

  useEffect(() => {
    if (!mover) return setDeslocamento({ x: 0, y: 0 })
    const t = setInterval(() => {
      setDeslocamento({ x: Math.round(Math.random() * 4 - 2), y: Math.round(Math.random() * 4 - 2) })
    }, 120_000)
    return () => clearInterval(t)
  }, [mover])

  useEffect(() => {
    const aoTocar = () => {
      ultimoToque.current = Date.now()
      setEscuro(false)
    }
    window.addEventListener('pointerdown', aoTocar, { capture: true })
    const t = setInterval(() => {
      if (minutos > 0 && Date.now() - ultimoToque.current > minutos * 60_000) setEscuro(true)
    }, 10_000)
    return () => {
      window.removeEventListener('pointerdown', aoTocar, { capture: true })
      clearInterval(t)
    }
  }, [minutos])

  return { deslocamento, escuro }
}

/** Posição da música andando entre uma atualização e outra do PC. */
export function usePosicaoMidia(midia: EstadoMidia, recebidaEm: number) {
  const [, forcar] = useState(0)
  useEffect(() => {
    if (!midia.tocando) return
    const t = setInterval(() => forcar((n) => n + 1), 500)
    return () => clearInterval(t)
  }, [midia.tocando])
  const base = midia.posicao ?? 0
  const andou = midia.tocando ? (performance.now() - recebidaEm) / 1000 : 0
  return Math.min(base + andou, midia.duracao || Infinity)
}

/** Timer de foco (Pomodoro simples). */
export function useFoco(minutosPadrao = 25) {
  const [restante, setRestante] = useState(minutosPadrao * 60)
  const [rodando, setRodando] = useState(false)
  const fimRef = useRef(0)

  useEffect(() => {
    if (!rodando) return
    fimRef.current = Date.now() + restante * 1000
    const t = setInterval(() => {
      const r = Math.max(0, Math.round((fimRef.current - Date.now()) / 1000))
      setRestante(r)
      if (r === 0) setRodando(false)
    }, 250)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rodando])

  return {
    restante,
    rodando,
    alternar: () => {
      if (restante === 0) setRestante(minutosPadrao * 60)
      setRodando((r) => !r)
    },
    zerar: () => {
      setRodando(false)
      setRestante(minutosPadrao * 60)
    },
  }
}
