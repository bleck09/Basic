import { createContext } from 'react'
import type { User } from './types'

export interface AuthValue {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  /** Refleja en la sesión los cambios de tu propio perfil. */
  updateUser: (changes: Partial<Pick<User, 'name' | 'photo'>>) => void
}

export const AuthContext = createContext<AuthValue | null>(null)
