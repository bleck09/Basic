import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export function Alert({ tone = 'danger', children }: { tone?: 'danger' | 'success'; children: ReactNode }) {
  return (
    <p role="alert" className={cn('text-sm', tone === 'danger' ? 'text-danger' : 'text-success')}>
      {children}
    </p>
  )
}
