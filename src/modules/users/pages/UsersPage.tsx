import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ComboBox } from '@/components/molecules/ComboBox'
import { PageHeader } from '@/components/molecules/PageHeader'
import { DataTable } from '@/components/organisms/DataTable'
import { Modal } from '@/components/organisms/Modal'
import { can, roleOptions } from '@/config/permissions'
import { useAuth } from '@/modules/auth/useAuth'
import { UserForm } from '../UserForm'
import { userColumns } from '../columns'
import type { SystemUser, UserInput } from '../types'
import { createUser, listUsers, updateUser } from '../usersApi'

export function UsersPage() {
  const { user: me } = useAuth()
  // null = cerrado, 'new' = crear, usuario = editar
  const [editing, setEditing] = useState<SystemUser | 'new' | null>(null)
  const [roleFilter, setRoleFilter] = useState('')
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['users'], queryFn: listUsers })
  const save = useMutation({
    mutationFn: (input: UserInput) => {
      if (editing === 'new' || !editing) return createUser(input)
      const { name, role, status } = input
      return updateUser({ id: editing.id, email: editing.email, name, role, status })
    },
    onSuccess: () => {
      setEditing(null)
      return client.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const manageAll = can(me?.role, 'users.manageAdmins')
  // El admin solo administra usuarios; nadie edita su propia cuenta.
  const canEdit = (u: SystemUser) => can(me?.role, 'users.manage') && u.id !== me?.id && (manageAll || u.role === 'user')

  const open = (target: SystemUser | 'new') => {
    save.reset()
    setEditing(target)
  }

  const columns = [
    ...userColumns,
    {
      header: 'Acciones',
      value: () => '',
      render: (u: SystemUser) =>
        canEdit(u) ? (
          <Button variant="secondary" onClick={() => open(u)}>
            Editar
          </Button>
        ) : (
          <span className="text-muted">—</span>
        ),
    },
  ]

  return (
    <div className="space-y-4">
      <PageHeader title="Usuarios" subtitle={manageAll ? 'Administras todas las cuentas.' : 'Administras las cuentas de usuario.'}>
        {can(me?.role, 'users.manage') && <Button onClick={() => open('new')}>Nuevo usuario</Button>}
      </PageHeader>
      {isError ? (
        <Alert>No se pudieron cargar los usuarios.</Alert>
      ) : isPending ? (
        <p className="text-muted">Cargando...</p>
      ) : (
        <DataTable
          columns={columns}
          rows={data.filter((u) => !roleFilter || u.role === roleFilter)}
          rowKey={(u) => u.id}
          toolbar={
            <div className="w-56">
              <ComboBox options={[{ value: '', label: 'Todos los roles' }, ...roleOptions]} value={roleFilter} onChange={setRoleFilter} />
            </div>
          }
        />
      )}
      {editing && (
        <Modal title={editing === 'new' ? 'Nuevo usuario' : 'Editar usuario'} onClose={() => setEditing(null)}>
          <UserForm
            user={editing === 'new' ? undefined : editing}
            roleOptions={manageAll ? roleOptions : roleOptions.filter((r) => r.value === 'user')}
            onSave={(input) => save.mutate(input)}
            onCancel={() => setEditing(null)}
            saving={save.isPending}
            error={save.error?.message}
          />
        </Modal>
      )}
    </div>
  )
}
