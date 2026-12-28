import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  image: string
  alt: string
  className?: string
  children: ReactNode
}

/**
 * Sección global con la foto quieta al fondo y el contenido pasando por encima.
 * Usa clip-path + fixed (background-attachment: fixed no funciona en iPhone).
 * Ningún elemento que la envuelva puede tener transform.
 */
export function Parallax({ image, alt, className, children }: Props) {
  return (
    <div className={cn('relative [clip-path:inset(0)]', className)}>
      <img src={image} alt={alt} loading="lazy" className="fixed inset-x-0 top-0 h-lvh w-full object-cover" />
      <div aria-hidden className="fixed inset-0 bg-shade/70" />
      {children}
    </div>
  )
}
