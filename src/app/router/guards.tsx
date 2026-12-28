import { Navigate, Outlet, useLocation } from 'react-router'
import { StatusPage } from '@/components/organisms/StatusPage'
import { can, type Permission } from '@/config/permissions'
import { useAuth } from '@/modules/auth/useAuth'

export function RequireAuth() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: pathname }} />
}

export function RequirePermission({ permission }: { permission: Permission }) {
  const { user } = useAuth()
  if (can(user?.role, permission)) return <Outlet />
  return <StatusPage code="403" title="Sin acceso" message="Tu rol no permite entrar aquí." backTo="/app" backLabel="Volver al panel" />
}
