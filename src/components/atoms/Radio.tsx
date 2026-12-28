import type { ComponentProps } from 'react'

/** Opción en forma de píldora; se resalta al elegirla. */
export function Radio({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-sm font-semibold text-muted max-sm:flex-col max-sm:gap-1 max-sm:rounded-2xl max-sm:px-1 max-sm:text-xs transition hover:border-primary has-checked:border-primary has-checked:bg-primary-soft has-checked:text-primary">
      <input
        type="radio"
        className="size-4 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-muted bg-surface transition-all checked:border-[5px] checked:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        {...props}
      />
      {label}
    </label>
  )
}
