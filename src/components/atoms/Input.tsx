import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'w-full rounded-control border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted',
        'focus:outline-2 focus:outline-primary aria-invalid:border-danger',
        className,
      )}
      {...props}
    />
  )
}
