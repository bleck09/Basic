import { doc, getDoc, setDoc } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'

let demo = ''
const settings = () => doc(firebase().db, 'catalog', 'business')

/** La imagen del QR del banco para cobrar; vacío si todavía no se subió. */
export async function getPayQr(): Promise<string> {
  if (isDemoMode) return demo
  return (await getDoc(settings())).data()?.qr ?? ''
}

export async function savePayQr(qr: string) {
  if (isDemoMode) {
    demo = qr
    return
  }
  await setDoc(settings(), { qr }).catch(() => {
    throw new Error('No se pudo guardar. Revisa tu conexión y las reglas.')
  })
}
