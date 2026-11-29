import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/utils'
import { item, mola, toque } from '@/lib/animacoes'

// Ações perigosas pedem um segundo toque em até 3 segundos.
export function BotaoConfirmar({
  rotulo,
  icone,
  cor,
  aoConfirmar,
  pedirConfirmacao = true,
  className,
}: {
  rotulo: string
  icone: ReactNode
  cor: string
  aoConfirmar: () => void
  pedirConfirmacao?: boolean
  className?: string
}) {
  const [armado, setArmado] = useState(false)
  const [feito, setFeito] = useState(false)

  useEffect(() => {
    if (!armado) return
    const t = setTimeout(() => setArmado(false), 3000)
    return () => clearTimeout(t)
  }, [armado])

  const tocar = () => {
    if (!pedirConfirmacao || armado) {
      setArmado(false)
      setFeito(true)
      setTimeout(() => setFeito(false), 600)
      aoConfirmar()
    } else {
      setArmado(true)
    }
  }

  return (
    <motion.div variants={item} className={cn('flex min-w-0', className)}>
    <motion.button
      type="button"
      onClick={tocar}
      whileTap={toque}
      animate={armado ? { backgroundColor: '#d97706', scale: [1, 1.04, 1] } : { backgroundColor: cor, scale: 1 }}
      transition={armado ? { scale: { duration: 0.8, repeat: Infinity }, backgroundColor: { duration: 0.2 } } : mola}
      style={{ backgroundColor: cor }}
      className="relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl px-1 text-[11px] font-semibold text-white"
    >
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" aria-hidden />
      <motion.span className="relative flex" animate={feito ? { scale: [1, 1.35, 1], rotate: [0, -10, 0] } : {}} transition={{ duration: 0.45 }}>
        {icone}
      </motion.span>
      <span className="relative h-4 w-full overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={armado ? 'confirmar' : 'normal'}
            className="block truncate text-center"
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={mola}
          >
            {armado ? 'Confirmar?' : rotulo}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.button>
    </motion.div>
  )
}
