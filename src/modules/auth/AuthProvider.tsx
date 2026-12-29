import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { Loader } from '@/components/atoms/Loader'
import { WelcomeScreen } from '@/components/organisms/WelcomeScreen'
import { isIdle, touch } from './activity'
import { rememberUser, signIn, signOut, watchSession, type Session } from './authService'
import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  // undefined = todavía se está comprobando la sesión.
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const queryClient = useQueryClient()
  // Solo al ingresar (no al recargar): sin nombre = verificando; con nombre = saludo.
  const [entering, setEntering] = useState<{ name?: string } | null>(null)

  useEffect(() => {
    if (!entering?.name) return
    const timer = setTimeout(() => setEntering(null), 1500)
    return () => clearTimeout(timer)
  }, [entering])

  useEffect(
    () =>
      watchSession((next) => {
        if (!next) queryClient.clear()
        setSession(next)
      }),
    [queryClient],
  )

  useEffect(() => {
    if (!session) return
    const check = () => {
      if (isIdle(session.signedInAt)) void signOut()
    }
    // Se comprueba antes de anotar el uso: si ya venció, un toque no la revive.
    const use = () => (isIdle(session.signedInAt) ? void signOut() : touch())
    use()
    const events = ['pointerdown', 'keydown'] as const
    events.forEach((event) => window.addEventListener(event, use))
    const timer = setInterval(check, 60_000)
    return () => {
      events.forEach((event) => window.removeEventListener(event, use))
      clearInterval(timer)
    }
  }, [session])

  if (session === undefined) return <Loader full />

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        login: async (email, password) => {
          queryClient.clear()
          setEntering({})
          try {
            // Mínimo un instante, para que no parpadee si responde muy rápido.
            const [next] = await Promise.all([signIn(email, password), new Promise((done) => setTimeout(done, 600))])
            setSession(next)
            setEntering({ name: next.user.name.split(' ')[0] })
          } catch (error) {
            setEntering(null)
            throw error
          }
        },
        logout: signOut,
        updateUser: (changes) => {
          if (!session) return
          const next = { ...session, user: { ...session.user, ...changes } }
          rememberUser(next)
          setSession(next)
        },
      }}
    >
      {children}
      {entering && <WelcomeScreen name={entering.name} />}
    </AuthContext.Provider>
  )
}
