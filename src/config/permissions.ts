/** ÚNICO lugar donde se definen los roles y lo que puede hacer cada uno. */
export const roles = {
  user: 'Usuario',
  admin: 'Administrador',
  superadmin: 'Super admin',
} as const

export type Role = keyof typeof roles

export const permissions = {
  'dashboard.view': { label: 'Ver dashboard', roles: ['user', 'admin', 'superadmin'] },
  'users.view': { label: 'Ver usuarios', roles: ['admin', 'superadmin'] },
  'users.manage': { label: 'Crear y editar usuarios', roles: ['admin', 'superadmin'] },
  'users.manageAdmins': { label: 'Administrar admins y super admins', roles: ['superadmin'] },
  'catalog.view': { label: 'Ver componentes', roles: ['admin', 'superadmin'] },
  'roles.view': { label: 'Ver roles y permisos', roles: ['superadmin'] },
} satisfies Record<string, { label: string; roles: Role[] }>

export type Permission = keyof typeof permissions

export const can = (role: Role | undefined, permission: Permission) =>
  !!role && (permissions[permission].roles as Role[]).includes(role)

export const roleOptions = Object.entries(roles).map(([value, label]) => ({ value, label }))
