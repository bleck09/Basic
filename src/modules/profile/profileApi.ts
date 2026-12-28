import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import { demoStore } from '@/modules/auth/demoStore'
import { emptyProfile, type ProfileData } from './types'

export async function getProfile(id: string): Promise<ProfileData> {
  if (isDemoMode) return { ...emptyProfile, ...demoStore.profiles[id] }
  const snapshot = await getDoc(doc(firebase().db, 'profiles', id))
  return { ...emptyProfile, ...snapshot.data() }
}

export async function saveProfile(id: string, changes: Partial<ProfileData>) {
  if (isDemoMode) {
    demoStore.profiles[id] = { ...demoStore.profiles[id], ...changes }
    return
  }
  await setDoc(doc(firebase().db, 'profiles', id), changes, { merge: true })
}

/** Lo único que cada persona puede cambiar de su cuenta: nombre, celular y foto. */
export async function saveAccount(id: string, changes: { name?: string; firstName?: string; lastName?: string; secondLastName?: string; phone?: string; photo?: string }) {
  if (isDemoMode) {
    demoStore.users = demoStore.users.map((u) => (u.id === id ? { ...u, ...changes } : u))
    return
  }
  await updateDoc(doc(firebase().db, 'users', id), changes)
}
