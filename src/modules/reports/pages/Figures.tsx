import { StatCard } from '@/components/molecules/StatCard'
import { money } from '@/lib/money'
import { totals, type Sale } from '@/modules/sales/types'

/** Las cuentas de unas fechas: cuánto se vendió, cómo se cobró y en qué se fue. */
export function Figures({ sales, bought, spent }: { sales: Sale[]; bought: number; spent: number }) {
  const sum = totals(sales)
  const credit = totals(sales.filter((s) => s.payment === 'Fiado')).total
  const left = sum.total - bought - spent
  return (
    <div className="space-y-2">
      <StatCard label={`Se vendió · ${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}`} value={money(sum.total)} icon="cart" color="blend" />
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard label="Efectivo" value={money(sum.cash)} icon="dollar" color="accent" />
        <StatCard label="QR" value={money(sum.qr)} icon="qr" color="primaryDark" />
        <StatCard label="Fiado" value={money(credit)} icon="user" color="accentDark" />
      </div>
      <Balance bought={bought} spent={spent} left={left} />
    </div>
  )
}

/** Lo que salió y lo que queda; en contra se dice con palabras, no con un signo. */
export function Balance({ bought, spent, left }: { bought: number; spent: number; left: number }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      <StatCard label="Compras" value={money(bought)} icon="bag" color="primaryDark" />
      <StatCard label="Gastos" value={money(spent)} icon="file" color="accentDark" />
      <StatCard label={left < 0 ? 'Gastaste más' : 'Queda'} value={money(Math.abs(left))} icon="trend" color={left < 0 ? 'primary' : 'accent'} />
    </div>
  )
}
