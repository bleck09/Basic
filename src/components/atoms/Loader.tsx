import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'

/** Cargando global: el logo del sistema con un aro que gira. `full` ocupa toda la pantalla. */
export function Loader({ full = false }: { full?: boolean }) {
  return (
    <div role="status" aria-label="Cargando" className={cn('flex items-center justify-center p-6', full && 'min-h-screen')}>
      <div className="relative grid size-24 place-items-center">
        <span aria-hidden className="absolute inset-0 animate-spin rounded-full border-4 border-primary/15 border-t-primary" />
        <img src={appConfig.logo} alt="" className="size-12 animate-pulse rounded-card" />
      </div>
    </div>
  )
}
