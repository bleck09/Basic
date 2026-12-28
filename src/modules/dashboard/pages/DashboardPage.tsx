import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/molecules/Card'
import { PageHeader } from '@/components/molecules/PageHeader'
import { StatCard } from '@/components/molecules/StatCard'
import { DataTable } from '@/components/organisms/DataTable'
import { can, permissions, roles, type Permission } from '@/config/permissions'
import { useAuth } from '@/modules/auth/useAuth'
import { userColumns } from '@/modules/users/columns'
import { listUsers } from '@/modules/users/usersApi'

export function DashboardPage() {
  const { user } = useAuth()
  const seesUsers = can(user?.role, 'users.view')
  const { data = [] } = useQuery({ queryKey: ['users'], queryFn: listUsers, enabled: seesUsers })

  if (!user) return null
  const mine = (Object.keys(permissions) as Permission[]).filter((p) => can(user.role, p))

  return (
    <div className="space-y-4">
      <PageHeader title={`Hola, ${user.name}`} subtitle={`Rol: ${roles[user.role]}`} />

      {seesUsers && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Cuentas" value={data.length} />
            <StatCard label="Activas" value={data.filter((u) => u.status === 'active').length} />
            <StatCard label="Administradores" value={data.filter((u) => u.role !== 'user').length} />
          </div>
          <DataTable columns={userColumns} rows={data} rowKey={(u) => u.id} />
        </>
      )}

      <Card title="Mis permisos">
        <ul className="list-inside list-disc text-sm text-muted">
          {mine.map((p) => (
            <li key={p}>{permissions[p].label}</li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
