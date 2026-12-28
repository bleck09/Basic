import { useState, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** Área de texto global; con maxLength muestra cuántos caracteres van. */
export function Textarea({ className, onChange, maxLength, rows = 3, ...props }: ComponentProps<'textarea'>) {
  const [length, setLength] = useState(String(props.defaultValue ?? props.value ?? '').length)
  return (
    <div>
      <textarea
        rows={rows}
        maxLength={maxLength}
        onChange={(e) => {
          setLength(e.target.value.length)
          onChange?.(e)
        }}
        className={cn(
          'block w-full resize-y rounded-control border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted',
          'focus:outline-2 focus:outline-primary aria-invalid:border-danger read-only:bg-bg',
          className,
        )}
        {...props}
      />
      {maxLength && (
        <p aria-hidden className="mt-1 text-right text-xs text-muted">
          {length}/{maxLength}
        </p>
      )}
    </div>
  )
}
