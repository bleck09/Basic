import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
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

const queryClient = new QueryClient()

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
