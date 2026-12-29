import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { useBackTo } from '@/app/router/useAppHistory'
import { Alert } from '@/components/atoms/Alert'
import { Loading } from '@/components/molecules/Loading'
import { PageHeader } from '@/components/molecules/PageHeader'
import { can, roleOptions } from '@/config/permissions'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { canEditUser } from '../permissions'
import { fullName } from '../person'
import type { UserInput } from '../types'
import { UserForm } from '../UserForm'
import { createUser, getDocument, listUsers, saveDocument, updateUser } from '../usersApi'

/** Hoja completa para crear o editar. */
export function UserFormPage() {
  const { user: me } = useAuth()
  const { id } = useParams()
  const client = useQueryClient()
  const { data = [], isPending } = useQuery({ queryKey: ['users'], queryFn: listUsers })
  const user = data.find((u) => u.id === id)
  const sensitive = can(me?.role, 'users.sensitive')
  const current = useQuery({ queryKey: ['documents', id], queryFn: () => getDocument(id!), enabled: !!id && sensitive })
  const back = useBackTo('/app/users')

  const save = useMutation({
    mutationFn: async (input: UserInput) => {
      if (!user) return createUser(input)
      const { firstName, lastName, secondLastName, phone, role, status, photo, document } = input
      await updateUser({ id: user.id, email: user.email, name: fullName(input), firstName, lastName, secondLastName, phone, role, status, photo })
      if (sensitive && document) await saveDocument(user.id, document)
    },
    onSuccess: async () => {
      toast.success(user ? 'Usuario actualizado' : 'Usuario creado')
      await Promise.all([client.invalidateQueries({ queryKey: ['users'] }), client.invalidateQueries({ queryKey: ['documents'] })])
      back()
    },
  })

  if (id && (isPending || (sensitive && current.isPending))) return <Loading />
  const allowed = id ? !!user && canEditUser(me, user) : can(me?.role, 'users.manage')

  return (
    <div className="space-y-4">
      <PageHeader title={id ? 'Editar usuario' : 'Nuevo usuario'} subtitle="Usuarios" onBack={back} />
      {!allowed ? (
        <Alert>No puedes editar este usuario.</Alert>
      ) : (
        <UserForm
          key={id ?? 'new'}
          user={user}
          document={current.data ?? ''}
          showDocument={!id || sensitive}
          roleOptions={can(me?.role, 'users.manageAdmins') ? roleOptions : roleOptions.filter((r) => r.value === 'user')}
          onSave={(input) => save.mutate(input)}
          onCancel={back}
          saving={save.isPending}
          error={save.error?.message}
        />
      )}
    </div>
  )
}
