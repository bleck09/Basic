// EJEMPLO de pantalla con tarjetas también en celular. Para poner foto, añade "image" en la tarjeta.
import { useState, type FormEvent } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { DetailList } from '@/components/molecules/DetailList'
import { FormField } from '@/components/molecules/FormField'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { DataTable } from '@/components/organisms/DataTable'
import { Modal } from '@/components/organisms/Modal'
import { toast } from '@/lib/toast'

const sample = [
  { name: 'Clínica Central', city: 'La Paz', tasks: 24, progress: 80, team: ['Sara Super', 'Andrés Admin', 'Luis'] },
  { name: 'Tienda Norte', city: 'El Alto', tasks: 12, progress: 45, team: ['Carla', 'Diego'] },
  { name: 'Almacén Sur', city: 'Cochabamba', tasks: 8, progress: 20, team: ['Elena'] },
]

type Project = (typeof sample)[number]

export function ProjectsPage() {
  const [selected, setSelected] = useState<Project | null>(null)
  // En memoria: en un sistema real se guardan en la base de datos.
  const [projects, setProjects] = useState(sample)
  const [draft, setDraft] = useState<{ name: string; city: string } | null>(null)

  const create = (event: FormEvent) => {
    event.preventDefault()
    const name = draft?.name.trim()
    const city = draft?.city.trim()
    if (!name || !city) return toast.error('Completa nombre y ciudad')
    if (projects.some((p) => p.name === name)) return toast.error('Ese proyecto ya existe')
    setProjects([{ name, city, tasks: 0, progress: 0, team: [] }, ...projects])
    setDraft(null)
    toast.success('Proyecto creado')
  }

  return (
    <div className="space-y-4">
      <HeroBanner label="Resumen general" value={projects.length} caption="Proyectos">
        <Button variant="secondary" onClick={() => setDraft({ name: '', city: '' })}>
          Nuevo proyecto
        </Button>
      </HeroBanner>

      <DataTable
        title="Proyectos"
        rows={projects}
        rowKey={(p) => p.name}
        mobile="cards"
        cardHeader="Proyecto"
        columns={[
          { header: 'Ciudad', value: (p) => p.city },
          { header: 'Tareas', value: (p) => String(p.tasks) },
          { header: 'Avance', value: (p) => `${p.progress}%` },
        ]}
        card={(p) => ({
          title: p.name,
          tags: [
            <Badge key="city" solid>
              {p.city}
            </Badge>,
          ],
          stats: [
            { icon: 'file', label: 'Tareas', value: String(p.tasks) },
            { icon: 'trend', label: 'Avance', value: `${p.progress}%` },
          ],
          progress: p.progress,
          people: p.team.map((name) => ({ name })),
        })}
        actions={(p) => [{ label: 'Ver', icon: 'eye', onClick: () => setSelected(p) }]}
        searchPlaceholder="Buscar proyecto"
      />

      {selected && (
        <Modal title={selected.name} icon="folder" onClose={() => setSelected(null)}>
          <DetailList
            items={[
              { icon: 'pin', label: 'Ciudad', value: selected.city },
              { icon: 'file', label: 'Tareas', value: String(selected.tasks) },
              { icon: 'trend', label: 'Avance', value: `${selected.progress}%` },
            ]}
          />
        </Modal>
      )}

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
