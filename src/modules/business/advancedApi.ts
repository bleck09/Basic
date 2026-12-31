// El candado de "Configuración avanzada". La clave no está escrita aquí, solo su huella.
// Es una traba en la pantalla: lo que de verdad protege los datos es el rol super admin (reglas).
const salt = 'chuletona-avanzado'
const hash = '2a42a6f45db03f5a8ec81738bad6c4238632eeb2ed64cae0a76d28b9a0d4ffbb'

const maxTries = 2
const day = 86_400_000
const key = 'advanced.tries'

/** Fallos de las últimas 24 horas en este equipo. */
function tries(): { fails: number; since: number } {
  const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
  return saved && Date.now() - saved.since < day ? saved : { fails: 0, since: Date.now() }
}

async function hashOf(user: string, password: string) {
  const encode = (text: string) => new TextEncoder().encode(text)
  const secret = await crypto.subtle.importKey('raw', encode(`${user.trim().toLowerCase()}\n${password}`), 'PBKDF2', false, ['deriveBits'])
  const bytes = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encode(salt), iterations: 300_000 }, secret, 256)
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function checkAccess(user: string, password: string) {
  const { fails, since } = tries()
  if (fails >= maxTries) {
    const until = new Date(since + day).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    throw new Error(`Bloqueado hasta el ${until}.`)
  }
  if ((await hashOf(user, password)) === hash) {
    localStorage.removeItem(key)
    return
  }
  const left = maxTries - fails - 1
  // El día de bloqueo cuenta desde el último fallo.
  localStorage.setItem(key, JSON.stringify({ fails: fails + 1, since: left ? since : Date.now() }))
  throw new Error(left ? `Te queda ${left} intento.` : 'Bloqueado por 24 horas.')
}
