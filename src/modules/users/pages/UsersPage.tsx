import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { ComboBox } from '@/components/molecules/ComboBox'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { DataTable } from '@/components/organisms/DataTable'
import type { RowAction } from '@/components/organisms/dataTypes'
import { Modal } from '@/components/organisms/Modal'
import { can, roleOptions, roles } from '@/config/permissions'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { UserForm } from '../UserForm'
import { userCard, userColumns } from '../columns'
import { statusLabels, type SystemUser, type UserInput } from '../types'
import { createUser, listUsers, updateUser } from '../usersApi'

type Dialog = { type: 'new' } | { type: 'view' | 'edit' | 'archive'; user: SystemUser } | null

export function UsersPage() {
  const { user: me } = useAuth()
  const [dialog, setDialog] = useState<Dialog>(null)
  const [roleFilter, setRoleFilter] = useState('')
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['users'], queryFn: listUsers })

  const done = (message: string) => {
    toast.success(message)
    setDialog(null)
    return client.invalidateQueries({ queryKey: ['users'] })
  }
  const save = useMutation({
    mutationFn: (input: UserInput) => {
      if (dialog?.type !== 'edit') return createUser(input)
      const { name, role, status, photo } = input
      return updateUser({ id: dialog.user.id, email: dialog.user.email, name, role, status, photo })
    },
    onSuccess: () => done(dialog?.type === 'edit' ? 'Usuario actualizado' : 'Usuario creado'),
  })
  const archive = useMutation({
    mutationFn: (user: SystemUser) => updateUser({ ...user, status: 'archived' }),
    onSuccess: () => done('Usuario archivado'),
  })

  const manageAll = can(me?.role, 'users.manageAdmins')
  // El admin solo administra usuarios; nadie edita su propia cuenta.
  const canEdit = (u: SystemUser) => can(me?.role, 'users.manage') && u.id !== me?.id && (manageAll || u.role === 'user')

  const open = (next: Dialog) => {
    save.reset()
    archive.reset()
    setDialog(next)
  }

  const actions = (user: SystemUser) => {
    const list: RowAction[] = [{ label: 'Ver detalles', icon: 'eye', onClick: () => open({ type: 'view', user }) }]
    if (!canEdit(user)) return list
    list.push({ label: 'Editar', icon: 'edit', onClick: () => open({ type: 'edit', user }) })
    if (user.status !== 'archived') list.push({ label: 'Archivar', icon: 'trash', tone: 'danger', onClick: () => open({ type: 'archive', user }) })
    return list
  }

  return (
    <div className="space-y-4">
      <HeroBanner label="Resumen general" value={data.filter((u) => u.status === 'active').length} caption="Usuarios activos">
        {can(me?.role, 'users.manage') && (
          <Button variant="secondary" onClick={() => open({ type: 'new' })}>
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
          columns={userColumns}
          rows={data.filter((u) => !roleFilter || u.role === roleFilter)}
          rowKey={(u) => u.id}
          card={userCard}
          cardHeader="Usuario"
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

      {(dialog?.type === 'new' || dialog?.type === 'edit') && (
        <Modal title={dialog.type === 'new' ? 'Nuevo usuario' : 'Editar usuario'} onClose={() => setDialog(null)}>
          <UserForm
            user={dialog.type === 'edit' ? dialog.user : undefined}
            roleOptions={manageAll ? roleOptions : roleOptions.filter((r) => r.value === 'user')}
            onSave={(input) => save.mutate(input)}
            onCancel={() => setDialog(null)}
            saving={save.isPending}
            error={save.error?.message}
          />
        </Modal>
      )}

      {dialog?.type === 'view' && (
        <Modal title="Detalles del usuario" onClose={() => setDialog(null)}>
          <div className="flex flex-col items-center gap-2 text-center">
            <Avatar src={dialog.user.photo} name={dialog.user.name} size="lg" />
            <p className="text-lg font-bold">{dialog.user.name}</p>
            <p className="text-sm text-muted">{dialog.user.email}</p>
            <p className="text-sm">
              {roles[dialog.user.role]} · {statusLabels[dialog.user.status]}
            </p>
            <Button variant="secondary" onClick={() => setDialog(null)}>
              Cerrar
            </Button>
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
