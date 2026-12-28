import { useState } from 'react'
import { Outlet } from 'react-router'
import { AccountSheet } from '@/components/organisms/AccountSheet'
import { MobileNav } from '@/components/organisms/MobileNav'
import { MoreSheet } from '@/components/organisms/MoreSheet'
import { Navbar } from '@/components/organisms/Navbar'
import { Sidebar } from '@/components/organisms/Sidebar'
import { menuFor } from '@/config/menu'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { useAuth } from '@/modules/auth/useAuth'

/** Pantallas en la barra inferior; el resto va dentro de "Más". */
const BAR_SIZE = 4

export function DashboardLayout() {
  const { user } = useAuth()
  const isDesktop = useIsDesktop()
  const [sheet, setSheet] = useState<'account' | 'more' | null>(null)
  const close = () => setSheet(null)
  const allowed = menuFor(user?.role)
  // "Mi perfil" se abre desde la foto; solo va en la barra si casi no hay otras pantallas.
  const modules = allowed.filter((item) => item.to !== '/app/perfil')
  const items = modules.length > 1 ? modules : allowed
  // En la barra solo entran pantallas directas; los grupos van en "Más".
  const bar = items.filter((item) => !item.children).slice(0, BAR_SIZE)
  const more = items.filter((item) => !bar.includes(item))

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {isDesktop && <Sidebar />}
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-3 pb-28 md:pb-3">
        <Navbar onAccount={() => setSheet('account')} />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
          <Outlet />
        </main>
      </div>
      {!isDesktop && <MobileNav items={bar} more={more} onMore={() => setSheet('more')} />}
      {!isDesktop && sheet === 'account' && <AccountSheet onClose={close} />}
      {!isDesktop && sheet === 'more' && <MoreSheet items={more} onClose={close} />}
    </div>
  )
}
