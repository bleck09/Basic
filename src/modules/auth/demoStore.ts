// MODO DEMO: datos en memoria, solo en desarrollo y sin Firebase configurado.
import type { Role } from '@/config/permissions'
import type { ProfileData } from '@/modules/profile/types'
import type { Reset } from '@/modules/recovery/recoveryApi'
import type { User } from './types'

export interface DemoUser extends User {
  password: string
  status: 'active' | 'inactive' | 'archived'
  photo?: string
}

const make = (id: string, name: string, role: Role, status: DemoUser['status'] = 'active'): DemoUser => ({
  id,
  name,
  firstName: name.split(' ')[0],
  lastName: name.split(' ')[1] ?? '',
  secondLastName: '',
  phone: '70000000',
  email: id.includes('@') ? id : `${id}@demo.com`,
  password: '123',
  role,
  status,
})

export const demoStore = {
  resets: [] as Reset[],
  profiles: {} as Record<string, Partial<ProfileData>>,
  documents: { superadmin: '1234567', admin: '2345678', usuario: '3456789' } as Record<string, string>,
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
