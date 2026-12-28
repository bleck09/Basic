import { useState } from 'react'
import { Outlet } from 'react-router'
import { AccountSheet } from '@/components/organisms/AccountSheet'
import { MobileNav } from '@/components/organisms/MobileNav'
import { Navbar } from '@/components/organisms/Navbar'
import { Sidebar } from '@/components/organisms/Sidebar'
import { menu } from '@/config/menu'
import { can } from '@/config/permissions'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { useAuth } from '@/modules/auth/useAuth'

/** Cuántas pantallas caben en la barra inferior, además de "Más". */
const BAR_SIZE = 4

export function DashboardLayout() {
  const { user } = useAuth()
  const isDesktop = useIsDesktop()
  const [sheet, setSheet] = useState(false)
  // "Mi perfil" no va en la barra: se abre desde el panel de cuenta.
  const items = menu.filter((item) => item.to !== '/app/perfil' && can(user?.role, item.permission))

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {isDesktop && <Sidebar />}
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-3 pb-28 md:pb-3">
        <Navbar onAccount={() => setSheet(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1">
          <Outlet />
        </main>
      </div>
      {!isDesktop && <MobileNav items={items.slice(0, BAR_SIZE)} more={items.slice(BAR_SIZE)} onMore={() => setSheet(true)} />}
      {!isDesktop && sheet && <AccountSheet more={items.slice(BAR_SIZE)} onClose={() => setSheet(false)} />}
    </div>
  )
}
