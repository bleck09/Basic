import { Link } from 'react-router'
import { buttonStyles } from '@/components/atoms/buttonStyles'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'

export function ExamplePage({ title, icon }: { title: string; icon: Parameters<typeof EmptyState>[0]['icon'] }) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <HeroBanner label="Módulo de ejemplo" value={title} />
      <EmptyState fill title="En construcción" icon={icon}>
        <Link to="/app" className={buttonStyles()}>
          Volver al inicio
        </Link>
      </EmptyState>
    </div>
  )
}
