import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { Icon } from '@/components/atoms/Icon'
import { InstallButton } from '@/components/molecules/InstallButton'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { useAuth } from '@/modules/auth/useAuth'

const actionStyle = 'rounded-full border border-on-primary/50 bg-on-primary/15 px-8 py-2.5 text-sm font-bold uppercase transition hover:bg-on-primary/25'

/** Panel de color con el logo. */
function Welcome({ title, to, action, className }: { title: string; to?: string; action?: string; className?: string }) {
  return (
    <div className={cn('relative flex flex-col items-center justify-center gap-4 overflow-hidden bg-linear-to-br from-primary to-accent p-6 text-center text-on-primary', className)}>
      <span aria-hidden className="absolute -top-12 -left-12 size-40 rounded-full bg-on-primary/10" />
      <span aria-hidden className="absolute -right-10 -bottom-16 size-48 rounded-full bg-on-primary/10" />
      <img src={appConfig.logo} alt="" className="relative size-16 rounded-card shadow-xl ring-4 ring-on-primary/30 md:size-24" />
      <div className="relative">
        <p className="text-2xl font-bold md:text-3xl">{title}</p>
        <p className="text-sm font-semibold tracking-widest uppercase opacity-90">{appConfig.name}</p>
      </div>
      {to && (
        <Link to={to} className={cn('relative', actionStyle)}>
          {action}
        </Link>
      )}
    </div>
  )
}

export function AuthLayout() {
  const { user } = useAuth()
  const { pathname, state } = useLocation()
  const from = (state as { from?: string } | null)?.from
  // Con sesión iniciada se va al panel (solo se aceptan rutas internas).
  if (user) return <Navigate to={from?.startsWith('/app') ? from : '/app'} replace />

  const registering = pathname === '/registro'
  const panel = registering
    ? { title: '¡Bienvenido!', to: '/login', action: 'Ingresar' }
    : { title: '¡Hola!', to: '/registro', action: 'Registrarme' }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-4 pt-18">
      <span aria-hidden className="absolute -top-32 -right-24 size-96 rounded-full bg-primary/15 blur-3xl" />
      <span aria-hidden className="absolute -bottom-32 -left-24 size-96 rounded-full bg-accent/15 blur-3xl" />
      <Link to="/" className="absolute top-4 left-4 flex items-center gap-1 rounded-full bg-primary py-2 pr-4 pl-3 text-sm font-bold text-on-primary shadow-lg hover:bg-primary-hover">
        <Icon name="prev" /> Inicio
      </Link>

      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-surface shadow-2xl md:max-w-3xl">
        {/* Celular: en el ingreso el logo va arriba. */}
        {!registering && <Welcome title="¡Hola!" className="rounded-b-3xl md:hidden" />}
        <div className={cn('flex flex-col justify-center p-6 max-md:pb-4 md:min-h-136 md:w-1/2 md:p-10', registering && 'md:ml-auto')}>
          <Outlet />
        </div>
        {/* Sin color: arriba ya está el panel, aquí basta un botón con borde. */}
        <Link to={panel.to} className="mx-6 mb-6 block rounded-full border border-border py-3 text-center text-sm text-muted transition hover:bg-bg md:hidden">
          {registering ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'} <span className="font-bold text-primary">{registering ? 'Ingresa' : 'Regístrate'}</span>
        </Link>
        {/* En computadora el panel se desliza de un lado al otro. */}
        <div className={cn('absolute inset-y-0 left-0 hidden w-1/2 transition-transform duration-500 ease-in-out md:block', !registering && 'translate-x-full')}>
          <Welcome {...panel} className={cn('h-full transition-all duration-500', registering ? 'rounded-r-[5rem]' : 'rounded-l-[5rem]')} />
        </div>
      </div>
      <InstallButton className="relative mt-4 w-full max-w-sm" />
    </main>
  )
}
