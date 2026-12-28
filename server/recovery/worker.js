// Servidor de recuperación de contraseña (Cloudflare Workers).
// Es el único que puede cambiar la clave de otra persona, y solo con un código aprobado.

const MINUTES = 15
const MAX_ATTEMPTS = 5
const MIN_PASSWORD = 8

class Fail extends Error {
  constructor(message, status = 400) {
    super(message)
    this.status = status
  }
}

const base64url = (data) => btoa(typeof data === 'string' ? data : String.fromCharCode(...new Uint8Array(data))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

/** Permiso de Google con la cuenta de servicio (secreto SERVICE_ACCOUNT). */
async function accessToken(account) {
  const now = Math.floor(Date.now() / 1000)
  const unsigned = [
    { alg: 'RS256', typ: 'JWT' },
    { iss: account.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 },
  ]
    .map((part) => base64url(JSON.stringify(part)))
    .join('.')
  const pem = account.private_key.replace(/-----[^-]+-----|\s/g, '')
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned))
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${base64url(signature)}` }),
  })
  if (!response.ok) throw new Error('No se pudo autenticar el servidor')
  return (await response.json()).access_token
}

// Solo se guardan textos, números y fechas.
const toFields = (data) =>
  Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: v }]))
const fromDoc = (document) =>
  document && {
    id: document.name.split('/').pop(),
    ...Object.fromEntries(Object.entries(document.fields ?? {}).map(([k, v]) => [k, v.integerValue !== undefined ? Number(v.integerValue) : v.stringValue])),
  }

async function connect(env) {
  const account = JSON.parse(env.SERVICE_ACCOUNT)
  const token = await accessToken(account)
  const project = account.project_id
  const root = `projects/${project}/databases/(default)/documents`
  const firestore = `https://firestore.googleapis.com/v1/${root}`

  const call = async (url, method = 'GET', body) => {
    const response = await fetch(url, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
    if (response.status === 404) return null
    if (!response.ok) throw new Error(`Google respondió ${response.status}`)
    return response.json()
  }

  return {
    get: async (path) => fromDoc(await call(`${firestore}/${path}`)),
    set: (path, data) => call(`${firestore}/${path}`, 'PATCH', { fields: toFields(data) }),
    remove: (path) => call(`${firestore}/${path}`, 'DELETE'),
    findByEmail: async (email) => {
      const rows = await call(`${firestore}:runQuery`, 'POST', {
        structuredQuery: {
          from: [{ collectionId: 'users' }],
          where: { fieldFilter: { field: { fieldPath: 'email' }, op: 'EQUAL', value: { stringValue: email } } },
          limit: 1,
        },
      })
      return fromDoc(rows?.[0]?.document)
    },
    /** Suma un intento de forma segura aunque lleguen varios a la vez. */
    countAttempt: async (id) => {
      const result = await call(`${firestore}:commit`, 'POST', {
        writes: [{ transform: { document: `${root}/resets/${id}`, fieldTransforms: [{ fieldPath: 'attempts', increment: { integerValue: '1' } }] }, currentDocument: { exists: true } }],
      })
      return Number(result.writeResults[0].transformResults[0].integerValue)
    },
    setPassword: (localId, password) =>
      call(`https://identitytoolkit.googleapis.com/v1/projects/${project}/accounts:update`, 'POST', {
        localId,
        password,
        // Cierra las sesiones abiertas con la clave anterior.
        validSince: String(Math.floor(Date.now() / 1000)),
      }),
  }
}

/** Comprueba que quien aprueba es un super admin con sesión iniciada. */
async function requireSuper(request, env, db) {
  const idToken = (request.headers.get('authorization') ?? '').replace('Bearer ', '')
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.API_KEY}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ idToken }),
  })
  const uid = response.ok ? (await response.json()).users?.[0]?.localId : null
  const user = uid ? await db.get(`users/${uid}`) : null
  if (user?.role !== 'superadmin' || user.status !== 'active') throw new Fail('No tienes permiso', 403)
}

const newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0')
const expired = (reset) => Date.parse(reset.expiresAt) < Date.now()
const text = (value) => (typeof value === 'string' ? value.trim() : '')
const plain = (value) => text(value).toUpperCase().replace(/[^0-9A-Z]/g, '')

const routes = {
  /** Cualquiera puede pedir; la respuesta es igual exista o no la cuenta. */
  async '/request'(body, db) {
    const user = await db.findByEmail(text(body.email).toLowerCase())
    if (!user || user.status !== 'active' || user.role === 'superadmin') return
    const secret = await db.get(`private/${user.id}`)
    if (!plain(body.document) || plain(secret?.document) !== plain(body.document) || user.phone !== text(body.phone)) return
    const current = await db.get(`resets/${user.id}`)
    if (current && (current.status === 'pending' || !expired(current))) return
    await db.set(`resets/${user.id}`, { status: 'pending', name: user.name, email: user.email, phone: user.phone, code: '', expiresAt: '', attempts: 0, createdAt: new Date().toISOString() })
  },

  async '/approve'(body, db) {
    const reset = await db.get(`resets/${text(body.id)}`)
    if (!reset) throw new Fail('La solicitud ya no existe', 404)
    const { id, ...data } = reset
    await db.set(`resets/${id}`, { ...data, status: 'approved', code: newCode(), attempts: 0, expiresAt: new Date(Date.now() + MINUTES * 60_000).toISOString() })
  },

  async '/reject'(body, db) {
    await db.remove(`resets/${text(body.id)}`)
  },

  async '/change'(body, db) {
    const invalid = new Fail('Código incorrecto o vencido')
    if (typeof body.password !== 'string' || body.password.length < MIN_PASSWORD) throw new Fail(`La contraseña necesita ${MIN_PASSWORD} caracteres`)
    const user = await db.findByEmail(text(body.email).toLowerCase())
    const reset = user && (await db.get(`resets/${user.id}`))
    if (!reset || reset.status !== 'approved' || expired(reset) || user.status !== 'active' || user.role === 'superadmin') throw invalid
    if ((await db.countAttempt(user.id)) > MAX_ATTEMPTS) {
      await db.remove(`resets/${user.id}`)
      throw invalid
    }
    if (reset.code !== text(body.code)) throw invalid
    await db.setPassword(user.id, body.password)
    await db.remove(`resets/${user.id}`)
  },
}

export default {
  async fetch(request, env) {
    // Solo las páginas propias pueden llamar al servidor desde un navegador.
    const origin = request.headers.get('origin') ?? ''
    const allowed = env.ALLOWED_ORIGINS.split(',').includes(origin)
    const headers = {
      'access-control-allow-origin': allowed ? origin : 'null',
      'access-control-allow-headers': 'authorization, content-type',
      vary: 'origin',
    }
    const reply = (status, data) => Response.json(data, { status, headers })
    if (request.method === 'OPTIONS') return new Response(null, { headers })

    try {
      const path = new URL(request.url).pathname
      if (request.method !== 'POST' || !Object.hasOwn(routes, path)) throw new Fail('No existe', 404)
      const body = (await request.json().catch(() => null)) ?? {}
      const db = await connect(env)
      if (path === '/approve' || path === '/reject') await requireSuper(request, env, db)
      await routes[path](body, db)
      return reply(200, { ok: true })
    } catch (error) {
      if (error instanceof Fail) return reply(error.status, { error: error.message })
      console.error(error.message)
      return reply(500, { error: 'No se pudo completar. Inténtalo más tarde.' })
    }
  },
}
