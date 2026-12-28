import type { Permission } from './permissions'

export interface MenuItem {
  label: string
  to: string
  permission: Permission
  end?: boolean
}

export const menu: MenuItem[] = [
  { label: 'Dashboard', to: '/app', permission: 'dashboard.view', end: true },
  { label: 'Usuarios', to: '/app/users', permission: 'users.view' },
  { label: 'Componentes', to: '/app/ui', permission: 'catalog.view' },
  { label: 'Roles y permisos', to: '/app/roles', permission: 'roles.view' },
]
