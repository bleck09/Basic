import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { Outlet } from 'react-router'
import { useAppHistory } from '@/app/router/useAppHistory'
import { AccountSheet } from '@/components/organisms/AccountSheet'
import { LogoutDialog } from '@/components/organisms/LogoutDialog'
import { MobileNav } from '@/components/organisms/MobileNav'
import { MoreSheet } from '@/components/organisms/MoreSheet'
import { Navbar } from '@/components/organisms/Navbar'
import { PullToRefresh } from '@/components/organisms/PullToRefresh'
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
  const queries = useQueryClient()
  // Vuelve a pedir los datos de la pantalla sin perder lo que se está llenando.
  const refresh = useCallback(() => queries.refetchQueries({ type: 'active' }), [queries])
  const allowed = menuFor(user?.role)
  // "Mi perfil" se abre desde la foto; solo va en la barra si casi no hay otras pantallas.
  const modules = allowed.filter((item) => item.to !== '/app/perfil')
  const items = modules.length > 1 ? modules : allowed
  // En la barra solo entran pantallas directas; los grupos van en "Más".
  const bar = items
    .filter((item) => !item.children)
    .sort((a, b) => (a.bar ?? 9) - (b.bar ?? 9))
    .slice(0, BAR_SIZE)
  const more = items.filter((item) => !bar.includes(item))

  const history = useAppHistory(allowed.flatMap((item) => [item.to, ...(item.children ?? []).map((child) => child.to)]))

  return (
    <div onClickCapture={history.onClickCapture} className="flex min-h-screen flex-col md:flex-row">
      {isDesktop && <Sidebar />}
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-3 pb-28 md:pb-3">
        {/* La barra se queda fija y el contenido pasa por debajo. */}
        <div className="sticky top-0 z-30 -mx-1 -mt-3 bg-bg px-1 pt-3">
          <Navbar onAccount={() => setSheet('account')} />
        </div>
        {!isDesktop && <PullToRefresh onRefresh={refresh} />}
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
          <Outlet />
        </main>
      </div>
      {!isDesktop && <MobileNav items={bar} more={more} onMore={() => setSheet('more')} />}
      {!isDesktop && sheet === 'account' && <AccountSheet onClose={close} />}
      {!isDesktop && sheet === 'more' && <MoreSheet items={more} onClose={close} />}
      {history.asking && <LogoutDialog onClose={history.stay} />}
    </div>
  )
}
