import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { TextLink } from '@/components/atoms/TextLink'
import { FormField } from '@/components/molecules/FormField'
import { isDemoMode, isFirebaseConfigured } from '@/lib/firebase'
import { loginSchema } from '../schemas'
import { useAuth } from '../useAuth'

export function LoginPage() {
  const { login } = useAuth()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      await login(email, password)
    } catch (error) {
      setError('root', { message: (error as Error).message })
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-xl font-semibold">Ingresar</h1>
      <FormField label={isDemoMode ? 'Usuario o correo' : 'Correo'} error={errors.email?.message}>
        {(field) => <Input {...field} {...register('email')} autoComplete="username" />}
      </FormField>
      <FormField label="Contraseña" error={errors.password?.message}>
        {(field) => <PasswordInput {...field} {...register('password')} autoComplete="current-password" />}
      </FormField>
      {errors.root && <Alert>{errors.root.message}</Alert>}
      <Button type="submit" className="w-full" disabled={isSubmitting || (!isFirebaseConfigured && !isDemoMode)}>
        Entrar
      </Button>
      <div className="flex justify-between">
        <TextLink to="/recuperar">Olvidé mi contraseña</TextLink>
        <TextLink to="/registro">Registrarme</TextLink>
      </div>
      {isDemoMode && <p className="text-xs text-muted">Modo demo: usuario, admin o superadmin. Clave 123.</p>}
      {!isFirebaseConfigured && !isDemoMode && <Alert>Falta configurar Firebase.</Alert>}
    </form>
  )
}
