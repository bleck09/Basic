// Ventas y gastos juntados por día, semana (desde el lunes) o mes.
import { addDays, fromISO, shortDate, toISO } from '@/lib/dates'
import type { Purchase } from '@/modules/inventory/types'
import { totals, type Sale } from '@/modules/sales/types'
import type { Closing } from './types'

export type Step = 'day' | 'week' | 'month'

export interface Period {
  key: string
  title: string
  sales: Sale[]
  count: number
  sold: number
  bought: number
  spent: number
}

const short = (date: Date) => date.toLocaleDateString('es', { day: 'numeric', month: 'short' })
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

function start(date: string, step: Step) {
  const day = fromISO(date)
  if (step === 'week') return toISO(addDays(day, -((day.getDay() + 6) % 7)))
  return step === 'month' ? `${date.slice(0, 7)}-01` : date
}

function title(key: string, step: Step) {
  const day = fromISO(key)
  if (step === 'month') return capital(day.toLocaleDateString('es', { month: 'long', year: 'numeric' }))
  if (step === 'week') return `${short(day)} – ${short(addDays(day, 6))}`
  return `${capital(day.toLocaleDateString('es', { weekday: 'long' }))}, ${shortDate(key)}`
}

/** Según las fechas elegidas: pocos días se ven por día; varios meses, por semana o por mes. */
export function stepFor(dates: string[]): Step {
  const sorted = [...dates].sort()
  if (!sorted.length) return 'day'
  const days = (fromISO(sorted[sorted.length - 1]).getTime() - fromISO(sorted[0]).getTime()) / 86_400_000
  return days <= 31 ? 'day' : days <= 120 ? 'week' : 'month'
}

/** Los periodos con movimiento, el más nuevo primero. Recibe solo lo vigente. */
export function byPeriod(step: Step, sales: Sale[], purchases: Purchase[], closings: Closing[]): Period[] {
  const keys = [...new Set([...sales, ...purchases, ...closings.filter((c) => c.out)].map((x) => start(x.date, step)))].sort().reverse()
  return keys.map((key) => {
    const mine = <T extends { date: string }>(rows: T[]) => rows.filter((r) => start(r.date, step) === key)
    const own = mine(sales)
    const sum = totals(own)
    return {
      key,
      title: title(key, step),
      sales: own,
      count: sum.count,
      sold: sum.total,
      bought: mine(purchases).reduce((total, p) => total + p.total, 0),
      spent: mine(closings).reduce((total, c) => total + c.out, 0),
    }
  })
}
