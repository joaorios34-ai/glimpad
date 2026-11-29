import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion, useSpring, useTransform } from 'motion/react'
import { cn } from '@/lib/utils'

/** Número que "rola" até o novo valor em vez de trocar seco. */
export function NumeroAnimado({ valor, className, casas = 0 }: { valor: number | null | undefined; className?: string; casas?: number }) {
  const mola = useSpring(valor ?? 0, { stiffness: 120, damping: 22 })
  const texto = useTransform(mola, (v) => v.toFixed(casas))
  useEffect(() => {
    if (valor != null && Number.isFinite(valor)) mola.set(valor)
  }, [valor, mola])
  if (valor == null) return <span className={className}>–</span>
  return <motion.span className={cn('tabular-nums', className)}>{texto}</motion.span>
}

/** Barrinhas de equalizador que dançam enquanto a música toca. */
export function Equalizador({ ativo, cor = 'currentColor', className }: { ativo: boolean; cor?: string; className?: string }) {
  const alturas = [[0.35, 1, 0.5, 0.85], [0.8, 0.3, 1, 0.45], [0.55, 0.9, 0.3, 1], [1, 0.5, 0.75, 0.4]]
  return (
    <span className={cn('inline-flex h-3 items-end gap-[2px]', className)} aria-hidden>
      {alturas.map((seq, i) => (
        <motion.span
          key={i}
          className="w-[3px] origin-bottom rounded-full"
          style={{ background: cor, height: '100%' }}
          animate={ativo ? { scaleY: seq } : { scaleY: 0.25 }}
          transition={ativo ? { duration: 0.9 + i * 0.12, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' } : { duration: 0.3 }}
        />
      ))}
    </span>
  )
}

/** Texto que desliza quando muda (título da música, hora...). */
export function TextoTrocado({ chave, children, className }: { chave: string; children: ReactNode; className?: string }) {
  return (
    <span className={cn('relative block overflow-hidden', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={chave}
          className="block truncate"
          initial={{ y: '60%', opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-60%', opacity: 0, filter: 'blur(4px)' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
