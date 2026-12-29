import { appConfig } from '@/config/app'

/** Pantalla global al entrar: primero verifica los datos y luego saluda. */
export function WelcomeScreen({ name }: { name?: string }) {
  return (
    <div role="status" className="welcome fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-hidden bg-linear-to-br from-primary to-accent p-6 text-center text-on-primary">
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
        <p className="relative font-semibold">Verificando tus datos…</p>
      )}
    </div>
  )
}
