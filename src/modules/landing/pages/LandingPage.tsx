import { Link } from 'react-router'
import { buttonStyles } from '@/components/atoms/buttonStyles'
import { appConfig } from '@/config/app'

const features = [
  { title: 'Modular', text: 'Cada módulo tiene sus páginas, rutas y 404.' },
  { title: 'Un solo estilo', text: 'Colores y letra se cambian en un solo archivo.' },
  { title: 'Con permisos', text: 'Rutas protegidas según el rol del usuario.' },
]

export function LandingPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-12 px-6 py-20 text-center">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold md:text-5xl">{appConfig.tagline}</h1>
        <p className="text-muted">Componentes propios, estructura ordenada y lista para crecer.</p>
        <Link to="/login" className={buttonStyles()}>
          Ingresar
        </Link>
      </section>
      <section className="grid gap-4 text-left md:grid-cols-3">
        {features.map((f) => (
          <article key={f.title} className="rounded-card border border-border bg-surface p-5">
            <h2 className="font-semibold">{f.title}</h2>
            <p className="mt-1 text-sm text-muted">{f.text}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
