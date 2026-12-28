import type { Role } from '@/config/permissions'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  photo?: string
  createdAt?: string
}

export interface Registration {
  name: string
  email: string
  password: string
}
