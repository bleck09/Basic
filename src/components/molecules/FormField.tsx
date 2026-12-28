import { useId, type ReactNode } from 'react'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

interface FieldProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  className?: string
  placeholder: string
}

interface Props {
  label: string
  error?: string
  icon?: IconName
  required?: boolean
  children: (field: FieldProps) => ReactNode
}

/** Campo global con etiqueta flotante (estilos en theme.css). */
export function FormField({ label, error, icon, required, children }: Props) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="space-y-1">
      <div className="field relative pt-2">
        <label htmlFor={id} className={cn('field-label', icon && 'field-label-icon')}>
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
        {icon && <Icon name={icon} className="pointer-events-none absolute top-[calc(50%+0.25rem)] left-3 z-10 size-4 -translate-y-1/2 text-primary" />}
        {children({ id, 'aria-invalid': !!error, 'aria-describedby': error ? errorId : undefined, className: cn('py-3', icon && 'pl-9'), placeholder: ' ' })}
      </div>
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
