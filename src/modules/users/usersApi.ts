import { createUserWithEmailAndPassword, deleteUser, signOut } from 'firebase/auth'
import { collection, doc, getDocs, setDoc } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import { demoStore } from '@/modules/auth/demoStore'
import type { SystemUser, UserInput } from './types'

export async function listUsers(): Promise<SystemUser[]> {
  if (isDemoMode) return demoStore.users.map(({ id, name, email, role, status, photo }) => ({ id, name, email, role, status, photo }))
  const snapshot = await getDocs(collection(firebase().db, 'users'))
  return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as SystemUser)
}

export async function createUser({ password, ...profile }: UserInput) {
  if (isDemoMode) {
    if (demoStore.users.some((u) => u.email === profile.email)) throw new Error('Ese correo ya está registrado')
    demoStore.users.unshift({ ...profile, password, id: profile.email })
    return
  }
  const { creatorAuth, db } = firebase()
  const { user } = await createUserWithEmailAndPassword(creatorAuth, profile.email, password).catch((error) => {
    throw new Error(error.code === 'auth/email-already-in-use' ? 'Ese correo ya está registrado' : 'No se pudo crear la cuenta')
  })
  try {
    await setDoc(doc(db, 'users', user.uid), { ...profile, email: user.email })
  } catch {
    await deleteUser(user) // evita cuentas sin perfil
    throw new Error('No se pudo guardar el usuario')
  } finally {
    await signOut(creatorAuth)
  }
}

export async function updateUser({ id, ...profile }: SystemUser) {
  if (isDemoMode) {
    demoStore.users = demoStore.users.map((u) => (u.id === id ? { ...u, ...profile } : u))
    return
  }
  await setDoc(doc(firebase().db, 'users', id), profile).catch(() => {
    throw new Error('No se pudo guardar el usuario')
  })
}
