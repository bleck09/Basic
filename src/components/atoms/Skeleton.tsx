import { cn } from '@/lib/cn'

/** Bloque animado mientras cargan los datos. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-card bg-border', className)} />
}
