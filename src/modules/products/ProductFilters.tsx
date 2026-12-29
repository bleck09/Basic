import { SearchBar } from '@/components/molecules/SearchBar'
import { cn } from '@/lib/cn'

interface Props {
  search: string
  setSearch: (search: string) => void
  category: string
  setCategory: (category: string) => void
  categories: string[]
  /** Ilustración al lado del buscador. */
  mascot?: string
}

/** Franja de color con el buscador y los botones de categoría. */
export function ProductFilters({ search, setSearch, category, setCategory, categories, mascot }: Props) {
  return (
    <div className="space-y-2 bg-linear-to-r from-primary to-accent p-3 text-on-primary">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 text-text md:max-w-sm">
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar corte" />
        </div>
        {mascot && <img src={mascot} alt="" className="-my-2 h-22 shrink-0 md:h-24" />}
      </div>
      {categories.length > 1 && (
        // En celular se deslizan en una fila; en PC, sin dedo para deslizar, pasan a otra.
        <div role="group" aria-label="Categoría" className="-mx-3 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] md:flex-wrap">
          {['', ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn('shrink-0 rounded-full px-4 py-1.5 text-sm font-bold whitespace-nowrap', category === c ? 'bg-surface text-primary' : 'bg-on-primary/20 text-on-primary')}
            >
              {c || 'Todos'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
