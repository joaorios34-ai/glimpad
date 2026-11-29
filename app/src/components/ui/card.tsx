import * as React from 'react'
import { motion, type HTMLMotionProps } from 'motion/react'
import { cn } from '@/lib/utils'
import { item } from '@/lib/animacoes'

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('bg-card text-card-foreground flex flex-col rounded-xl border p-4', className)}
      {...props}
    />
  )
}

const classeCard = 'bg-card text-card-foreground flex flex-col rounded-xl border p-4'

/** Card que entra com animação (use dentro de uma tela com variants). */
function CardAnimado({ className, ...props }: HTMLMotionProps<'div'>) {
  return <motion.div data-slot="card" variants={item} className={cn(classeCard, className)} {...props} />
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn('flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground', className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-title" className={cn('font-semibold leading-none', className)} {...props} />
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('flex-1', className)} {...props} />
}

export { Card, CardAnimado, CardHeader, CardTitle, CardContent }
