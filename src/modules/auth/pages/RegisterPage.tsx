import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { TextLink } from '@/components/atoms/TextLink'
import { FormField } from '@/components/molecules/FormField'
import { register as createAccount } from '../authService'
import { registerSchema } from '../schemas'

export function RegisterPage() {
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema), defaultValues: { name: '', email: '', password: '', confirm: '' } })

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    try {
      await createAccount({ name, email, password })
      setDone(true)
    } catch (error) {
      setError('root', { message: (error as Error).message })
    }
  })

  if (done)
    return (
      <div className="space-y-4">
        <Alert tone="success">Cuenta creada. Ya puedes ingresar.</Alert>
        <TextLink to="/login">Ir a ingresar</TextLink>
      </div>
    )

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-xl font-semibold">Crear cuenta</h1>
      <FormField label="Nombre" error={errors.name?.message}>
        {(field) => <Input {...field} {...register('name')} only="letters" autoComplete="name" />}
      </FormField>
      <FormField label="Correo" error={errors.email?.message}>
        {(field) => <Input {...field} {...register('email')} type="email" autoComplete="email" />}
      </FormField>
      <FormField label="Contraseña" error={errors.password?.message}>
        {(field) => <PasswordInput {...field} {...register('password')} autoComplete="new-password" />}
      </FormField>
      <FormField label="Repetir contraseña" error={errors.confirm?.message}>
        {(field) => <PasswordInput {...field} {...register('confirm')} autoComplete="new-password" />}
      </FormField>
      {errors.root && <Alert>{errors.root.message}</Alert>}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        Registrarme
      </Button>
      <TextLink to="/login">Ya tengo cuenta</TextLink>
    </form>
  )
}
