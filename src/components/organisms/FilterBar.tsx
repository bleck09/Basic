import type { ReactNode } from 'react'
import { SearchBar } from '@/components/molecules/SearchBar'
import { Segmented } from '@/components/molecules/Segmented'

export type View = 'cards' | 'table'

interface Props {
  search?: { value: string; onChange: (value: string) => void; placeholder?: string }
  /** Combos u otros filtros. */
  children?: ReactNode
  /** Botones de la barra; en celular quedan junto al buscador. */
  actions?: ReactNode
  tabs?: { value: string; onChange: (value: string) => void; options: { value: string; label: string; count?: number }[] }
  view?: { value: View; onChange: (view: View) => void }
}

/** Barra de filtros global: cada pantalla pasa solo lo que necesita. */
export function FilterBar({ search, children, actions, tabs, view }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-card border border-border bg-surface p-3 sm:gap-3 sm:p-4">
      {search && <SearchBar {...search} />}
      {/* En celular los botones suben junto al buscador y los filtros bajan. */}
      {children && <div className="order-1 flex flex-wrap gap-2 max-sm:w-full max-sm:*:w-full max-sm:[&>*>button]:w-full sm:order-none sm:gap-3">{children}</div>}
      {actions}
      {tabs && (
        <div className="order-2 max-sm:w-full sm:order-none">
          <Segmented label="Estado" {...tabs} />
        </div>
      )}
      {view && (
        <Segmented
          label="Forma de mostrar"
          {...view}
          compact
          className="order-3 ml-auto hidden sm:order-none md:flex"
          options={[
            { value: 'cards', label: 'Tarjetas', icon: 'grid' },
            { value: 'table', label: 'Tabla', icon: 'list' },
          ]}
        />
      )}
    </div>
  )
}
