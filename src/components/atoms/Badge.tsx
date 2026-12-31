import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

const solidTones = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  primary: 'bg-overlay',
  muted: 'bg-overlay',
}

const tones = {
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  primary: 'text-primary',
  muted: 'text-muted',
}

export type BadgeTone = keyof typeof tones

interface Props {
  tone?: BadgeTone
  /** Rellena, para ponerla sobre portadas. */
  solid?: boolean
  children: ReactNode
}

export function Badge({ tone = 'primary', solid, children }: Props) {
  return (
    <span
      className={cn(
        'inline-block rounded-full border px-3 py-0.5 text-xs font-bold',
        solid ? cn('border-on-primary/30 text-on-primary', solidTones[tone]) : cn('border-current', tones[tone]),
      )}
    >
      {children}
    </span>
  )
}
