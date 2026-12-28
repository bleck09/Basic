// EJEMPLO: datos inventados y en memoria; en un sistema real salen de la base de datos.
export interface Project {
  id: string
  name: string
  city: string
  start: string
  end: string
  budget: number
  team: { name: string; role: string }[]
  tasks: { title: string; owner: string; date: string; done: boolean }[]
}

const task = (title: string, owner: string, date: string, done = false) => ({ title, owner, date, done })

export const projects: Project[] = [
  {
    id: 'clinica-central',
    name: 'Clínica Central',
    city: 'La Paz',
    start: '2026-10-05',
    end: '2027-02-26',
    budget: 48000,
    team: [
      { name: 'Sara Super', role: 'Responsable' },
      { name: 'Andrés Admin', role: 'Coordinador' },
      { name: 'Luis Rojas', role: 'Técnico' },
    ],
    tasks: [
      task('Levantamiento inicial', 'Sara Super', '2026-10-12', true),
      task('Diseño de pantallas', 'Andrés Admin', '2026-11-03', true),
      task('Cargar inventario', 'Luis Rojas', '2026-12-04', true),
      task('Capacitación', 'Andrés Admin', '2027-01-15'),
      task('Entrega final', 'Sara Super', '2027-02-26'),
    ],
  },
  {
    id: 'tienda-norte',
    name: 'Tienda Norte',
    city: 'El Alto',
    start: '2026-11-02',
    end: '2027-03-19',
    budget: 21500,
    team: [
      { name: 'Carla Méndez', role: 'Responsable' },
      { name: 'Diego Paz', role: 'Técnico' },
    ],
    tasks: [
      task('Visita al local', 'Carla Méndez', '2026-11-09', true),
      task('Registrar productos', 'Diego Paz', '2027-01-08'),
      task('Entrega final', 'Carla Méndez', '2027-03-19'),
    ],
  },
  {
    id: 'almacen-sur',
    name: 'Almacén Sur',
    city: 'Cochabamba',
    start: '2026-12-07',
    end: '2027-04-30',
    budget: 15800,
    team: [{ name: 'Elena Vargas', role: 'Responsable' }],
    tasks: [task('Reunión de inicio', 'Elena Vargas', '2026-12-10', true), task('Conteo de almacén', 'Elena Vargas', '2027-01-22'), task('Entrega final', 'Elena Vargas', '2027-04-30')],
  },
]

export const progressOf = (p: Project) => (p.tasks.length ? Math.round((p.tasks.filter((t) => t.done).length / p.tasks.length) * 100) : 0)

export const shortDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })
