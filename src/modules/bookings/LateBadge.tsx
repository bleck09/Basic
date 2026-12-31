import { Badge } from '@/components/atoms/Badge'
import { lateness, type Booking } from './types'

/** Aviso de una reserva pendiente a la que ya se le pasó la hora. */
export function LateBadge({ booking }: { booking: Booking }) {
  if (booking.status !== 'pending') return null
  const state = lateness(booking)
  if (!state) return null
  return <Badge tone={state === 'gone' ? 'danger' : 'warning'}>{state === 'gone' ? 'No llegó' : 'Pasó la hora'}</Badge>
}
