import { motion } from 'motion/react'

// Mini gráfico de linha (sparkline) para o histórico de uso. A linha se
// "desenha" ao abrir a tela e depois acompanha os valores suavemente.
export function Grafico({ valores, cor, altura = 36 }: { valores: number[]; cor: string; altura?: number }) {
  if (valores.length < 2) return <div style={{ height: altura }} />
  const pontos = valores
    .map((v, i) => `${((i / (valores.length - 1)) * 100).toFixed(2)},${(altura - (Math.min(100, Math.max(0, v)) / 100) * (altura - 2) - 1).toFixed(2)}`)
    .join(' ')
  const ultimoY = altura - (Math.min(100, Math.max(0, valores[valores.length - 1])) / 100) * (altura - 2) - 1
  return (
    <div className="relative" style={{ height: altura }}>
      <motion.svg
        width="100%"
        height={altura}
        viewBox={`0 0 100 ${altura}`}
        preserveAspectRatio="none"
        aria-hidden
        className="overflow-visible"
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        animate={{ clipPath: 'inset(0 0% 0 0)' }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
      >
        <motion.polygon
          points={`0,${altura} ${pontos} 100,${altura}`}
          fill={cor}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.14 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
        <polyline points={pontos} fill="none" stroke={cor} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </motion.svg>
      {/* Pontinho pulsando no valor mais recente. */}
      <motion.span
        className="absolute right-0 size-2 translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ top: ultimoY, background: cor, boxShadow: `0 0 0 0 ${cor}` }}
        animate={{ boxShadow: [`0 0 0 0 ${cor}66`, `0 0 0 6px ${cor}00`] }}
        transition={{ duration: 1.6, repeat: Infinity }}
        aria-hidden
      />
    </div>
  )
}
