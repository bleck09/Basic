import type { ChangeEvent, ComponentProps } from 'react'
import { cn } from '@/lib/cn'

// Caracteres que se descartan en cada tipo de campo.
const rejected = {
  number: /\D/g,
  decimal: /[^\d.]|(?<=\..*)\./g,
  letters: /[^\p{L}\s'-]/gu,
  alphanumeric: /[^\p{L}\d\s-]/gu,
}

export type InputOnly = keyof typeof rejected

interface Props extends ComponentProps<'input'> {
  /** Limita lo que se puede escribir o pegar. */
  only?: InputOnly
}

export function Input({ className, only, onChange, inputMode, ...props }: Props) {
  const filter = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    if (only) {
      const typed = only === 'decimal' ? input.value.replace(/,/g, '.') : input.value
      const clean = typed.replace(rejected[only], '')
      if (clean !== input.value) {
        const cursor = (input.selectionStart ?? clean.length) - (input.value.length - clean.length)
        input.value = clean
        input.setSelectionRange(cursor, cursor)
      }
    }
    onChange?.(event)
  }

  return (
    <input
      inputMode={inputMode ?? (only === 'number' ? 'numeric' : only === 'decimal' ? 'decimal' : undefined)}
      onChange={filter}
      className={cn(
        'w-full rounded-control border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted',
        'focus:outline-2 focus:outline-primary aria-invalid:border-danger read-only:bg-bg',
        className,
      )}
      {...props}
    />
  )
}
