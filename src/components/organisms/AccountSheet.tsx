import { InstallButton } from '@/components/molecules/InstallButton'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { Switch } from '@/components/atoms/Switch'
import { roles } from '@/config/permissions'
import { useTheme } from '@/lib/useTheme'
import { useAuth } from '@/modules/auth/useAuth'
import { BottomSheet } from './BottomSheet'
import { LogoutDialog } from './LogoutDialog'

const row = 'flex w-full items-center gap-4 rounded-control px-2 py-3 text-left font-bold active:bg-bg'

function RowLink({ to, icon, label, onClick }: { to: string; icon: IconName; label: string; onClick: () => void }) {
  return (
    <Link to={to} className={row} onClick={onClick}>
      <Icon name={icon} className="size-5 text-primary" />
      <span className="flex-1">{label}</span>
      <Icon name="next" className="size-4 text-muted" />
    </Link>
  )
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-4">
    <h3 className="px-2 text-xs font-bold tracking-widest text-muted uppercase">{title}</h3>
    {children}
  </section>
)

/** Cuenta y preferencias en celular (se abre desde la foto). */
export function AccountSheet({ onClose }: { onClose: () => void }) {
  const { user } = useAuth()
  const { dark, setDark } = useTheme()
  const [leaving, setLeaving] = useState(false)
  if (!user) return null
  if (leaving) return <LogoutDialog onClose={onClose} />

  return (
    <BottomSheet label="Mi cuenta" onClose={onClose}>
      {/* Tarjeta de la persona: foto, nombre con correo y rol a la derecha. */}
      <div className="relative flex items-center gap-3 overflow-hidden rounded-card bg-linear-to-r from-primary to-accent p-4 text-on-primary shadow-lg">
        <span aria-hidden className="absolute -right-6 -bottom-10 size-28 rounded-full bg-on-primary/15" />
        <span className="shrink-0 rounded-full bg-surface p-0.5">
          <Avatar src={user.photo} name={user.name} />
        </span>
        <div className="relative min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-bold">{user.name}</p>
            <span className="shrink-0">
              <Badge solid>{roles[user.role]}</Badge>
            </span>
          </div>
          <p className="truncate text-xs opacity-90">{user.email}</p>
        </div>
      </div>

      <InstallButton className="mt-4" />

      <Section title="Preferencias">
        <div className={row}>
          <Icon name="moon" className="size-5 text-primary" />
          <span className="flex-1">Modo oscuro</span>
          <Switch label="Modo oscuro" checked={dark} onChange={setDark} />
        </div>
      </Section>

      <Section title="Cuenta">
        <RowLink to="/app/perfil" icon="user" label="Mi perfil" onClick={onClose} />
        <RowLink to="/app/perfil?tab=security" icon="key" label="Cambiar contraseña" onClick={onClose} />
        <button type="button" className={`${row} text-danger`} onClick={() => setLeaving(true)}>
          <Icon name="logout" className="size-5" />
          Cerrar sesión
        </button>
      </Section>
    </BottomSheet>
  )
}
