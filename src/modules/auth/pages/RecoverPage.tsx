import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { TextLink } from '@/components/atoms/TextLink'
import { FormField } from '@/components/molecules/FormField'
import { isDemoMode } from '@/lib/firebase'
import { recoverPassword } from '../authService'
import { recoverSchema } from '../schemas'

export function RecoverPage() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({ resolver: zodResolver(recoverSchema), defaultValues: { email: '' } })

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await recoverPassword(email)
    } catch (error) {
      setError('root', { message: (error as Error).message })
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-xl font-semibold">Recuperar contraseña</h1>
      <FormField label="Correo" error={errors.email?.message}>
        {(field) => <Input {...field} {...register('email')} type="email" autoComplete="email" />}
      </FormField>
      {errors.root && <Alert>{errors.root.message}</Alert>}
      {isSubmitSuccessful && !errors.root && (
        <Alert tone="success">
          {isDemoMode ? 'Modo demo: no se envían correos.' : 'Si el correo está registrado, recibirás un enlace.'}
        </Alert>
      )}
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        Enviar enlace
      </Button>
      <TextLink to="/login">Volver a ingresar</TextLink>
    </form>
  )
}
