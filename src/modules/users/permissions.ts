import { can, type Role } from '@/config/permissions'
import type { SystemUser } from './types'

/** El admin solo administra usuarios; nadie edita su propia cuenta. */
export const canEditUser = (me: { id: string; role: Role } | null | undefined, user: SystemUser) =>
  !!me && can(me.role, 'users.manage') && user.id !== me.id && (can(me.role, 'users.manageAdmins') || user.role === 'user')
