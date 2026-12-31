import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { Button } from '@/components/atoms/Button'
import { Card } from '@/components/molecules/Card'
import { shortDate, today } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { useEveryMinute } from '@/lib/useEveryMinute'
import { listStock } from '@/modules/inventory/stockApi'
import { amount } from '@/modules/inventory/types'
import { listBookings } from './bookingsApi'
import { toBuy, tomorrow } from './types'

const dayName = (date: string) => (date <= today() ? 'hoy' : date === tomorrow() ? 'mañana' : `el ${shortDate(date)}`)

/** Aviso de la carne que falta comprar para las reservas que vienen. */
export function ToBuy() {
  const navigate = useNavigate()
  const bookings = useQuery({ queryKey: ['bookings'], queryFn: listBookings }).data
  const stock = useQuery({ queryKey: ['stock'], queryFn: listStock }).data
  useEveryMinute()
  if (!bookings || !stock) return null
  const rows = toBuy(bookings, stock)
  const short = rows.filter((r) => r.buy > 0)
  if (!short.length) return null
  const first = short.map((r) => r.date).sort()[0]

  return (
    <Card title={`Falta carne para ${dayName(first)}`}>
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0">
              <span className="block truncate font-bold">{r.name}</span>
              <span className="text-xs text-muted">
                Reservado {amount(r.need)} {r.unit} · hay {amount(r.have)} {r.unit}
              </span>
            </span>
            <span className={cn('shrink-0 text-sm font-bold', r.buy ? 'text-danger' : 'text-success')}>{r.buy ? `Compra ${amount(r.buy)} ${r.unit}` : 'Alcanza'}</span>
          </li>
        ))}
      </ul>
      <Button variant="secondary" className="w-full rounded-full!" onClick={() => navigate('/app/compras')}>
        Ir a Compras
      </Button>
    </Card>
  )
}
