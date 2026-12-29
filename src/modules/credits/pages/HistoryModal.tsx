import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { IconButton } from '@/components/atoms/IconButton'
import { EmptyState } from '@/components/molecules/EmptyState'
import { Loading } from '@/components/molecules/Loading'
import { Modal } from '@/components/organisms/Modal'
import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { salesOf } from '@/modules/sales/salesApi'
import { abonosOf, voidAbono } from '../creditsApi'
import type { Customer } from '../types'

/** Lo que se llevó fiado y lo que fue pagando. */
export function HistoryModal({ customer, onClose }: { customer: Customer; onClose: () => void }) {
  const client = useQueryClient()
  const [asking, setAsking] = useState('')
  const sales = useQuery({ queryKey: ['sales', 'customer', customer.id], queryFn: () => salesOf(customer.id) })
  const abonos = useQuery({ queryKey: ['payments', 'customer', customer.id], queryFn: () => abonosOf(customer.id) })
  const cancel = useMutation({
    mutationFn: voidAbono,
    onSuccess: () => {
      toast.success('Abono anulado')
      setAsking('')
      return Promise.all([client.invalidateQueries({ queryKey: ['customers'] }), client.invalidateQueries({ queryKey: ['payments'] })])
    },
    onError: (error) => toast.error(error.message),
  })

  const rows = [
    ...(sales.data ?? []).map((s) => ({ key: s.number, at: s.createdAt, date: s.date, voided: s.voided, amount: s.total, abono: '', text: s.lines.map((l) => `${l.quantity} ${l.unit} ${l.name}`).join(', ') })),
    ...(abonos.data ?? []).map((a) => ({ key: a.id, at: a.createdAt, date: a.date, voided: a.voided, amount: -a.amount, abono: a.id, text: `Abono · ${a.method}` })),
  ].sort((a, b) => b.at - a.at)

  return (
    <Modal title={customer.name} icon="file" onClose={onClose}>
      {sales.isError || abonos.isError ? (
        <Alert>No se pudo cargar el historial.</Alert>
      ) : sales.isPending || abonos.isPending ? (
        <Loading />
      ) : !rows.length ? (
        <EmptyState title="Sin movimientos" icon="file" />
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center gap-2 py-2 text-sm">
              <span className={r.voided ? 'min-w-0 flex-1 line-through opacity-60' : 'min-w-0 flex-1'}>
                <span className="block font-semibold">{r.text}</span>
                <span className="text-xs text-muted">{shortDate(r.date)}</span>
              </span>
              <span className={r.voided ? 'line-through opacity-60' : r.amount < 0 ? 'font-bold text-success' : 'font-bold text-danger'}>
                {r.amount < 0 ? '−' : '+'} {money(Math.abs(r.amount))}
              </span>
              {r.abono && !r.voided && asking !== r.abono && <IconButton icon="trash" tone="danger" label="Anular abono" onClick={() => setAsking(r.abono)} />}
              {asking === r.abono && asking && (
                <Button variant="danger" disabled={cancel.isPending} onClick={() => cancel.mutate(r.abono)}>
                  Anular
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
