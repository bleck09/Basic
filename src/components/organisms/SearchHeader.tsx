import type { ReactNode } from 'react'
import { SearchBar } from '@/components/molecules/SearchBar'
import { Tabs, type Tab } from '@/components/molecules/Tabs'
import { appConfig } from '@/config/app'

interface Props<T extends string> {
  search: string
  onSearch: (search: string) => void
  placeholder: string
  /** Lo que va bajo el buscador: el total y sus filtros. */
  children: ReactNode
  label: string
  tabs: Tab<T>[]
  value: T
  onChange: (value: T) => void
  /** Botones al final de las pestañas. */
  actions?: ReactNode
}

/** La misma franja de Vender: buscador, mascota y pestañas pegadas debajo. */
export function SearchHeader<T extends string>({ search, onSearch, placeholder, children, actions, ...tabs }: Props<T>) {
  return (
    // Sin overflow-hidden: los desplegables (fecha, descargar) deben poder salir.
    <section className="rounded-card border border-border bg-surface shadow-lg">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-3 gap-y-2 rounded-t-card bg-linear-to-r from-primary to-accent p-3 text-on-primary">
        <div className="flex min-w-0 text-text">
          <SearchBar value={search} onChange={onSearch} placeholder={placeholder} wide />
        </div>
        <img src={appConfig.illustration} alt="" className="-my-2 h-22 shrink-0 md:row-span-2 md:my-0 md:h-28" />
        <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-2 md:col-span-1">{children}</div>
      </div>
      <div className="flex items-stretch">
        <div className="min-w-0 flex-1">
          <Tabs {...tabs} />
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2 border-l border-border px-3 max-sm:px-2">{actions}</div>}
      </div>
    </section>
  )
}

/** El dato principal de la franja, en una sola fila. */
export function HeaderFigure({ label, value, caption }: { label: string; value: string | number; caption?: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-3xl font-bold">{value}</span>
      {caption && <span className="text-sm font-semibold">{caption}</span>}
    </p>
  )
}
