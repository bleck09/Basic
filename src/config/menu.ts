import type { IconName } from '@/components/atoms/Icon'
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
  /** Lugar en la barra del celular; las que no tienen van al final o en "Más". */
  bar?: number
  /** Acción principal: botón redondo en el centro de la barra. */
  main?: boolean
  /** Si tiene hijos, se despliega como acordeón. */
  children?: { label: string; to: string }[]
}

export const menu: MenuItem[] = [
  { section: 'Principal', label: 'Dashboard', short: 'Inicio', to: '/app', icon: 'chart', permission: 'dashboard.view', end: true, bar: 1 },
  { section: 'Principal', label: 'Vender', to: '/app/vender', icon: 'cart', permission: 'sales.manage', bar: 3, main: true },
  { section: 'Principal', label: 'Ventas', to: '/app/ventas', icon: 'file', permission: 'sales.manage', bar: 4 },
  { section: 'Principal', label: 'Reservas', to: '/app/reservas', icon: 'calendar', permission: 'sales.manage' },
  { section: 'Principal', label: 'Caja', to: '/app/caja', icon: 'dollar', permission: 'sales.manage' },
  { section: 'Principal', label: 'Reportes', to: '/app/reportes', icon: 'trend', permission: 'sales.manage' },
  { section: 'Gestión', label: 'Productos', to: '/app/productos', icon: 'box', permission: 'products.view', bar: 2 },
  { section: 'Gestión', label: 'Categorías', to: '/app/categorias', icon: 'grid', permission: 'products.manage' },
  { section: 'Gestión', label: 'Inventario', to: '/app/inventario', icon: 'box', permission: 'inventory.manage' },
  { section: 'Gestión', label: 'Fiados', to: '/app/fiados', icon: 'card', permission: 'sales.manage' },
  { section: 'Gestión', label: 'Compras', to: '/app/compras', icon: 'bag', permission: 'inventory.manage' },
  { section: 'Gestión', label: 'Proveedores', to: '/app/proveedores', icon: 'phone', permission: 'inventory.manage' },
  { section: 'Administración', label: 'Usuarios', to: '/app/users', icon: 'users', permission: 'users.view' },
  { section: 'Administración', label: 'Negocio', to: '/app/negocio', icon: 'building', permission: 'business.manage' },
  // Solicitudes de código: solo si la recuperación está activada y hay servidor.
  ...(appConfig.passwordRecovery && codeRecovery
    ? [{ section: 'Administración', label: 'Solicitudes', to: '/app/solicitudes', icon: 'key', permission: 'resets.manage' } satisfies MenuItem]
    : []),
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
  // No sale en el menú: se entra desde Negocio.
  pages.push({ section: 'Administración', label: 'Avanzado', to: '/app/avanzado', icon: 'key', permission: 'backup.manage', parent: 'Negocio' })
  // La ruta más larga que coincide es la más específica.
  return pages.sort((a, b) => b.to.length - a.to.length).find((p) => pathname === p.to || pathname.startsWith(`${p.to}/`))
}
