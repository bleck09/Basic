import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Card({ title, className, children }: { title?: string; className?: string; children: ReactNode }) {
  return (
    <section className={cn('space-y-3 rounded-card border border-border bg-surface p-5', className)}>
      {title && <h2 className="font-semibold">{title}</h2>}
      {children}
    </section>
  )
}
