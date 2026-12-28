import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { Icon, type IconName } from './Icon'

const tones = {
  primary: 'border-primary-soft bg-primary-soft text-primary',
  neutral: 'border-border bg-surface text-text',
  danger: 'border-danger/30 bg-danger/10 text-danger',
}

export type Tone = keyof typeof tones

interface Props extends ComponentProps<'button'> {
  icon: IconName
  label: string
  tone?: Tone
}

export function IconButton({ icon, label, tone = 'neutral', className, ...props }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn('inline-flex size-9 items-center justify-center rounded-control border transition hover:opacity-80 disabled:opacity-40', tones[tone], className)}
      {...props}
    >
      <Icon name={icon} />
    </button>
  )
}
