import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Fila de botones. En celular llenan todo el ancho, iguales (con 4 o más, en dos columnas). */
export function ButtonGroup({ end, className, children }: { end?: boolean; className?: string; children: ReactNode }) {
  return <div className={cn('button-group', end && 'sm:justify-end', className)}>{children}</div>
}
