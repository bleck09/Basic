import { IconButton } from '@/components/atoms/IconButton'
import { Select } from '@/components/atoms/Select'

interface Props {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
  onPageSize: (size: number) => void
}

export function Pagination({ page, pageSize, total, onPage, onPageSize }: Props) {
  const pages = Math.max(Math.ceil(total / pageSize), 1)
  const from = total ? page * pageSize + 1 : 0
  const to = Math.min((page + 1) * pageSize, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface p-4 text-sm text-muted">
      <div className="flex flex-wrap items-center gap-4">
        <span>
          Mostrando <b className="text-text">{from} - {to}</b> de <b className="text-text">{total}</b> registros
        </span>
        <label className="flex items-center gap-2">
          Filas:
          <Select value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))} options={[6, 12, 24].map((n) => ({ value: n, label: String(n) }))} />
        </label>
      </div>
      <div className="flex items-center gap-2">
        <IconButton icon="first" label="Primera página" disabled={page === 0} onClick={() => onPage(0)} />
        <IconButton icon="prev" label="Página anterior" disabled={page === 0} onClick={() => onPage(page - 1)} />
        <span>
          Pág. <b className="text-text">{page + 1}</b> de <b className="text-text">{pages}</b>
        </span>
        <IconButton icon="next" label="Página siguiente" disabled={page >= pages - 1} onClick={() => onPage(page + 1)} />
        <IconButton icon="last" label="Última página" disabled={page >= pages - 1} onClick={() => onPage(pages - 1)} />
      </div>
    </div>
  )
}
