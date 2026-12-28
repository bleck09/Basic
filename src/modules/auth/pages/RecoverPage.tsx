import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { TextLink } from '@/components/atoms/TextLink'
import { FormField } from '@/components/molecules/FormField'
import { CodeRecovery } from '@/modules/recovery/CodeRecovery'
import { codeRecovery } from '@/modules/recovery/recoveryApi'
import { recoverPassword } from '../authService'
import { recoverSchema } from '../schemas'

/** Con servidor de códigos se usa ese recorrido; si no, el enlace al correo. */
export function RecoverPage() {
  return codeRecovery ? <CodeRecovery /> : <EmailRecovery />
}

function EmailRecovery() {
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
      <h1 className="text-center text-2xl font-bold">Recuperar contraseña</h1>
      <FormField label="Correo" icon="mail" required error={errors.email?.message}>
        {(field) => <Input {...field} {...register('email')} type="email" autoComplete="email" />}
      </FormField>
      {errors.root && <Alert>{errors.root.message}</Alert>}
      {isSubmitSuccessful && !errors.root && <Alert tone="success">Si el correo está registrado, recibirás un enlace.</Alert>}
      <Button type="submit" className="w-full rounded-full py-3 font-bold uppercase" disabled={isSubmitting}>
        Enviar enlace
      </Button>
      <p className="text-center">
        <TextLink to="/login">Volver a ingresar</TextLink>
      </p>
    </form>
  )
}
