import { cn } from '@/lib/utils'

// Barra de progresso no estilo do shadcn (sem Radix, só visual).
function Progress({ value, cor, className }: { value: number | null | undefined; cor?: string; className?: string }) {
  const v = Math.max(0, Math.min(100, value ?? 0))
  return (
    <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} className={cn('bg-muted relative h-1.5 w-full overflow-hidden rounded-full', className)}>
      <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${v}%`, background: cor ?? 'var(--color-primary)' }} />
    </div>
  )
}

export { Progress }
