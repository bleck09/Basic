import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { TextLink } from '@/components/atoms/TextLink'
import { FormField } from '@/components/molecules/FormField'
import { appConfig } from '@/config/app'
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
      <h1 className="text-center text-2xl font-bold">Iniciar sesión</h1>
      <FormField label={isDemoMode ? 'Usuario o correo' : 'Correo'} icon="user" required error={errors.email?.message}>
        {(field) => <Input {...field} {...register('email')} autoComplete="username" />}
      </FormField>
      <FormField label="Contraseña" icon="key" required error={errors.password?.message}>
        {(field) => <PasswordInput {...field} {...register('password')} autoComplete="current-password" />}
      </FormField>
      {errors.root && <Alert>{errors.root.message}</Alert>}
      {appConfig.passwordRecovery && (
        <p className="text-center">
          <TextLink to="/recuperar">¿Olvidaste tu contraseña?</TextLink>
        </p>
      )}
      <Button type="submit" className="w-full rounded-full py-3 font-bold uppercase" disabled={isSubmitting || (!isFirebaseConfigured && !isDemoMode)}>
        Ingresar
      </Button>
      {isDemoMode && <p className="text-center text-xs text-muted">Demo: usuario, admin o superadmin · 123</p>}
      {!isFirebaseConfigured && !isDemoMode && <Alert>Falta configurar Firebase.</Alert>}
    </form>
  )
}
