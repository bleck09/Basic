/** ÚNICO lugar donde se definen los roles y lo que puede hacer cada uno. */
export const roles = {
  user: 'Usuario',
  admin: 'Administrador',
  superadmin: 'Super admin',
} as const

export type Role = keyof typeof roles

export const permissions = {
  'dashboard.view': { label: 'Ver dashboard', roles: ['user', 'admin', 'superadmin'] },
  'sales.manage': { label: 'Vender y ver ventas', roles: ['admin', 'superadmin'] },
  'inventory.manage': { label: 'Inventario, compras y proveedores', roles: ['admin', 'superadmin'] },
  'products.view': { label: 'Ver catálogo y precios', roles: ['admin', 'superadmin'] },
  'products.manage': { label: 'Cambiar productos y precios', roles: ['admin', 'superadmin'] },
  'business.manage': { label: 'Cambiar el QR del negocio', roles: ['admin', 'superadmin'] },
  'backup.manage': { label: 'Descargar copia de seguridad', roles: ['superadmin'] },
  'users.view': { label: 'Ver usuarios', roles: ['admin', 'superadmin'] },
  'users.manage': { label: 'Crear y editar usuarios', roles: ['admin', 'superadmin'] },
  'users.sensitive': { label: 'Ver CI de los usuarios', roles: ['superadmin'] },
  'resets.manage': { label: 'Aprobar cambios de contraseña', roles: ['superadmin'] },
  'users.manageAdmins': { label: 'Administrar admins y super admins', roles: ['superadmin'] },
  'roles.view': { label: 'Ver roles y permisos', roles: ['superadmin'] },
} satisfies Record<string, { label: string; roles: Role[] }>

export type Permission = keyof typeof permissions

export const can = (role: Role | undefined, permission: Permission) =>
  !!role && (permissions[permission].roles as Role[]).includes(role)

const roleDetails: Record<Role, { badge: string; description: string }> = {
  user: { badge: 'US', description: 'Solo su dashboard' },
  admin: { badge: 'AD', description: 'Administra usuarios' },
  superadmin: { badge: 'SA', description: 'Acceso completo' },
}

export const roleOptions = (Object.keys(roles) as Role[]).map((value) => ({ value, label: roles[value], ...roleDetails[value] }))
