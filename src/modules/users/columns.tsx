import { Badge } from '@/components/atoms/Badge'
import type { Column } from '@/components/organisms/DataTable'
import { roles } from '@/config/permissions'
import { statusLabels, type SystemUser } from './types'

export const userColumns: Column<SystemUser>[] = [
  { header: 'Nombre', value: (u) => u.name },
  { header: 'Correo', value: (u) => u.email },
  { header: 'Rol', value: (u) => roles[u.role] },
  {
    header: 'Estado',
    value: (u) => statusLabels[u.status],
    render: (u) => <Badge tone={u.status === 'active' ? 'success' : 'danger'}>{statusLabels[u.status]}</Badge>,
  },
]
