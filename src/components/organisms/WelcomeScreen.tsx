import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'

/** Pantalla global al abrir y al entrar: primero carga o verifica y luego saluda. */
export function WelcomeScreen({ name, opening }: { name?: string; /** Recién abierta: sigue a la de index.html sin parpadear. */ opening?: boolean }) {
  return (
    <div role="status" aria-label={opening ? 'Cargando' : undefined} className={cn(!opening && 'welcome', 'fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-hidden bg-linear-to-br from-primary to-accent p-6 text-center text-on-primary')}>
      <span aria-hidden className="absolute -top-20 -left-20 size-72 rounded-full bg-on-primary/10" />
      <span aria-hidden className="absolute -right-24 -bottom-24 size-96 rounded-full bg-on-primary/10" />
      <img src={appConfig.fullLogo} alt={appConfig.name} className="relative w-full max-w-80 drop-shadow-xl" />
      {!name && <span aria-hidden className="relative size-12 animate-spin rounded-full border-4 border-on-primary/25 border-t-on-primary" />}
      {name ? (
        <div key="hello" className="welcome-text relative">
          <p className="text-3xl font-bold">¡Hola, {name}!</p>
          <p className="mt-1 opacity-90">Te damos la bienvenida</p>
        </div>
      ) : (
        !opening && <p className="relative font-semibold">Verificando tus datos…</p>
      )}
    </div>
  )
}
