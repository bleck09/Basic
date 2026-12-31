import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { router } from '@/app/router/router'
import { Toaster } from '@/components/organisms/Toaster'
import { AuthProvider } from '@/modules/auth/AuthProvider'
import '@/lib/keyboard'
import '@/lib/pwa'
import { initTheme } from '@/lib/useTheme'
import '@/styles/theme.css'

initTheme()

// La demostración carga sus datos de ejemplo antes de mostrar la app.
if (import.meta.env.VITE_DEMO_SEED === '1') await import('@/lib/demoData').then((demo) => demo.loadDemoData())

// Lo recién leído vale un minuto: cambiar de pantalla no vuelve a gastar lecturas de Firebase.
const queryClient: QueryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000 } },
  // Tras guardar algo, las demás pantallas se vuelven a leer cuando se abran.
  mutationCache: new MutationCache({ onSuccess: () => void queryClient.invalidateQueries({ refetchType: 'none' }) }),
})
// Inventario y reservas siempre al día: de ellos depende no vender lo apartado desde otro celular.
for (const key of ['stock', 'bookings']) queryClient.setQueryDefaults([key], { staleTime: 0 })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
