import type { IconName } from '@/components/atoms/Icon'
import { examples } from '@/modules/examples/menu'
import { codeRecovery } from '@/modules/recovery/recoveryApi'
import { appConfig } from './app'
import { can, type Permission, type Role } from './permissions'

export interface MenuItem {
  label: string
  /** Nombre corto para el celular. */
  short?: string
  to: string
  icon: IconName
  section: string
  permission: Permission
  end?: boolean
  /** Número de avisos pendientes. */
  badge?: number
  /** Si tiene hijos, se despliega como acordeón. */
  children?: { label: string; to: string }[]
}

const example = (item: MenuItem) => (appConfig.showExamples ? [item] : [])

export const menu: MenuItem[] = [
  { section: 'Principal', label: 'Dashboard', short: 'Inicio', to: '/app', icon: 'chart', permission: 'dashboard.view', end: true },
  ...example(examples.projects),
  ...example(examples.alerts),
  ...example(examples.sales),
  ...example(examples.inventory),
  ...example(examples.reports),
  { section: 'Administración', label: 'Usuarios', to: '/app/users', icon: 'users', permission: 'users.view' },
  // Solicitudes de código: solo si la recuperación está activada y hay servidor.
  ...(appConfig.passwordRecovery && codeRecovery
    ? [{ section: 'Administración', label: 'Solicitudes', to: '/app/solicitudes', icon: 'key', permission: 'resets.manage' } satisfies MenuItem]
    : []),
  ...example(examples.branches),
  { section: 'Administración', label: 'Componentes', short: 'Diseño', to: '/app/ui', icon: 'grid', permission: 'catalog.view' },
  { section: 'Administración', label: 'Roles y permisos', short: 'Roles', to: '/app/roles', icon: 'shield', permission: 'roles.view' },
  { section: 'Cuenta', label: 'Mi perfil', short: 'Perfil', to: '/app/perfil', icon: 'user', permission: 'dashboard.view' },
]

export const menuFor = (role: Role | undefined) => menu.filter((item) => can(role, item.permission))

/** Página actual del menú, con su grupo si es un hijo. */
export function findPage(pathname: string) {
  const pages = menu.flatMap((item) => [
    { ...item, parent: undefined as string | undefined },
    ...(item.children ?? []).map((child) => ({ ...item, ...child, parent: item.label })),
  ])
  // La ruta más larga que coincide es la más específica.
  return pages.sort((a, b) => b.to.length - a.to.length).find((p) => pathname === p.to || pathname.startsWith(`${p.to}/`))
}
