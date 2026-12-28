import { z } from 'zod'
import type { Role } from '@/config/permissions'
import { newPassword } from '@/modules/auth/schemas'

const fields = {
  name: z.string().trim().min(3, 'Mínimo 3 caracteres'),
  email: z.email('Correo no válido'),
  role: z.enum(['user', 'admin', 'superadmin'], 'Elige un rol'),
  status: z.enum(['active', 'inactive', 'archived']),
  photo: z.string(),
}

export const createSchema = z.object({ ...fields, password: newPassword })
export const editSchema = z.object({ ...fields, password: z.string() })

export type UserInput = z.infer<typeof createSchema>

export interface SystemUser {
  id: string
  name: string
  email: string
  role: Role
  status: 'active' | 'inactive' | 'archived'
  photo?: string
}

export const statusLabels = { active: 'Activo', inactive: 'Inactivo', archived: 'Archivado' }
export const statusTones = { active: 'success', inactive: 'danger', archived: 'muted' } as const
