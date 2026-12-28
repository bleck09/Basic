import type { ComponentProps } from 'react'

export function Radio({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="radio" className="size-4 accent-primary" {...props} />
      {label}
    </label>
  )
}
