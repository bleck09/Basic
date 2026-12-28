import type { ComponentProps } from 'react'
import { Icon } from './Icon'

export function Checkbox({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-semibold">
      <span className="relative flex size-6 shrink-0">
        <input
          type="checkbox"
          className="peer size-6 cursor-pointer appearance-none rounded-lg border-2 border-border bg-surface transition hover:border-primary checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          {...props}
        />
        <Icon name="check" className="pointer-events-none absolute inset-1 size-4 scale-50 text-on-primary opacity-0 transition peer-checked:scale-100 peer-checked:opacity-100" />
      </span>
      {label}
    </label>
  )
}
