import type { Role } from '@/config/permissions'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  photo?: string
  firstName?: string
  lastName?: string
  secondLastName?: string
  phone?: string
  createdAt?: string
}

export interface Registration {
  firstName: string
  lastName: string
  secondLastName: string
  document: string
  phone: string
  email: string
  password: string
}
