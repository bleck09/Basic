import { useAuth } from '@/modules/auth/useAuth'
import { ConfirmDialog } from './ConfirmDialog'

export function LogoutDialog({ onClose }: { onClose: () => void }) {
  const { logout } = useAuth()
  return <ConfirmDialog title="¿Cerrar sesión?" confirmLabel="Salir" confirmIcon="logout" onConfirm={logout} onClose={onClose} />
}
