// Mantém o painel sempre na horizontal.
//
// O iPhone não deixa um site travar a rotação. Então, quando a tela está em
// retrato (por exemplo, com o bloqueio de rotação do iPhone ligado), o painel
// inteiro é desenhado girado 90°. Com o celular deitado, ele fica certinho e
// nunca mais "pula" de orientação.
import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react'

export type Giro = 0 | 90 | -90

const ContextoGiro = createContext<Giro>(0)
export const useGiro = () => useContext(ContextoGiro)

function useTamanhoTela() {
  const ler = () => ({ l: window.innerWidth, a: window.innerHeight })
  const [t, setT] = useState(ler)
  useEffect(() => {
    const f = () => setT(ler())
    window.addEventListener('resize', f)
    window.addEventListener('orientationchange', f)
    return () => {
      window.removeEventListener('resize', f)
      window.removeEventListener('orientationchange', f)
    }
  }, [])
  return t
}

/**
 * Converte um toque (coordenadas da tela) para a posição dentro do elemento,
 * levando em conta o giro. Use no lugar de "clientX - rect.left".
 */
export function pontoNoElemento(giro: Giro, el: Element, clientX: number, clientY: number) {
  const r = el.getBoundingClientRect()
  if (giro === 90) return { x: clientY - r.top, y: r.right - clientX, largura: r.height, altura: r.width }
  if (giro === -90) return { x: r.bottom - clientY, y: clientX - r.left, largura: r.height, altura: r.width }
  return { x: clientX - r.left, y: clientY - r.top, largura: r.width, altura: r.height }
}

export function Horizontal({ ativo, lado, children }: { ativo: boolean; lado: 'esquerda' | 'direita'; children: ReactNode }) {
  const { l, a } = useTamanhoTela()
  const retrato = a > l
  // Celular deitado para a esquerda: o topo do painel fica no lado direito da tela em retrato.
  const giro: Giro = ativo && retrato ? (lado === 'esquerda' ? 90 : -90) : 0

  // No Android instalado como app, dá para travar de verdade.
  useEffect(() => {
    if (!ativo) return
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }
    o?.lock?.('landscape').catch(() => {})
  }, [ativo])

  // As margens de segurança (entalhe, barra de início) também giram.
  const seguro = {
    topo: 'env(safe-area-inset-top)',
    direita: 'env(safe-area-inset-right)',
    baixo: 'env(safe-area-inset-bottom)',
    esquerda: 'env(safe-area-inset-left)',
  }
  const margens =
    giro === 90 ? { t: seguro.direita, r: seguro.baixo, b: seguro.esquerda, l: seguro.topo }
    : giro === -90 ? { t: seguro.esquerda, r: seguro.topo, b: seguro.direita, l: seguro.baixo }
    : { t: seguro.topo, r: seguro.direita, b: seguro.baixo, l: seguro.esquerda }

  const estilo = {
    '--seguro-topo': margens.t,
    '--seguro-direita': margens.r,
    '--seguro-baixo': margens.b,
    '--seguro-esquerda': margens.l,
    ...(giro === 0
      ? { width: '100%', height: '100%' }
      : {
          position: 'fixed',
          top: 0,
          left: 0,
          width: a,
          height: l,
          transformOrigin: 'top left',
          transform: giro === 90 ? `translateX(${l}px) rotate(90deg)` : `translateY(${a}px) rotate(-90deg)`,
        }),
  } as unknown as CSSProperties

  return (
    <ContextoGiro.Provider value={giro}>
      <div style={estilo} data-giro={giro}>{children}</div>
    </ContextoGiro.Provider>
  )
}
