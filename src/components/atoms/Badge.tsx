import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

const tones = {
  success: 'text-success',
  danger: 'text-danger',
  primary: 'text-primary',
}

export function Badge({ tone = 'primary', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return (
    <span className={cn('inline-block rounded-full border border-current px-2 py-0.5 text-xs font-medium', tones[tone])}>
      {children}
    </span>
  )
}
