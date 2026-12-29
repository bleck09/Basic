import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Card } from '@/components/molecules/Card'
import { DatePicker } from '@/components/molecules/DatePicker'
import { FormField } from '@/components/molecules/FormField'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { StatCard } from '@/components/molecules/StatCard'
import { EmptyState } from '@/components/molecules/EmptyState'
import { Tabs } from '@/components/molecules/Tabs'
import { DataTable } from '@/components/organisms/DataTable'
import { cn } from '@/lib/cn'
import { shortDate, today } from '@/lib/dates'
import { money } from '@/lib/money'
import { appConfig } from '@/config/app'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { listAbonos } from '@/modules/credits/creditsApi'
import { cents } from '@/modules/credits/types'
import { listSales } from '@/modules/sales/salesApi'
import { totals } from '@/modules/sales/types'
import { listClosings, saveClosing } from '../closingsApi'
import { result, type Closing } from '../types'
import { ClosingDetail } from './ClosingDetail'

export function CashPage() {
  const [date, setDate] = useState(today)
  const [view, setView] = useState<'count' | 'history'>('count')
  const [viewing, setViewing] = useState<Closing | null>(null)
  const sales = useQuery({ queryKey: ['sales', date, date], queryFn: () => listSales(date, date) })
  const abonos = useQuery({ queryKey: ['payments', date, date], queryFn: () => listAbonos(date, date) })
  const closings = useQuery({ queryKey: ['closings'], queryFn: listClosings })

  if (sales.isError || abonos.isError || closings.isError) return <Alert>No se pudo cargar la caja.</Alert>
  if (sales.isPending || abonos.isPending || closings.isPending) return <Loading />

  const sum = totals(sales.data, abonos.data)
  const credit = sales.data.filter((s) => !s.voided && s.payment === 'Fiado').reduce((total, s) => total + s.total, 0)
  const closing = closings.data.find((c) => c.date === date)
  // Se abre con lo que se dejó en el cierre anterior.
  const previous = closings.data.find((c) => c.date < date)?.left
  // Cuánto se llevaron y cuánto entró por QR en el mes elegido.
  const month = closings.data.filter((c) => c.date.startsWith(date.slice(0, 7)))
  const monthSum = (value: (c: Closing) => number) => cents(month.reduce((total, c) => total + value(c), 0))

  return (
    <div className="space-y-4">
      <HeroBanner
        {...(view === 'count'
          ? { label: 'Vendido', value: money(sum.total), caption: `${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}` }
          : { label: 'Te llevaste este mes', value: money(monthSum((c) => c.taken ?? 0)), caption: `QR ${money(monthSum((c) => c.qr))}` })}
        footer={
          <Tabs
            compact
            label="Caja"
            value={view}
            onChange={setView}
            tabs={[
              { value: 'count', label: 'Cierre', icon: 'dollar' },
              { value: 'history', label: 'Historial', icon: 'calendar' },
            ]}
          />
        }
      />

      {view === 'count' ? (
        <>
          <DatePicker value={date} onChange={setDate} />

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <StatCard label="Efectivo" value={money(sum.cash)} icon="dollar" color="accent" />
            <StatCard label="QR" value={money(sum.qr)} icon="qr" color="primaryDark" />
            <StatCard label="Fiado" value={money(credit)} icon="user" color="accentDark" />
          </div>

          {/* La clave reinicia el formulario al cambiar de día. */}
          <CashCount key={date} date={date} sum={sum} credit={credit} previous={previous} closing={closing} />
        </>
      ) : !closings.data.length ? (
        <EmptyState title="Sin cierres" icon="calendar" />
      ) : (
        <>
          <DataTable
            title="Cierres"
            rows={closings.data}
            rowKey={(c) => c.date}
            columns={[
              { header: 'Fecha', value: (c) => shortDate(c.date) },
              { header: 'Vendido', value: (c) => money(c.total) },
              { header: 'Efectivo', value: (c) => money(c.cash) },
              { header: 'QR', value: (c) => money(c.qr) },
              { header: 'Fiado', value: (c) => money(c.credit ?? 0) },
              { header: 'Abrió', value: (c) => money(c.opening) },
              { header: 'Gastos', value: (c) => money(c.out) },
              { header: 'En qué', value: (c) => c.note },
              { header: 'Contado', value: (c) => money(c.counted) },
              { header: 'Resultado', value: (c) => result(c.difference) },
              { header: 'Dejó', value: (c) => money(c.left ?? 0) },
              { header: 'Se llevó', value: (c) => money(c.taken ?? 0) },
              { header: 'Cerró', value: (c) => c.seller },
            ]}
            card={(c) => ({
              title: shortDate(c.date),
              icon: 'dollar',
              subtitle: `${c.seller} · ${result(c.difference)}`,
              value: money(c.taken ?? c.counted),
              stats: [
                { icon: 'bag', label: 'Se llevó', value: money(c.taken ?? 0) },
                { icon: 'qr', label: 'QR', value: money(c.qr) },
              ],
              details: [
                { icon: 'check', text: result(c.difference) },
                { icon: 'user', text: c.seller },
              ],
            })}
            cardHeader="Cierre"
            actions={(c) => [{ label: 'Ver', icon: 'eye', onClick: () => setViewing(c) }]}
            exportName="Cierres de caja"
            searchPlaceholder="Buscar cierre"
          />
        </>
      )}
      {viewing && <ClosingDetail closing={viewing} onClose={() => setViewing(null)} />}
    </div>
  )
}

interface CountProps {
  date: string
  sum: ReturnType<typeof totals>
  credit: number
  /** Lo que se dejó en el cierre anterior. */
  previous?: number
  closing?: Closing
}

function CashCount({ date, sum, credit, previous, closing }: CountProps) {
  const { user } = useAuth()
  const client = useQueryClient()
  const [fixing, setFixing] = useState(false)
  const [opening, setOpening] = useState(closing ? String(closing.opening) : previous !== undefined ? String(previous) : '')
  const [out, setOut] = useState(closing?.out ? String(closing.out) : '')
  const [note, setNote] = useState(closing?.note ?? '')
  const [spending, setSpending] = useState(!!closing?.out)
  const [counted, setCounted] = useState(closing ? String(closing.counted) : '')
  // Sin valor propio se sugiere dejar el monto fijo (o todo, si hay menos).
  const [keep, setKeep] = useState(closing?.left !== undefined ? String(closing.left) : null)
  const left = keep === null ? Math.min(appConfig.cashFloat, Number(counted)) : Number(keep)
  const taken = cents(Number(counted) - left)
  // Solo se escribe la primera vez, o cuando el super admin corrige un cierre.
  const locked = !fixing && previous !== undefined
  const expected = cents(Number(opening) + sum.cash - Number(out))
  const difference = cents(Number(counted) - expected)
  const save = useMutation({
    mutationFn: saveClosing,
    onSuccess: () => {
      toast.success('Caja cerrada')
      setFixing(false)
      return client.invalidateQueries({ queryKey: ['closings'] })
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (counted === '' || taken < 0) return
    save.mutate({
      date,
      opening: Number(opening),
      out: Number(out),
      note: note.trim(),
      expected,
      counted: Number(counted),
      difference,
      cash: sum.cash,
      qr: sum.qr,
      total: sum.total,
      credit,
      left,
      taken,
      seller: user?.name ?? '',
      sellerId: user?.id ?? '',
      createdAt: Date.now(),
    })
  }

  if (closing && !fixing)
    return (
      <Card title="Caja cerrada">
        <p className={cn('text-center text-3xl font-bold', closing.difference < 0 ? 'text-danger' : 'text-success')}>{result(closing.difference)}</p>
        <p className="mt-1 text-center text-sm text-muted">
          Contado {money(closing.counted)} · {closing.seller}
        </p>
        {closing.left !== undefined && (
          <p className="mt-2 text-center font-bold">
            Quedan {money(closing.left)} · Se llevó {money(closing.taken ?? 0)}
          </p>
        )}
        {/* Si después del corte hubo más movimiento, se nota. */}
        {cents(closing.cash) !== cents(sum.cash) && <Alert>Hubo cobros después del corte.</Alert>}
        {user?.role === 'superadmin' && (
          <Button variant="secondary" className="mt-3 w-full" onClick={() => setFixing(true)}>
            Corregir
          </Button>
        )}
      </Card>
    )

  return (
    <Card title="Cerrar caja">
      <form onSubmit={submit} className="space-y-4">
        {/* Es lo que quedó del cierre anterior: no se cambia, así un faltante no se puede tapar. */}
        <FormField label={locked ? 'Quedó del último cierre (Bs)' : 'Con cuánto se abrió (Bs)'}>
          {(field) => <Input {...field} only="decimal" maxLength={9} readOnly={locked} value={opening} onChange={(e) => setOpening(e.target.value)} />}
        </FormField>
        {spending ? (
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Gasté (Bs)">
              {(field) => <Input {...field} autoFocus={!out} only="decimal" maxLength={9} value={out} onChange={(e) => setOut(e.target.value)} />}
            </FormField>
            <FormField label="¿En qué?">{(field) => <Input {...field} maxLength={120} value={note} onChange={(e) => setNote(e.target.value)} />}</FormField>
          </div>
        ) : (
          <Button variant="secondary" className="w-full" onClick={() => setSpending(true)}>
            Saqué plata para un gasto
          </Button>
        )}
        <div className="space-y-1 rounded-control bg-primary-soft p-3">
          {/* De dónde sale la cifra, para que se entienda. */}
          <p className="flex justify-between text-sm">
            <span>Con lo que se abrió</span>
            <span>{money(Number(opening))}</span>
          </p>
          <p className="flex justify-between text-sm">
            <span>+ Cobrado en efectivo</span>
            <span>{money(sum.cash)}</span>
          </p>
          {Number(out) > 0 && (
            <p className="flex justify-between text-sm">
              <span>− Gastos</span>
              <span>{money(Number(out))}</span>
            </p>
          )}
          <p className="flex items-center justify-between border-t border-primary/20 pt-1 font-bold">
            <span>Debe haber</span>
            <span className="text-2xl text-primary">{money(expected)}</span>
          </p>
        </div>
        <FormField label="Efectivo contado (Bs)" required>
          {(field) => <Input {...field} only="decimal" maxLength={9} className={cn(field.className, 'text-center text-2xl! font-bold')} value={counted} onChange={(e) => setCounted(e.target.value)} />}
        </FormField>
        {counted !== '' && <p className={cn('text-center text-xl font-bold', difference < 0 ? 'text-danger' : 'text-success')}>{result(difference)}</p>}
        {counted !== '' && (
          <>
            <FormField label="Dejar en caja (Bs)" error={taken < 0 ? 'Es más de lo que contaste' : undefined}>
              {(field) => <Input {...field} only="decimal" maxLength={9} value={keep ?? String(left)} onFocus={(e) => e.target.select()} onChange={(e) => setKeep(e.target.value)} />}
            </FormField>
            <p className="flex items-center justify-between rounded-control bg-primary-soft p-3 font-bold">
              <span>Te llevas</span>
              <span className="text-2xl text-primary">{money(Math.max(taken, 0))}</span>
            </p>
          </>
        )}
        {save.isError && <Alert>{save.error.message}</Alert>}
        <Button type="submit" className="w-full py-3" disabled={counted === '' || taken < 0 || save.isPending}>
          Cerrar caja
        </Button>
      </form>
    </Card>
  )
}
