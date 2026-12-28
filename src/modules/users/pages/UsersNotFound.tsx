import { StatusPage } from '@/components/organisms/StatusPage'

export function UsersNotFound() {
  return (
    <StatusPage code="404" title="Página de usuarios no encontrada" message="Esa dirección no existe en el módulo de usuarios." backTo="/app/users" backLabel="Volver a usuarios" />
  )
}
