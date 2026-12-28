import type { IconName } from '@/components/atoms/Icon'
import type { Permission } from './permissions'

export interface MenuItem {
  label: string
  /** Nombre corto para la barra del celular. */
  short?: string
  to: string
  icon: IconName
  section: string
  permission: Permission
  end?: boolean
}

export const menu: MenuItem[] = [
  { section: 'Administración', label: 'Dashboard', short: 'Inicio', to: '/app', icon: 'chart', permission: 'dashboard.view', end: true },
  { section: 'Administración', label: 'Usuarios', to: '/app/users', icon: 'users', permission: 'users.view' },
  { section: 'Administración', label: 'Componentes', short: 'Diseño', to: '/app/ui', icon: 'grid', permission: 'catalog.view' },
  { section: 'Administración', label: 'Roles y permisos', short: 'Roles', to: '/app/roles', icon: 'shield', permission: 'roles.view' },
  { section: 'Cuenta', label: 'Mi perfil', short: 'Perfil', to: '/app/perfil', icon: 'user', permission: 'dashboard.view' },
]
