import { useQuery } from '@tanstack/react-query'
import { Navigate, useParams } from 'react-router'
import { useBackTo } from '@/app/router/useAppHistory'
import { Alert } from '@/components/atoms/Alert'
import { Card } from '@/components/molecules/Card'
import { Loading } from '@/components/molecules/Loading'
import { PageHeader } from '@/components/molecules/PageHeader'
import { StatCard } from '@/components/molecules/StatCard'
import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import { listClosings } from '../closingsApi'
import { CashMath, CashResult, CashSplit } from './CashSummary'

const HISTORY = '/app/caja?ver=historial'

/** Todo lo de un cierre de caja. */
export function ClosingPage() {
  const { date } = useParams()
  const back = useBackTo(HISTORY)
  const closings = useQuery({ queryKey: ['closings'], queryFn: listClosings })

  if (closings.isError) return <Alert>No se pudo cargar el cierre.</Alert>
  if (closings.isPending) return <Loading />
  const c = closings.data.find((x) => x.date === date)
  if (!c) return <Navigate to={HISTORY} replace />

  const hour = new Date(c.createdAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="space-y-4">
      <PageHeader title={shortDate(c.date)} subtitle={`Cerró ${c.seller} · ${hour}`} onBack={back} />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card title="La caja">
          <CashMath opening={c.opening} cash={c.cash} out={c.out} note={c.note} expected={c.expected} />
          <CashResult counted={c.counted} difference={c.difference} />
          {c.left !== undefined && <CashSplit left={c.left} taken={c.taken ?? 0} />}
        </Card>
        <Card title="Lo vendido">
          <p className="flex items-baseline justify-between border-b border-border pb-3 text-3xl font-bold text-primary">
            <span className="text-sm tracking-wide uppercase">Total</span>
            {money(c.total)}
          </p>
          <div className="space-y-2">
            <StatCard label="Efectivo" value={money(c.cash)} icon="dollar" color="accent" />
            <StatCard label="QR" value={money(c.qr)} icon="qr" color="primaryDark" />
            {c.credit !== undefined && <StatCard label="Fiado" value={money(c.credit)} icon="user" color="accentDark" />}
          </div>
        </Card>
      </div>
    </div>
  )
}
