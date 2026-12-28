import { Badge } from '@/components/atoms/Badge'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { DataTable } from '@/components/organisms/DataTable'
import type { Column } from '@/components/organisms/dataTypes'
import { can, permissions, roles, type Permission, type Role } from '@/config/permissions'

const columns: Column<Permission>[] = [
  { header: 'Permiso', value: (p) => permissions[p].label },
  ...(Object.keys(roles) as Role[]).map((role) => ({
    header: roles[role],
    value: (p: Permission) => (can(role, p) ? 'Sí' : 'No'),
    render: (p: Permission) => <Badge tone={can(role, p) ? 'success' : 'danger'}>{can(role, p) ? 'Sí' : 'No'}</Badge>,
  })),
]

export function RolesPage() {
  return (
    <div className="space-y-4">
      <HeroBanner label="Resumen general" value={Object.keys(roles).length} caption="Roles" />
      <DataTable columns={columns} rows={Object.keys(permissions) as Permission[]} rowKey={(p) => p} />
    </div>
  )
}
