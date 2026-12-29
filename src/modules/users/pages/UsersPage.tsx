import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FROM_LIST } from '@/app/router/useAppHistory'
import { Alert } from '@/components/atoms/Alert'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { ComboBox } from '@/components/molecules/ComboBox'
import { DetailList } from '@/components/molecules/DetailList'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { DataTable } from '@/components/organisms/DataTable'
import type { RowAction } from '@/components/organisms/dataTypes'
import { Modal } from '@/components/organisms/Modal'
import { can, roleOptions, roles } from '@/config/permissions'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { userCard, userColumns } from '../columns'
import { canEditUser } from '../permissions'
import { statusLabels, statusTones, type SystemUser } from '../types'
import { listDocuments, listUsers, updateUser } from '../usersApi'

type Dialog = { type: 'view' | 'archive'; user: SystemUser } | null

export function UsersPage() {
  const { user: me } = useAuth()
  const [dialog, setDialog] = useState<Dialog>(null)
  const [roleFilter, setRoleFilter] = useState('')
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['users'], queryFn: listUsers })

  const navigate = useNavigate()
  const done = (message: string) => {
    toast.success(message)
    setDialog(null)
    return client.invalidateQueries({ queryKey: ['users'] })
  }
  const archive = useMutation({
    mutationFn: (user: SystemUser) => updateUser({ ...user, status: 'archived' }),
    onSuccess: () => done('Usuario archivado'),
  })

  const manageAll = can(me?.role, 'users.manageAdmins')
  const sensitive = can(me?.role, 'users.sensitive')
  const { data: documents } = useQuery({ queryKey: ['documents'], queryFn: listDocuments, enabled: sensitive })

  const open = (next: Dialog) => {
    archive.reset()
    setDialog(next)
  }

  const edit = (user: SystemUser) => navigate(`/app/users/${encodeURIComponent(user.id)}/editar`, FROM_LIST)

  const actions = (user: SystemUser) => {
    const list: RowAction[] = [{ label: 'Ver detalles', icon: 'eye', onClick: () => open({ type: 'view', user }) }]
    if (!canEditUser(me, user)) return list
    list.push({ label: 'Editar', icon: 'edit', onClick: () => edit(user) })
    if (user.status !== 'archived') list.push({ label: 'Archivar', icon: 'trash', tone: 'danger', onClick: () => open({ type: 'archive', user }) })
    return list
  }

  return (
    <div className="space-y-4">
      <HeroBanner label="Resumen general" value={data.filter((u) => u.status === 'active').length} caption="Usuarios activos">
        {can(me?.role, 'users.manage') && (
          <Button variant="secondary" onClick={() => navigate('/app/users/nuevo', FROM_LIST)}>
            Nuevo usuario
          </Button>
        )}
      </HeroBanner>

      {isError ? (
        <Alert>No se pudieron cargar los usuarios.</Alert>
      ) : isPending ? (
        <Loading />
      ) : (
        <DataTable
          title={manageAll ? 'Todas las cuentas' : 'Usuarios'}
          columns={userColumns(sensitive ? documents : undefined)}
          rows={data.filter((u) => !roleFilter || u.role === roleFilter)}
          rowKey={(u) => u.id}
          card={userCard}
          cardHeader="Usuario"
          exportName="Usuarios"
          actions={actions}
          searchPlaceholder="Buscar usuario"
          filters={
            <ComboBox
              variant="pill"
              icon="shield"
              aria-label="Filtrar por rol"
              searchPlaceholder="Buscar rol"
              value={roleFilter}
              onChange={setRoleFilter}
              options={[{ value: '', label: 'Todos los roles', icon: 'globe', description: `${roleOptions.length} opciones` }, ...roleOptions]}
            />
          }
          tabs={[
            { label: 'Activos', match: (u) => u.status === 'active' },
            { label: 'Inactivos', match: (u) => u.status === 'inactive' },
            { label: 'Archivados', match: (u) => u.status === 'archived' },
          ]}
        />
      )}

      {dialog?.type === 'view' && (
        <Modal title="Detalles del usuario" icon="user" onClose={() => setDialog(null)}>
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="rounded-full p-1 ring-4 ring-primary-soft">
                <Avatar src={dialog.user.photo} name={dialog.user.name} size="lg" />
              </span>
              <p className="text-xl font-bold">{dialog.user.name}</p>
              <Badge tone={statusTones[dialog.user.status]}>{statusLabels[dialog.user.status]}</Badge>
            </div>
            <DetailList
              items={[
                { icon: 'mail', label: 'Correo', value: dialog.user.email },
                { icon: 'phone', label: 'Celular', value: dialog.user.phone || '—' },
                ...(sensitive ? [{ icon: 'card' as const, label: 'CI', value: documents?.[dialog.user.id] || '—' }] : []),
                { icon: 'shield', label: 'Rol', value: roles[dialog.user.role] },
              ]}
            />
            {canEditUser(me, dialog.user) && (
              <Button className="w-full gap-2" onClick={() => edit(dialog.user)}>
                <Icon name="edit" /> Editar
              </Button>
            )}
          </div>
        </Modal>
      )}

      {dialog?.type === 'archive' && (
        <ConfirmDialog
          title="¿Archivar usuario?"
          message={`${dialog.user.name} perderá el acceso.`}
          confirmLabel="Archivar"
          confirmIcon="trash"
          busy={archive.isPending}
          error={archive.error?.message}
          onConfirm={() => archive.mutate(dialog.user)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}
