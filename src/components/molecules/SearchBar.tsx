import { Icon } from '@/components/atoms/Icon'
import { Input } from '@/components/atoms/Input'
import { cn } from '@/lib/cn'

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Ocupa todo el ancho que le den. */
  wide?: boolean
}

export function SearchBar({ value, onChange, placeholder = 'Buscar...', wide }: Props) {
  return (
    <div className={cn('relative min-w-0 flex-1 sm:min-w-48', !wide && 'sm:max-w-80')}>
      <Icon name="search" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-primary" />
      <Input type="search" aria-label="Buscar" placeholder={placeholder} className="rounded-full pl-9" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
