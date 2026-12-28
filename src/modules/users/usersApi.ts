import { createUserWithEmailAndPassword, deleteUser, signOut } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, setDoc, writeBatch } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import { demoStore } from '@/modules/auth/demoStore'
import { fullName } from './person'
import type { SystemUser, UserInput } from './types'

/** Completa las cuentas antiguas o creadas a mano, que pueden no tener todos los campos. */
const complete = (id: string, data: Partial<SystemUser>): SystemUser => ({
  id,
  name: data.name ?? '',
  firstName: data.firstName ?? data.name ?? '',
  lastName: data.lastName ?? '',
  secondLastName: data.secondLastName ?? '',
  phone: data.phone ?? '',
  email: data.email ?? '',
  role: data.role ?? 'user',
  status: data.status ?? 'inactive',
  photo: data.photo ?? '',
})

export async function listUsers(): Promise<SystemUser[]> {
  if (isDemoMode) return demoStore.users.map((u) => complete(u.id, u))
  const snapshot = await getDocs(collection(firebase().db, 'users'))
  return snapshot.docs.map((d) => complete(d.id, d.data() as Partial<SystemUser>))
}

// El CI vive en "private": las reglas solo dejan verlo al dueño y al super admin.

export async function listDocuments(): Promise<Record<string, string>> {
  if (isDemoMode) return { ...demoStore.documents }
  const snapshot = await getDocs(collection(firebase().db, 'private'))
  return Object.fromEntries(snapshot.docs.map((d) => [d.id, d.data().document as string]))
}

export async function getDocument(id: string): Promise<string> {
  if (isDemoMode) return demoStore.documents[id] ?? ''
  return (await getDoc(doc(firebase().db, 'private', id))).data()?.document ?? ''
}

export async function saveDocument(id: string, document: string) {
  if (isDemoMode) {
    demoStore.documents[id] = document
    return
  }
  await setDoc(doc(firebase().db, 'private', id), { document })
}

export async function createUser({ password, document, ...data }: UserInput) {
  const profile = { ...data, name: fullName(data) }
  if (isDemoMode) {
    if (demoStore.users.some((u) => u.email === profile.email)) throw new Error('Ese correo ya está registrado')
    demoStore.users.unshift({ ...profile, password, id: profile.email })
    demoStore.documents[profile.email] = document
    return
  }
  const { creatorAuth, db } = firebase()
  const { user } = await createUserWithEmailAndPassword(creatorAuth, profile.email, password).catch((error) => {
    throw new Error(error.code === 'auth/email-already-in-use' ? 'Ese correo ya está registrado' : 'No se pudo crear la cuenta')
  })
  try {
    const batch = writeBatch(db)
    batch.set(doc(db, 'users', user.uid), { ...profile, email: user.email })
    batch.set(doc(db, 'private', user.uid), { document })
    await batch.commit()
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
