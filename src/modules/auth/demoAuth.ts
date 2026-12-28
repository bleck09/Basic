import { fullName } from '@/modules/users/person'
import { demoStore } from './demoStore'
import type { Registration } from './types'
import type { Session } from './authService'

const KEY = 'demo-session'
let listener: (session: Session | null) => void = () => {}

function read(): Session | null {
  try {
    const session = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Session | null
    return session && session.expiresAt > Date.now() ? session : null
  } catch {
    return null
  }
}

export function watch(onChange: (session: Session | null) => void) {
  listener = onChange
  onChange(read())
  return () => {
    listener = () => {}
  }
}

export function signIn(login: string, password: string, minutes: number): Session {
  const found = demoStore.users.find((u) => (u.id === login || u.email === login) && u.password === password)
  if (!found || found.status !== 'active') throw new Error('Usuario o contraseña incorrectos')
  const { id, name, email, role, photo, firstName, lastName, secondLastName, phone } = found
  const session = { user: { id, name, email, role, photo, firstName, lastName, secondLastName, phone, createdAt: '2026-09-24T12:00:00' }, expiresAt: Date.now() + minutes * 60_000 }
  remember(session)
  return session
}

export function register({ email, password, document, ...person }: Registration) {
  if (demoStore.users.some((u) => u.email === email)) throw new Error('Ese correo ya está registrado')
  demoStore.users.push({ ...person, id: email, name: fullName(person), email, password, role: 'user', status: 'active' })
  demoStore.documents[email] = document
}

export function signOut() {
  sessionStorage.removeItem(KEY)
  listener(null)
}

export const remember = (session: Session) => sessionStorage.setItem(KEY, JSON.stringify(session))

export function changePassword(current: string, next: string) {
  const found = demoStore.users.find((u) => u.id === read()?.user.id)
  if (found?.password !== current) throw new Error('La contraseña actual no es correcta')
  found.password = next
}
