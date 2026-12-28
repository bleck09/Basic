import type { ReactNode } from 'react'
import { SearchBar } from '@/components/molecules/SearchBar'
import { Segmented } from '@/components/molecules/Segmented'

export type View = 'cards' | 'table'

interface Props {
  search?: { value: string; onChange: (value: string) => void; placeholder?: string }
  /** Combos u otros filtros. */
  children?: ReactNode
  tabs?: { value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }
  view?: { value: View; onChange: (view: View) => void }
}

/** Barra de filtros global: cada pantalla pasa solo lo que necesita. */
export function FilterBar({ search, children, tabs, view }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-4">
      {search && <SearchBar {...search} />}
      {children}
      {tabs && <Segmented label="Estado" {...tabs} />}
      {view && (
        <Segmented
          label="Forma de mostrar"
          {...view}
          compact
          className="ml-auto hidden md:flex"
          options={[
            { value: 'cards', label: 'Tarjetas', icon: 'grid' },
            { value: 'table', label: 'Tabla', icon: 'list' },
          ]}
        />
      )}
    </div>
  )
}
