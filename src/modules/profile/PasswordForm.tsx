import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { Card } from '@/components/molecules/Card'
import { FormField } from '@/components/molecules/FormField'
import { changePassword } from '@/modules/auth/authService'
import { toast } from '@/lib/toast'
import { newPassword } from '@/modules/auth/schemas'

const schema = z
  .object({ current: z.string().min(1, 'Escribe tu contraseña actual'), next: newPassword, confirm: z.string() })
  .refine((d) => d.next === d.confirm, { path: ['confirm'], message: 'Las contraseñas no coinciden' })

const fields = [
  { name: 'current', label: 'Contraseña actual', autoComplete: 'current-password' },
  { name: 'next', label: 'Nueva contraseña', autoComplete: 'new-password' },
  { name: 'confirm', label: 'Repetir contraseña', autoComplete: 'new-password' },
] as const

export function PasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { current: '', next: '', confirm: '' } })

  const submit = handleSubmit(async ({ current, next }) => {
    try {
      await changePassword(current, next)
      reset()
      toast.success('Contraseña actualizada')
    } catch (error) {
      setError('root', { message: (error as Error).message })
    }
  })

  return (
    <Card title="Seguridad y claves">
      <form onSubmit={submit} noValidate className="max-w-md space-y-5 pt-2">
        {fields.map((f) => (
          <FormField key={f.name} label={f.label} icon="key" required error={errors[f.name]?.message}>
            {(field) => <PasswordInput {...field} {...register(f.name)} autoComplete={f.autoComplete} />}
          </FormField>
        ))}
        {errors.root && <Alert>{errors.root.message}</Alert>}
        <ButtonGroup end>
          <Button type="submit" disabled={isSubmitting}>
            Cambiar contraseña
          </Button>
        </ButtonGroup>
      </form>
    </Card>
  )
}
