import { Skeleton } from '@/components/atoms/Skeleton'

/** Estado de carga global, con la forma de una cuadrícula de tarjetas. */
export function Loading({ cards = 3 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Cargando" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: cards }, (_, i) => (
        <div key={i} className="space-y-3 rounded-card border border-border bg-surface p-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}
