import { Badge } from '@/components/atoms/Badge'
import type { CardInfo, Column } from '@/components/organisms/dataTypes'
import { roles } from '@/config/permissions'
import { statusLabels, statusTones, type SystemUser } from './types'

const statusBadge = (u: SystemUser) => <Badge tone={statusTones[u.status]}>{statusLabels[u.status]}</Badge>

/** La columna CI solo aparece si se entregan los documentos (super admin). */
export const userColumns = (documents?: Record<string, string>): Column<SystemUser>[] => [
  ...(documents ? [{ header: 'CI', value: (u: SystemUser) => documents[u.id] ?? '' }] : []),
  { header: 'Celular', value: (u) => u.phone },
  { header: 'Correo', value: (u) => u.email },
  { header: 'Rol', value: (u) => roles[u.role] },
  { header: 'Estado', value: (u) => statusLabels[u.status], render: statusBadge },
]

export const userCard = (u: SystemUser): CardInfo => ({
  image: u.photo,
  title: u.name,
  code: `usr-${u.id.split('@')[0].slice(0, 6)}`,
  subtitle: u.email,
  badge: u.status === 'active' ? undefined : statusBadge(u),
  tags: [
    <Badge key="role" solid>
      {roles[u.role]}
    </Badge>,
    <Badge key="status" solid tone={statusTones[u.status]}>
      {statusLabels[u.status]}
    </Badge>,
  ],
  stats: [
    { icon: 'shield', label: 'Rol', value: roles[u.role] },
    { icon: 'user', label: 'Estado', value: statusLabels[u.status] },
  ],
  details: [
    { icon: 'mail', text: u.email },
    ...(u.phone ? [{ icon: 'phone' as const, text: u.phone }] : []),
  ],
})
