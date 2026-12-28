import { Badge } from '@/components/atoms/Badge'
import { PageHeader } from '@/components/molecules/PageHeader'
import { DataTable, type Column } from '@/components/organisms/DataTable'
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
      <PageHeader title="Roles y permisos" subtitle="Se definen en src/config/permissions.ts y firestore.rules." />
      <DataTable columns={columns} rows={Object.keys(permissions) as Permission[]} rowKey={(p) => p} pageSize={10} />
    </div>
  )
}
