import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { IconButton } from '@/components/atoms/IconButton'
import { Card } from '@/components/molecules/Card'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { listCustomers } from '../creditsApi'
import { cents, type Customer } from '../types'
import { AbonoModal } from './AbonoModal'
import { CustomerModal } from './CustomerModal'
import { HistoryModal } from './HistoryModal'

type Dialog = { type: 'edit' | 'pay' | 'history'; customer: Customer } | null

export function CreditsPage() {
  const [dialog, setDialog] = useState<Dialog>(null)
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['customers'], queryFn: listCustomers })
  const owed = data.reduce((total, c) => total + Math.max(cents(c.balance), 0), 0)
  const debtors = data.filter((c) => cents(c.balance) > 0).length
  const done = (message: string) => {
    toast.success(message)
    setDialog(null)
    return Promise.all([client.invalidateQueries({ queryKey: ['customers'] }), client.invalidateQueries({ queryKey: ['payments'] })])
  }

  return (
    <div className="space-y-4">
      <HeroBanner label="Te deben" value={money(owed)} caption={`${debtors} ${debtors === 1 ? 'cliente' : 'clientes'}`}>
        <Button variant="secondary" onClick={() => setDialog({ type: 'edit', customer: { id: '', name: '', phone: '', balance: 0 } })}>
          Nuevo cliente
        </Button>
      </HeroBanner>

      {isError ? (
        <Alert>No se pudieron cargar los clientes.</Alert>
      ) : isPending ? (
        <Loading />
      ) : (
        <Card title="Clientes">
          {!data.length ? (
            <EmptyState title="Sin clientes" icon="user" />
          ) : (
            <ul className="divide-y divide-border">
              {data.map((c) => {
                const balance = cents(c.balance)
                return (
                  <li key={c.id} className="flex flex-wrap items-center gap-2 py-3">
                    <span className="min-w-0 flex-1 basis-40">
                      <span className="block truncate font-semibold">{c.name}</span>
                      <span className={balance > 0 ? 'text-sm font-bold text-danger' : 'text-sm text-success'}>
                        {balance > 0 ? `Debe ${money(balance)}` : balance < 0 ? `A favor ${money(-balance)}` : 'Al día'}
                      </span>
                    </span>
                    <span className="ml-auto flex gap-2">
                      <IconButton icon="file" label={`Historial de ${c.name}`} onClick={() => setDialog({ type: 'history', customer: c })} />
                      <IconButton icon="edit" label={`Editar ${c.name}`} onClick={() => setDialog({ type: 'edit', customer: c })} />
                      {balance > 0 && <Button onClick={() => setDialog({ type: 'pay', customer: c })}>Abonar</Button>}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      )}

      {dialog?.type === 'edit' && <CustomerModal customer={dialog.customer} onSaved={() => done('Cliente guardado')} onClose={() => setDialog(null)} />}
      {dialog?.type === 'pay' && <AbonoModal customer={dialog.customer} onSaved={() => done('Abono registrado')} onClose={() => setDialog(null)} />}
      {dialog?.type === 'history' && <HistoryModal customer={dialog.customer} onClose={() => setDialog(null)} />}
    </div>
  )
}
