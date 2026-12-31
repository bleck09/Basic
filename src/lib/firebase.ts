import { initializeApp } from 'firebase/app'
import { browserSessionPersistence, inMemoryPersistence, initializeAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId)

function createServices() {
  const app = initializeApp(config)
  // Segunda instancia: permite crear cuentas sin cerrar la sesión del admin.
  const creator = initializeApp(config, 'user-creator')
  return {
    auth: initializeAuth(app, { persistence: browserSessionPersistence }),
    creatorAuth: initializeAuth(creator, { persistence: inMemoryPersistence }),
    db: getFirestore(app),
    creatorDb: getFirestore(creator),
  }
}

const services = isFirebaseConfigured ? createServices() : null

/** Sin claves, y solo en desarrollo o en la demostración: cuentas y datos de prueba. */
export const isDemoMode = (import.meta.env.DEV || import.meta.env.VITE_DEMO_SEED === '1') && !isFirebaseConfigured

export function firebase() {
  if (!services) throw new Error('Falta configurar Firebase en .env.local')
  return services
}
