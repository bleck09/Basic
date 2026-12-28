import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { Loader } from '@/components/atoms/Loader'
import { rememberUser, signIn, signOut, watchSession, type Session } from './authService'
import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  // undefined = todavía se está comprobando la sesión.
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const queryClient = useQueryClient()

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
          setSession(await signIn(email, password))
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
    </AuthContext.Provider>
  )
}
