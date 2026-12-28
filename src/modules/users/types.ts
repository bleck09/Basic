import { z } from 'zod'
import type { Role } from '@/config/permissions'
import { newPassword } from '@/modules/auth/schemas'
import { optionalDocument, personShape, requiredDocument } from './person'

const fields = {
  ...personShape,
  email: z.email('Correo no válido'),
  role: z.enum(['user', 'admin', 'superadmin'], 'Elige un rol'),
  status: z.enum(['active', 'inactive', 'archived']),
  photo: z.string(),
}

export const createSchema = z.object({ ...fields, document: requiredDocument, password: newPassword })
// Al editar, quien no ve el CI lo deja vacío y no se toca.
export const editSchema = z.object({ ...fields, document: optionalDocument, password: z.string() })

export type UserInput = z.infer<typeof createSchema>

export interface SystemUser {
  id: string
  /** Nombre completo, armado a partir de los siguientes. */
  name: string
  firstName: string
  lastName: string
  secondLastName: string
  phone: string
  email: string
  role: Role
  status: 'active' | 'inactive' | 'archived'
  photo?: string
}

export const statusLabels = { active: 'Activo', inactive: 'Inactivo', archived: 'Archivado' }
export const statusTones = { active: 'success', inactive: 'danger', archived: 'muted' } as const
