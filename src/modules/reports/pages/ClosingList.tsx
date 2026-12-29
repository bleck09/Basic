import { useState } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { Icon } from '@/components/atoms/Icon'
import { ExportButtons } from '@/components/molecules/ExportButtons'
import { Pagination } from '@/components/molecules/Pagination'
import { shortDate } from '@/lib/dates'
import type { TableData } from '@/lib/exportTable'
import { money } from '@/lib/money'
import { result, type Closing } from '../types'

const exportData = (closings: Closing[]): TableData => ({
  title: 'Cierres de caja',
  headers: ['Fecha', 'Vendido', 'Efectivo', 'QR', 'Fiado', 'Abrió', 'Gastos', 'En qué', 'Contado', 'Resultado', 'Dejó', 'Se llevó', 'Cerró'],
  rows: closings.map((c) => [shortDate(c.date), money(c.total), money(c.cash), money(c.qr), money(c.credit ?? 0), money(c.opening), money(c.out), c.note, money(c.counted), result(c.difference), money(c.left ?? 0), money(c.taken ?? 0), c.seller]),
})

/** Una fila por día; lo demás está en la hoja del cierre. */
export function ClosingList({ closings, onOpen }: { closings: Closing[]; onOpen: (closing: Closing) => void }) {
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(12)
  const current = Math.min(page, Math.max(Math.ceil(closings.length / pageSize) - 1, 0))

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold tracking-wider text-primary uppercase">Cierres ({closings.length})</h2>
        <span className="flex gap-2">
          <ExportButtons data={() => exportData(closings)} />
        </span>
      </div>
      <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
        {closings.slice(current * pageSize, (current + 1) * pageSize).map((c) => (
          <li key={c.date}>
            <button type="button" aria-label={`Ver cierre del ${shortDate(c.date)}`} onClick={() => onOpen(c)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-bg">
              <span className="min-w-0 flex-1">
                <span className="block font-bold whitespace-nowrap">{shortDate(c.date)}</span>
                <span className="block truncate text-xs text-muted">{c.seller}</span>
              </span>
              <Badge tone={c.difference < 0 ? 'danger' : 'primary'}>{result(c.difference)}</Badge>
              <span className="shrink-0 text-right sm:w-32">
                <span className="block text-xs text-muted">Se llevó</span>
                <span className="font-bold">{money(c.taken ?? 0)}</span>
              </span>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                <Icon name="eye" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Pagination
        page={current}
        pageSize={pageSize}
        total={closings.length}
        onPage={setPage}
        onPageSize={(size) => {
          setPageSize(size)
          setPage(0)
        }}
      />
    </div>
  )
}
