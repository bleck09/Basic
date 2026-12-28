// Datos personales: los usan el registro, los usuarios y el perfil.
import { z } from 'zod'

const name = z.string().trim().min(2, 'Mínimo 2 letras').max(60, 'Máximo 60 letras')
export const documentPattern = /^([0-9]{5,10}([- ]?[0-9A-Za-z]{1,3})?)?$/

export const personShape = {
  firstName: name,
  lastName: name,
  secondLastName: z.string().trim().max(60, 'Máximo 60 letras'),
  phone: z.string().trim().regex(/^[0-9]{7,15}$/, 'Número de celular no válido'),
}

export const requiredDocument = z.string().trim().min(1, 'Escribe el CI').regex(documentPattern, 'CI no válido')
export const optionalDocument = z.string().trim().regex(documentPattern, 'CI no válido')

export interface PersonName {
  firstName: string
  lastName: string
  secondLastName: string
}

export const fullName = ({ firstName, lastName, secondLastName }: PersonName) => [firstName, lastName, secondLastName].filter(Boolean).join(' ')
