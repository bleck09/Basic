import { appConfig } from '@/config/app'

// La sesión se cierra por falta de uso: cada toque o tecla reinicia la cuenta.
const KEY = 'last-activity'

export const touch = () => sessionStorage.setItem(KEY, String(Date.now()))

/** ¿Pasó demasiado tiempo desde el último uso? `signedInAt` cuenta como el primero. */
export const isIdle = (signedInAt: number) => Date.now() - Math.max(Number(sessionStorage.getItem(KEY)), signedInAt) >= appConfig.sessionMinutes * 60_000
