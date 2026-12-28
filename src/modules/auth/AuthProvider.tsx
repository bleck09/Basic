import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { Loader } from '@/components/atoms/Loader'
import { WelcomeScreen } from '@/components/organisms/WelcomeScreen'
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
    const timer = setTimeout(signOut, session.expiresAt - Date.now())
    return () => clearTimeout(timer)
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
