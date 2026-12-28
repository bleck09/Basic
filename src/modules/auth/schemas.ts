import { z } from 'zod'
import { isDemoMode } from '@/lib/firebase'
import { personShape, requiredDocument } from '@/modules/users/person'

// En modo demo se permite "admin" como usuario y claves cortas.
const login = isDemoMode ? z.string().trim().min(1, 'Escribe tu usuario') : z.email('Correo no válido')
export const newPassword = z.string().min(isDemoMode ? 3 : 8, `Mínimo ${isDemoMode ? 3 : 8} caracteres`)

export const loginSchema = z.object({ email: login, password: z.string().min(1, 'Escribe tu contraseña') })

export const registerSchema = z
  .object({
    ...personShape,
    document: requiredDocument,
    email: z.email('Correo no válido'),
    password: newPassword,
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, { path: ['confirm'], message: 'Las contraseñas no coinciden' })

export const recoverSchema = z.object({ email: z.email('Correo no válido') })
