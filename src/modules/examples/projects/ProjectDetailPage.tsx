// EJEMPLO de ficha con cabecera y pestañas.
import { Navigate, useParams, useSearchParams } from 'react-router'
import { useBackTo } from '@/app/router/useAppHistory'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Card } from '@/components/molecules/Card'
import { DetailList } from '@/components/molecules/DetailList'
import { EmptyState } from '@/components/molecules/EmptyState'
import { StatCard } from '@/components/molecules/StatCard'
import { Tabs, type Tab } from '@/components/molecules/Tabs'
import { DetailHeader } from '@/components/organisms/DetailHeader'
import { progressOf, projects, shortDate, type Project } from './data'

type View = 'resumen' | 'tareas' | 'calendario' | 'equipo' | 'datos'

const tabs: Tab<View>[] = [
  { value: 'resumen', label: 'Resumen', icon: 'chart' },
  { value: 'tareas', label: 'Tareas', icon: 'list' },
  { value: 'calendario', label: 'Calendario', icon: 'calendar' },
  { value: 'equipo', label: 'Equipo', icon: 'users' },
  { value: 'datos', label: 'Datos', icon: 'file' },
]

const money = (n: number) => `Bs ${n.toLocaleString('es-BO')}`

function Progress({ value }: { value: number }) {
  return (
    <div role="progressbar" aria-label="Avance" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-primary-soft">
      <div className="h-full rounded-full bg-linear-to-r from-primary to-accent" style={{ width: `${value}%` }} />
    </div>
  )
}

function Summary({ project }: { project: Project }) {
  const pending = project.tasks.filter((t) => !t.done)
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard label="Hechas" value={project.tasks.length - pending.length} icon="check" color="accent" />
        <StatCard label="Pendientes" value={pending.length} icon="list" />
        <StatCard label="Equipo" value={project.team.length} icon="users" color="primaryDark" />
      </div>
      <Card title="Avance">
        <Progress value={progressOf(project)} />
        <p className="text-sm font-semibold text-muted">{pending[0] ? `Sigue: ${pending[0].title} · ${shortDate(pending[0].date)}` : 'Sin tareas pendientes'}</p>
      </Card>
    </div>
  )
}

function Tasks({ project }: { project: Project }) {
  if (!project.tasks.length) return <EmptyState title="Sin tareas" icon="list" />
  return (
    <ul className="space-y-2">
      {project.tasks.map((t) => (
        <li key={t.title} className="flex items-center gap-3 rounded-card border border-border bg-surface p-3">
          <Avatar name={t.owner} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{t.title}</p>
            <p className="truncate text-xs text-muted">{t.owner}</p>
          </div>
          <Badge tone={t.done ? 'success' : 'muted'}>{t.done ? 'Hecha' : 'Pendiente'}</Badge>
        </li>
      ))}
    </ul>
  )
}

function Schedule({ project }: { project: Project }) {
  if (!project.tasks.length) return <EmptyState title="Sin fechas" icon="calendar" />
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {[...project.tasks]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((t) => {
          const date = new Date(`${t.date}T00:00:00`)
          return (
            <li key={t.title} className="flex items-center gap-3 rounded-card border border-border bg-surface p-3">
              <p className={`flex size-14 shrink-0 flex-col items-center justify-center rounded-control ${t.done ? 'bg-primary-soft text-primary' : 'bg-primary text-on-primary'}`}>
                <span className="text-lg leading-none font-bold">{date.getDate()}</span>
                <span className="text-xs font-semibold uppercase">{date.toLocaleDateString('es', { month: 'short' })}</span>
              </p>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{t.title}</p>
                <p className="text-xs text-muted">{date.getFullYear()}</p>
              </div>
            </li>
          )
        })}
    </ol>
  )
}

function Team({ project }: { project: Project }) {
  if (!project.team.length) return <EmptyState title="Sin equipo" icon="users" />
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {project.team.map((person) => (
        <li key={person.name} className="flex flex-col items-center gap-2 rounded-card border border-border bg-surface p-4 text-center">
          <Avatar name={person.name} size="lg" />
          <p className="font-bold">{person.name}</p>
          <Badge>{person.role}</Badge>
        </li>
      ))}
    </ul>
  )
}

export function ProjectDetailPage() {
  const { id } = useParams()
  const back = useBackTo('/app/proyectos')
  // La pestaña va en la dirección: al recargar o compartir se mantiene.
  const [params, setParams] = useSearchParams()
  const project = projects.find((p) => p.id === id)
  if (!project) return <Navigate to="/app/proyectos" replace />

  const view = tabs.find((t) => t.value === params.get('ver'))?.value ?? 'resumen'
  const progress = progressOf(project)

  return (
    <div className="space-y-4">
      <DetailHeader
        title={project.name}
        subtitle={`${project.city} · termina ${shortDate(project.end)}`}
        status={progress === 100 ? { label: 'Terminado', tone: 'success' } : { label: 'En curso' }}
        people={project.team}
        stats={[
          { label: 'Avance', value: `${progress}%` },
          { label: 'Tareas', value: String(project.tasks.length) },
          { label: 'Monto', value: money(project.budget) },
        ]}
        back={{ label: 'Proyectos', onClick: back }}
      >
        <Tabs label="Secciones del proyecto" tabs={tabs} value={view} onChange={(ver) => setParams({ ver }, { replace: true })} />
      </DetailHeader>

      <div role="tabpanel" aria-label={tabs.find((t) => t.value === view)?.label}>
        {view === 'resumen' && <Summary project={project} />}
        {view === 'tareas' && <Tasks project={project} />}
        {view === 'calendario' && <Schedule project={project} />}
        {view === 'equipo' && <Team project={project} />}
        {view === 'datos' && (
          <DetailList
            items={[
              { icon: 'pin', label: 'Ciudad', value: project.city },
              { icon: 'calendar', label: 'Inicio', value: shortDate(project.start) },
              { icon: 'calendar', label: 'Fin', value: shortDate(project.end) },
              { icon: 'dollar', label: 'Monto', value: money(project.budget) },
            ]}
          />
        )}
      </div>
    </div>
  )
}
