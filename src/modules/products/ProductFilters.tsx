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
    // En celular el chancho va al lado del buscador; en PC, a la derecha y centrado en toda la franja.
    <div className="grid grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-3 gap-y-2 bg-linear-to-r from-primary to-accent p-3 text-on-primary">
      <div className={cn('flex min-w-0 text-text', !mascot && 'col-span-2 md:max-w-sm')}>
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar corte" wide />
      </div>
      {mascot && <img src={mascot} alt="" className={cn('-my-2 h-22 shrink-0 md:my-0 md:h-28', categories.length > 1 && 'md:row-span-2')} />}
      {categories.length > 1 && (
        // En celular se deslizan en una fila; en PC, sin dedo para deslizar, pasan a otra.
        <div role="group" aria-label="Categoría" className="col-span-2 -mx-3 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] md:col-span-1 md:mr-0 md:flex-wrap md:pr-0">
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
