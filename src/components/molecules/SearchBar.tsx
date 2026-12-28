import { Input } from '@/components/atoms/Input'

export function SearchBar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Input type="search" aria-label="Buscar" placeholder="Buscar..." className="max-w-xs" value={value} onChange={(e) => onChange(e.target.value)} />
  )
}
