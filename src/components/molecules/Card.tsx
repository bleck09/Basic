import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Card({ title, className, children }: { title?: string; className?: string; children: ReactNode }) {
  return (
    <section className={cn('space-y-3 rounded-card border border-border bg-surface p-5', className)}>
      {title && (
        <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-primary uppercase">
          <span aria-hidden className="h-5 w-1.5 rounded-full bg-linear-to-b from-primary to-accent" />
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}
