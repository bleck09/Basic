import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { IconButton } from '@/components/atoms/IconButton'
import { EmptyState } from '@/components/molecules/EmptyState'
import { Loading } from '@/components/molecules/Loading'
import { Modal } from '@/components/organisms/Modal'
import { VoidModal } from '@/components/organisms/VoidModal'
import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { salesOf } from '@/modules/sales/salesApi'
import { abonosOf, voidAbono } from '../creditsApi'
import type { Abono, Customer } from '../types'

/** Lo que se llevó fiado y lo que fue pagando. */
export function HistoryModal({ customer, onClose }: { customer: Customer; onClose: () => void }) {
  const client = useQueryClient()
  const [voiding, setVoiding] = useState<Abono | null>(null)
  const { user } = useAuth()
  const sales = useQuery({ queryKey: ['sales', 'customer', customer.id], queryFn: () => salesOf(customer.id) })
  const abonos = useQuery({ queryKey: ['payments', 'customer', customer.id], queryFn: () => abonosOf(customer.id) })
  const cancel = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => voidAbono(id, reason, user?.name ?? ''),
    onSuccess: () => {
      toast.success('Abono anulado')
      setVoiding(null)
      return Promise.all([client.invalidateQueries({ queryKey: ['customers'] }), client.invalidateQueries({ queryKey: ['payments'] })])
    },
  })

  const rows = [
    ...(sales.data ?? []).map((s) => ({ key: s.number, at: s.createdAt, date: s.date, voided: s.voided, reason: s.voidReason, amount: s.total, abono: undefined, text: s.lines.map((l) => `${l.quantity} ${l.unit} ${l.name}`).join(', ') })),
    ...(abonos.data ?? []).map((a) => ({ key: a.id, at: a.createdAt, date: a.date, voided: a.voided, reason: a.voidReason, amount: -a.amount, abono: a, text: `Abono · ${a.method}` })),
  ].sort((a, b) => b.at - a.at)

  // Se muestra en lugar del historial; al cerrar se vuelve a él.
  if (voiding)
    return (
      <VoidModal
        title={`Anular abono · ${money(voiding.amount)}`}
        busy={cancel.isPending}
        error={cancel.error?.message}
        onConfirm={(reason) => cancel.mutate({ id: voiding.id, reason })}
        onClose={() => {
          cancel.reset()
          setVoiding(null)
        }}
      />
    )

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
              <span className="min-w-0 flex-1">
                <span className={r.voided ? 'block font-semibold line-through opacity-60' : 'block font-semibold'}>{r.text}</span>
                <span className="text-xs text-muted">{shortDate(r.date)}</span>
                {r.reason && <span className="block text-xs font-semibold text-danger">{r.reason}</span>}
              </span>
              <span className={r.voided ? 'line-through opacity-60' : r.amount < 0 ? 'font-bold text-success' : 'font-bold text-danger'}>
                {r.amount < 0 ? '−' : '+'} {money(Math.abs(r.amount))}
              </span>
              {r.abono && !r.voided && <IconButton icon="trash" tone="danger" label="Anular abono" onClick={() => setVoiding(r.abono)} />}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
