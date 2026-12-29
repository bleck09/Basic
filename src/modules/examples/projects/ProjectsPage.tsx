// EJEMPLO de pantalla con tarjetas también en celular. Para poner foto, añade "image" en la tarjeta.
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { FROM_LIST } from '@/app/router/useAppHistory'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { DataTable } from '@/components/organisms/DataTable'
import { Modal } from '@/components/organisms/Modal'
import { toast } from '@/lib/toast'
import { progressOf, projects } from './data'

export function ProjectsPage() {
  const navigate = useNavigate()
  const [list, setList] = useState(() => [...projects])
  const [draft, setDraft] = useState<{ name: string; city: string } | null>(null)

  const create = (event: FormEvent) => {
    event.preventDefault()
    const name = draft?.name.trim()
    const city = draft?.city.trim()
    if (!name || !city) return toast.error('Completa nombre y ciudad')
    if (list.some((p) => p.name === name)) return toast.error('Ese proyecto ya existe')
    const today = new Date().toISOString().slice(0, 10)
    projects.unshift({ id: crypto.randomUUID(), name, city, start: today, end: today, budget: 0, team: [], tasks: [] })
    setList([...projects])
    setDraft(null)
    toast.success('Proyecto creado')
  }

  return (
    <div className="space-y-4">
      <HeroBanner label="Resumen general" value={list.length} caption="Proyectos">
        <Button variant="secondary" onClick={() => setDraft({ name: '', city: '' })}>
          Nuevo proyecto
        </Button>
      </HeroBanner>

      <DataTable
        title="Proyectos"
        rows={list}
        rowKey={(p) => p.name}
        mobile="cards"
        cardHeader="Proyecto"
        columns={[
          { header: 'Ciudad', value: (p) => p.city },
          { header: 'Tareas', value: (p) => String(p.tasks.length) },
          { header: 'Avance', value: (p) => `${progressOf(p)}%` },
        ]}
        card={(p) => ({
          title: p.name,
          tags: [
            <Badge key="city" solid>
              {p.city}
            </Badge>,
          ],
          stats: [
            { icon: 'file', label: 'Tareas', value: String(p.tasks.length) },
            { icon: 'trend', label: 'Avance', value: `${progressOf(p)}%` },
          ],
          progress: progressOf(p),
          people: p.team,
        })}
        actions={(p) => [{ label: 'Ver', icon: 'eye', onClick: () => navigate(p.id, FROM_LIST) }]}
        searchPlaceholder="Buscar proyecto"
      />

      {draft && (
        <Modal title="Nuevo proyecto" icon="folder" onClose={() => setDraft(null)}>
          <form onSubmit={create} className="space-y-4">
            <FormField label="Nombre">{(field) => <Input {...field} maxLength={60} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />}</FormField>
            <FormField label="Ciudad">
              {(field) => <Input {...field} only="letters" maxLength={40} value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />}
            </FormField>
            <Button type="submit" className="w-full">
              Crear
            </Button>
          </form>
        </Modal>
      )}
    </div>
  )
}
