import { useState, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { Icon } from './Icon'
import { Input } from './Input'

/** Contraseña global, con botón para verla. */
export function PasswordInput({ className, ...props }: ComponentProps<typeof Input>) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <Input {...props} type={visible ? 'text' : 'password'} className={cn('pr-12', className)} />
      <button
        type="button"
        aria-label={visible ? 'Ocultar contraseña' : 'Ver contraseña'}
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
        className="absolute top-1/2 right-[calc(1rem+1px)] flex -translate-y-1/2 text-primary hover:text-primary-hover"
      >
        <Icon name={visible ? 'eyeOff' : 'eye'} />
      </button>
    </div>
  )
}
