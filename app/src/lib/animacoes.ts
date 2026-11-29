import type { Transition, Variants } from 'motion/react'

// Molas usadas no app inteiro, para tudo ter o mesmo "peso".
export const mola: Transition = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }
export const molaSuave: Transition = { type: 'spring', stiffness: 220, damping: 26 }

// Tela inteira entrando/saindo ao trocar de aba.
export const tela: Variants = {
  inicial: { opacity: 0, y: 10, scale: 0.99 },
  visivel: { opacity: 1, y: 0, scale: 1, transition: { ...molaSuave, staggerChildren: 0.045, delayChildren: 0.02 } },
  saida: { opacity: 0, y: -6, scale: 0.99, transition: { duration: 0.14, ease: 'easeIn' } },
}

// Cada card/botão aparece um pouco depois do anterior.
export const item: Variants = {
  inicial: { opacity: 0, y: 12, scale: 0.97 },
  visivel: { opacity: 1, y: 0, scale: 1, transition: mola },
}

export const toque = { scale: 0.94 }
