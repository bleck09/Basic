// MODO DEMO: imita al servidor en memoria. El servidor real está en server/recovery.
import { demoStore } from '@/modules/auth/demoStore'
import type { PasswordChange, ResetRequest } from './recoveryApi'

export function request({ email, document, phone }: ResetRequest) {
  const user = demoStore.users.find((u) => u.email === email && u.status === 'active' && u.role !== 'superadmin')
  if (!user || demoStore.documents[user.id] !== document || user.phone !== phone) return
  if (demoStore.resets.some((r) => r.id === user.id)) return
  demoStore.resets.push({ id: user.id, status: 'pending', name: user.name, email, phone, code: '', expiresAt: '' })
}

export function answer(id: string, approve: boolean) {
  if (!approve) {
    demoStore.resets = demoStore.resets.filter((r) => r.id !== id)
    return
  }
  const reset = demoStore.resets.find((r) => r.id === id)
  if (!reset) return
  reset.status = 'approved'
  reset.code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0')
  reset.expiresAt = new Date(Date.now() + 15 * 60_000).toISOString()
}

export function change({ email, code, password }: PasswordChange) {
  const reset = demoStore.resets.find((r) => r.email === email && r.status === 'approved' && r.code === code)
  const user = demoStore.users.find((u) => u.id === reset?.id)
  if (!reset || !user) throw new Error('Código incorrecto o vencido')
  user.password = password
  demoStore.resets = demoStore.resets.filter((r) => r !== reset)
}
