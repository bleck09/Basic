import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'
import { money } from '@/lib/money'
import { result } from '../types'

/** Un renglón de la cuenta, con su signo. */
function Row({ icon, label, note, value, tone }: { icon: IconName; label: string; note?: string; value: string; tone?: 'in' | 'out' }) {
  return (
    <li className="flex items-center gap-3 px-4 py-1.5">
      <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full', tone === 'in' ? 'bg-success/10 text-success' : tone === 'out' ? 'bg-danger/10 text-danger' : 'bg-primary-soft text-primary')}>
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1 text-sm">
        {label}
        {note && <span className="block truncate text-xs text-muted">{note}</span>}
      </span>
      <span className="font-bold">{value}</span>
    </li>
  )
}

/** De dónde sale la cifra: se lee de arriba abajo como una suma. */
export function CashMath({ opening, cash, out, note, expected, className }: { opening: number; cash: number; out: number; note?: string; expected: number; className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-card border border-border', className)}>
      <ul className="divide-y divide-border">
        <Row icon="box" label="Había al abrir" value={money(opening)} />
        <Row icon="plus" tone="in" label="Cobrado en efectivo" value={`+ ${money(cash)}`} />
        <Row icon="minus" tone="out" label="Gastos" note={note} value={`− ${money(out)}`} />
      </ul>
      <p className="flex items-center justify-between gap-3 bg-linear-to-r from-primary to-accent px-4 py-2 font-bold text-on-primary">
        <span className="text-sm tracking-wide uppercase">Debe haber</span>
        <span className="text-2xl">{money(expected)}</span>
      </p>
    </div>
  )
}

/** Lo contado contra lo que debía haber. */
export function CashResult({ counted, difference, className }: { counted: number; difference: number; className?: string }) {
  return (
    <p className={cn('flex items-center justify-between gap-3 rounded-card border px-4 py-3 font-bold', difference < 0 ? 'border-danger/30 bg-danger/10 text-danger' : 'border-success/30 bg-success/10 text-success', className)}>
      <span className="text-sm">Contaste {money(counted)}</span>
      <span className="text-xl">{result(difference)}</span>
    </p>
  )
}

/** Cómo se repartió lo contado. */
export function CashSplit({ left, taken, className }: { left: number; taken: number; className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 text-center', className)}>
      <p className="rounded-card border border-border p-3">
        <span className="block text-xs font-bold tracking-wide text-muted uppercase">Queda en caja</span>
        <span className="text-xl font-bold">{money(left)}</span>
      </p>
      <p className="rounded-card bg-primary-soft p-3">
        <span className="block text-xs font-bold tracking-wide text-primary uppercase">Te llevas</span>
        <span className="text-xl font-bold text-primary">{money(taken)}</span>
      </p>
    </div>
  )
}
