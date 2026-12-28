import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updatePassword,
  type User as Account,
} from 'firebase/auth'
import { doc, getDoc, writeBatch } from 'firebase/firestore'
import { appConfig } from '@/config/app'
import { firebase, isDemoMode, isFirebaseConfigured } from '@/lib/firebase'
import { fullName } from '@/modules/users/person'
import * as demo from './demoAuth'
import type { Registration, User } from './types'

export interface Session {
  user: User
  expiresAt: number
}

/** Solo hay sesión si la cuenta tiene un perfil activo en users/{uid} y no expiró. */
async function loadSession(account: Account): Promise<Session | null> {
  const expiresAt = Date.parse(account.metadata.lastSignInTime ?? '') + appConfig.sessionMinutes * 60_000
  if (!(expiresAt > Date.now())) return null
  const profile = (await getDoc(doc(firebase().db, 'users', account.uid))).data()
  if (profile?.status !== 'active') return null
  const { name, email, role, photo, firstName, lastName, secondLastName, phone } = profile
  return { user: { id: account.uid, name, email, role, photo, firstName, lastName, secondLastName, phone, createdAt: account.metadata.creationTime }, expiresAt }
}

export async function signOut() {
  if (isDemoMode) return demo.signOut()
  await firebaseSignOut(firebase().auth)
}

export function watchSession(onChange: (session: Session | null) => void) {
  if (isDemoMode) return demo.watch(onChange)
  if (!isFirebaseConfigured) {
    onChange(null)
    return () => {}
  }
  return onAuthStateChanged(firebase().auth, async (account) => {
    const session = account ? await loadSession(account).catch(() => null) : null
    if (account && !session) await signOut()
    onChange(session)
  })
}

export async function signIn(email: string, password: string) {
  if (isDemoMode) return demo.signIn(email, password, appConfig.sessionMinutes)
  const { user } = await signInWithEmailAndPassword(firebase().auth, email, password).catch(() => {
    throw new Error('Correo o contraseña incorrectos')
  })
  const session = await loadSession(user).catch(() => null)
  if (!session) {
    await signOut()
    throw new Error('Tu cuenta no tiene acceso. Habla con el administrador.')
  }
  return session
}

/** El registro público siempre crea un "Usuario"; las reglas de Firestore lo exigen. */
export async function register(data: Registration) {
  if (isDemoMode) return demo.register(data)
  const { creatorAuth, creatorDb } = firebase()
  const { user } = await createUserWithEmailAndPassword(creatorAuth, data.email, data.password).catch((error) => {
    throw new Error(error.code === 'auth/email-already-in-use' ? 'Ese correo ya está registrado' : 'No se pudo crear la cuenta')
  })
  try {
    const { firstName, lastName, secondLastName, phone } = data
    // Todo o nada: la cuenta y el CI (que va aparte, protegido).
    const batch = writeBatch(creatorDb)
    batch.set(doc(creatorDb, 'users', user.uid), {
      name: fullName(data),
      firstName,
      lastName,
      secondLastName,
      phone,
      email: user.email,
      role: 'user',
      status: 'active',
    })
    batch.set(doc(creatorDb, 'private', user.uid), { document: data.document })
    await batch.commit()
  } catch {
    await deleteUser(user)
    throw new Error('No se pudo crear la cuenta')
  } finally {
    await firebaseSignOut(creatorAuth)
  }
}

export async function recoverPassword(email: string) {
  if (isDemoMode) return
  await sendPasswordResetEmail(firebase().auth, email).catch(() => {
    throw new Error('No se pudo enviar el correo. Inténtalo más tarde.')
  })
}

/** En modo demo la sesión se guarda aparte; con Firebase se relee del servidor. */
export function rememberUser(session: Session) {
  if (isDemoMode) demo.remember(session)
}

export async function changePassword(current: string, next: string) {
  if (isDemoMode) return demo.changePassword(current, next)
  const account = firebase().auth.currentUser
  if (!account?.email) throw new Error('Vuelve a iniciar sesión')
  await reauthenticateWithCredential(account, EmailAuthProvider.credential(account.email, current)).catch(() => {
    throw new Error('La contraseña actual no es correcta')
  })
  await updatePassword(account, next).catch(() => {
    throw new Error('No se pudo cambiar la contraseña')
  })
}
