import { appConfig } from '@/config/app'

/** Pantalla global al entrar: primero verifica los datos y luego saluda. */
export function WelcomeScreen({ name }: { name?: string }) {
  return (
    <div role="status" className="welcome fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-hidden bg-linear-to-br from-primary to-accent p-6 text-center text-on-primary">
      <span aria-hidden className="absolute -top-20 -left-20 size-72 rounded-full bg-on-primary/10" />
      <span aria-hidden className="absolute -right-24 -bottom-24 size-96 rounded-full bg-on-primary/10" />
      <div className="relative grid size-32 place-items-center">
        <span aria-hidden className={name ? 'absolute inset-0 rounded-full border-4 border-on-primary' : 'absolute inset-0 animate-spin rounded-full border-4 border-on-primary/25 border-t-on-primary'} />
        <img src={appConfig.logo} alt="" className="size-20 rounded-card shadow-2xl ring-4 ring-on-primary/30" />
      </div>
      {name ? (
        <div key="hello" className="welcome-text relative">
          <p className="text-3xl font-bold">¡Hola, {name}!</p>
          <p className="mt-1 opacity-90">Te damos la bienvenida</p>
        </div>
      ) : (
        <p className="relative font-semibold">Verificando tus datos…</p>
      )}
    </div>
  )
}
