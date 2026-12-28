import { Icon } from '@/components/atoms/Icon'
import { Input } from '@/components/atoms/Input'

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchBar({ value, onChange, placeholder = 'Buscar...' }: Props) {
  return (
    <div className="relative min-w-0 flex-1 sm:max-w-80 sm:min-w-48">
      <Icon name="search" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-primary" />
      <Input type="search" aria-label="Buscar" placeholder={placeholder} className="rounded-full pl-9" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
