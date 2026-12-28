import { Link, Outlet } from 'react-router'
import { buttonStyles } from '@/components/atoms/buttonStyles'
import { Logo } from '@/components/atoms/Logo'
import { useAuth } from '@/modules/auth/useAuth'

export function PublicLayout() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-border bg-surface px-6 py-3">
        <Link to="/">
          <Logo />
        </Link>
        <Link to={user ? '/app' : '/login'} className={buttonStyles()}>
          {user ? 'Ir al panel' : 'Ingresar'}
        </Link>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
