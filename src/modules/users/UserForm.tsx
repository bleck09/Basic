import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, type UseFormRegister } from 'react-hook-form'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { ComboBox, type Option } from '@/components/molecules/ComboBox'
import { FormField } from '@/components/molecules/FormField'
import { Card } from '@/components/molecules/Card'
import { ImageDropzone } from '@/components/molecules/ImageDropzone'
import { RadioGroup } from '@/components/molecules/RadioGroup'
import { PersonFields, type PersonData } from './PersonFields'
import { createSchema, editSchema, statusLabels, type SystemUser, type UserInput } from './types'

interface Props {
  user?: SystemUser
  document: string
  showDocument: boolean
  roleOptions: Option[]
  onSave: (data: UserInput) => void
  onCancel: () => void
  saving: boolean
  error?: string
}

export function UserForm({ user, document, showDocument, roleOptions, onSave, onCancel, saving, error }: Props) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UserInput>({
    resolver: zodResolver(user ? editSchema : createSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      secondLastName: user?.secondLastName ?? '',
      document,
      phone: user?.phone ?? '',
      email: user?.email ?? '',
      password: '',
      role: user?.role ?? 'user',
      status: user?.status ?? 'active',
      photo: user?.photo ?? '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="grid grid-cols-1 gap-4 lg:grid-cols-[18rem_1fr]">
      <Card title="Foto" className="flex flex-col">
        <Controller name="photo" control={control} render={({ field: { value, onChange } }) => <ImageDropzone round value={value} onChange={onChange} />} />
      </Card>

      <Card title="Datos">
        <div className="grid gap-4 md:grid-cols-2">
          <PersonFields register={register as unknown as UseFormRegister<PersonData>} errors={errors} showDocument={showDocument} />
          <FormField label="Correo" error={errors.email?.message}>
            {(field) => <Input {...field} {...register('email')} type="email" readOnly={!!user} />}
          </FormField>
          {!user && (
            <FormField label="Contraseña inicial" error={errors.password?.message}>
              {(field) => <PasswordInput {...field} {...register('password')} autoComplete="new-password" />}
            </FormField>
          )}
          <FormField label="Rol" error={errors.role?.message}>
            {(field) => (
              <Controller
                name="role"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <ComboBox {...field} options={roleOptions} value={value} onChange={onChange} onBlur={onBlur} />
                )}
              />
            )}
          </FormField>
        </div>
        <RadioGroup
          legend="Estado"
          options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
          {...register('status')}
        />
        {error && <Alert>{error}</Alert>}
        <ButtonGroup end className="border-t border-border pt-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            Guardar
          </Button>
        </ButtonGroup>
      </Card>
    </form>
  )
}
