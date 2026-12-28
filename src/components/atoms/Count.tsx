import { cn } from '@/lib/cn'

/** Globo con la cantidad de pendientes. */
export function Count({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-xs font-bold text-on-primary', className)}>
      {value > 99 ? '99+' : value}
    </span>
  )
}
