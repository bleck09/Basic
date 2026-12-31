import { useQuery } from '@tanstack/react-query'
import { shortDate, toISO } from '@/lib/dates'
import { money } from '@/lib/money'
import { getBooking } from '@/modules/bookings/bookingsApi'
import { bookedAt } from '@/modules/bookings/types'
import { cents } from '@/modules/credits/types'
import { saleHour, type Sale } from './types'

/** A la venta de una reserva le agrega su historia: cuándo reservó, qué adelantó y qué pagó al recoger. */
export function useBookingHistory(sale: Sale | null): Sale | null {
  const id = sale?.bookingId
  const booking = useQuery({ queryKey: ['bookings', id], queryFn: () => getBooking(id!), enabled: !!id }).data
  if (!sale || !booking) return sale
  const used = sale.advance ?? 0
  const rest = cents(sale.total - used)
  const back = cents(booking.advance - used)
  const history: [string, string][] = [
    ['Reserva', booking.code ?? 'Sin número'],
    ['Reservó', `${booking.seller} · ${bookedAt(booking)}`],
    ...(booking.advance > 0 ? [[`Adelanto · ${booking.method}`, money(booking.advance)] as [string, string]] : []),
    ['Recogió', `${shortDate(toISO(new Date(sale.createdAt)))}, ${saleHour(sale)}`],
    ...(rest > 0 && sale.payment !== 'Fiado' ? [[`Pagó al recoger · ${sale.payment}`, money(rest)] as [string, string]] : []),
    ...(back > 0 ? [['Se le devolvió', money(back)] as [string, string]] : []),
  ]
  return { ...sale, history }
}
