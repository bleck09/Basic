import { collection, getDocs } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import { demoStore } from '@/modules/auth/demoStore'

const url = import.meta.env.VITE_RECOVERY_URL as string | undefined

/** Hay recuperación por código si existe el servidor (o en modo demo). Si no, por correo. */
export const codeRecovery = isDemoMode || !!url

export interface Reset {
  id: string
  status: 'pending' | 'approved'
  name: string
  email: string
  phone: string
  code: string
  expiresAt: string
}

export interface ResetRequest {
  email: string
  document: string
  phone: string
}

export interface PasswordChange {
  email: string
  code: string
  password: string
}

async function post(path: string, body: object, token?: string) {
  const response = await fetch(`${url}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  }).catch(() => null)
  if (!response?.ok) {
    const data = (await response?.json().catch(() => null)) as { error?: string } | null
    throw new Error(data?.error ?? 'No se pudo completar. Inténtalo más tarde.')
  }
}

// En modo demo todo ocurre en memoria, para poder probar el recorrido.
const demo = () => import('./demoRecovery')

export async function requestReset(data: ResetRequest) {
  if (isDemoMode) return (await demo()).request(data)
  await post('/request', data)
}

export async function changeWithCode(data: PasswordChange) {
  if (isDemoMode) return (await demo()).change(data)
  await post('/change', data)
}

export async function listResets(): Promise<Reset[]> {
  if (isDemoMode) return demoStore.resets.map((r) => ({ ...r }))
  const snapshot = await getDocs(collection(firebase().db, 'resets'))
  return snapshot.docs.map((d) => ({ ...(d.data() as Omit<Reset, 'id'>), id: d.id }))
}

export async function answerReset(id: string, approve: boolean) {
  if (isDemoMode) return (await demo()).answer(id, approve)
  const token = await firebase().auth.currentUser?.getIdToken()
  await post(approve ? '/approve' : '/reject', { id }, token)
}
