// MODO DEMO: datos en memoria, solo en desarrollo y sin Firebase configurado.
import type { Role } from '@/config/permissions'
import type { User } from './types'

export interface DemoUser extends User {
  password: string
  status: 'active' | 'inactive'
}

const make = (id: string, name: string, role: Role, status: DemoUser['status'] = 'active'): DemoUser => ({
  id,
  name,
  email: id.includes('@') ? id : `${id}@demo.com`,
  password: '123',
  role,
  status,
})

export const demoStore = {
  users: [
    make('superadmin', 'Sara Super', 'superadmin'),
    make('admin', 'Andrés Admin', 'admin'),
    make('usuario', 'Úrsula Usuario', 'user'),
    make('luis', 'Luis', 'user'),
    make('carla', 'Carla', 'user', 'inactive'),
    make('diego', 'Diego', 'user'),
    make('elena', 'Elena', 'admin'),
  ],
}
