import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Avatar } from '@/components/atoms/Avatar'
import { Icon } from '@/components/atoms/Icon'
import { Switch } from '@/components/atoms/Switch'
import { Dropdown } from '@/components/molecules/Dropdown'
import { LogoutDialog } from '@/components/organisms/LogoutDialog'
import { appConfig } from '@/config/app'
import { menu } from '@/config/menu'
import { roles } from '@/config/permissions'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { useTheme } from '@/lib/useTheme'
import { useAuth } from '@/modules/auth/useAuth'

const item = 'flex w-full items-center gap-2 rounded-control px-3 py-2 text-sm font-semibold hover:bg-bg'

export function Navbar({ onAccount }: { onAccount: () => void }) {
  const { user } = useAuth()
  const isDesktop = useIsDesktop()
  const { dark, setDark } = useTheme()
  const { pathname } = useLocation()
  const [today] = useState(() => new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }))
  const [leaving, setLeaving] = useState(false)
  if (!user) return null

  // La entrada del menú con la ruta más larga que coincide da la sección y el título.
  const current = [...menu].sort((a, b) => b.to.length - a.to.length).find((m) => pathname.startsWith(m.to))

  if (!isDesktop)
    return (
      <header className="flex items-center gap-3 rounded-card border border-border bg-surface px-3 py-2 shadow-sm">
        <img src={appConfig.logo} alt={appConfig.name} className="size-9" />
        <p className="min-w-0 flex-1 truncate text-lg font-bold">{current?.label ?? appConfig.name}</p>
        <button type="button" aria-label="Mi cuenta" onClick={onAccount} className="rounded-full ring-2 ring-primary-soft">
          <Avatar src={user.photo} name={user.name} />
        </button>
      </header>
    )

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-5 py-3 shadow-sm">
      {!current || current.end ? (
        <div>
          <p className="text-xl font-bold">Hola, {user.name.split(' ')[0]}</p>
          <p className="text-sm text-muted">{current?.label}</p>
        </div>
      ) : (
        <nav aria-label="Ubicación" className="flex items-center gap-2 text-sm text-muted">
          {current.section}
          <Icon name="next" />
          <Link to={current.to} className="text-xl font-bold text-text">
            {current.label}
          </Link>
        </nav>
      )}
      <div className="flex items-center gap-3">
        <Dropdown label="Notificaciones" triggerClassName="flex size-10 items-center justify-center rounded-control border border-border bg-bg text-primary" trigger={<Icon name="bell" className="size-5" />}>
          {() => <p className="px-3 py-2 text-sm text-muted">No tienes notificaciones.</p>}
        </Dropdown>
        <p className="hidden items-center gap-2 rounded-control border border-border bg-bg px-3 py-2 text-sm text-muted first-letter:uppercase lg:flex">
          <Icon name="calendar" />
          <span className="inline-block first-letter:uppercase">{today}</span>
        </p>
        <Dropdown
          label="Mi cuenta"
          triggerClassName="flex items-center gap-2 text-left"
          trigger={
            <>
              <Avatar src={user.photo} name={user.name} />
              <span className="hidden sm:block">
                <span className="block text-sm font-bold">{user.name}</span>
                <span className="block text-xs font-bold text-primary uppercase">{roles[user.role]}</span>
              </span>
              <Icon name="chevron" />
            </>
          }
        >
          {(close) => (
            <>
              <Link to="/app/perfil" className={item} onClick={close}>
                <Icon name="user" /> Mi perfil
              </Link>
              <div className={item}>
                <Icon name="moon" />
                <span className="flex-1">Modo oscuro</span>
                <Switch label="Modo oscuro" checked={dark} onChange={setDark} />
              </div>
              <button
                type="button"
                className={`${item} text-danger`}
                onClick={() => {
                  close()
                  setLeaving(true)
                }}
              >
                <Icon name="logout" /> Cerrar sesión
              </button>
            </>
          )}
        </Dropdown>
      </div>
      {leaving && <LogoutDialog onClose={() => setLeaving(false)} />}
    </header>
  )
}
