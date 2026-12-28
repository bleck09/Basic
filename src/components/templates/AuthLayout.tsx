import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { Logo } from '@/components/atoms/Logo'
import { useAuth } from '@/modules/auth/useAuth'

export function AuthLayout() {
  const { user } = useAuth()
  const from = (useLocation().state as { from?: string } | null)?.from
  // Con sesión iniciada se va al panel (solo se aceptan rutas internas).
  if (user) return <Navigate to={from?.startsWith('/app') ? from : '/app'} replace />

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <Link to="/">
        <Logo />
      </Link>
      <div className="w-full max-w-sm rounded-card border border-border bg-surface p-6 shadow-sm">
        <Outlet />
      </div>
    </main>
  )
}
