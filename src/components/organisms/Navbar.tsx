import { Button } from '@/components/atoms/Button'
import { roles } from '@/config/permissions'
import { useAuth } from '@/modules/auth/useAuth'

export function Navbar() {
  const { user, logout } = useAuth()
  return (
    <header className="flex items-center justify-end gap-4 border-b border-border bg-surface px-6 py-3">
      <span className="text-sm text-muted">
        {user?.name} · {user && roles[user.role]}
      </span>
      <Button variant="secondary" onClick={logout}>
        Salir
      </Button>
    </header>
  )
}
