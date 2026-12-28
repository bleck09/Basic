import type { IconName } from '@/components/atoms/Icon'
import type { Permission } from './permissions'

export interface MenuItem {
  label: string
  to: string
  icon: IconName
  section: string
  permission: Permission
  end?: boolean
}

export const menu: MenuItem[] = [
  { section: 'Administración', label: 'Dashboard', to: '/app', icon: 'chart', permission: 'dashboard.view', end: true },
  { section: 'Administración', label: 'Usuarios', to: '/app/users', icon: 'users', permission: 'users.view' },
  { section: 'Administración', label: 'Componentes', to: '/app/ui', icon: 'grid', permission: 'catalog.view' },
  { section: 'Administración', label: 'Roles y permisos', to: '/app/roles', icon: 'shield', permission: 'roles.view' },
  { section: 'Cuenta', label: 'Mi perfil', to: '/app/perfil', icon: 'user', permission: 'dashboard.view' },
]
