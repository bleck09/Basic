import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

interface Props extends ComponentProps<'select'> {
  options: { value: string | number; label: string }[]
}

export function Select({ options, className, ...props }: Props) {
  return (
    <select className={cn('rounded-control border border-border bg-surface px-3 py-2 text-sm focus:outline-2 focus:outline-primary', className)} {...props}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}
