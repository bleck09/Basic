import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type FormEvent } from 'react'
import { useForm, type UseFormRegister } from 'react-hook-form'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { TextLink } from '@/components/atoms/TextLink'
import { DetailList } from '@/components/molecules/DetailList'
import { FormField } from '@/components/molecules/FormField'
import { Stepper } from '@/components/molecules/Stepper'
import { fullName } from '@/modules/users/person'
import { PersonFields, type PersonData } from '@/modules/users/PersonFields'
import { register as createAccount } from '../authService'
import { registerSchema } from '../schemas'

const steps = ['Identidad', 'Contacto', 'Acceso', 'Confirmar']
// Lo que se revisa antes de pasar de cada paso.
const stepFields = [
  ['firstName', 'lastName', 'secondLastName'],
  ['document', 'phone'],
  ['email', 'password', 'confirm'],
] as const

export function RegisterPage() {
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', secondLastName: '', document: '', phone: '', email: '', password: '', confirm: '' },
  })
  const last = step === steps.length - 1
  const person = register as unknown as UseFormRegister<PersonData>

  const create = handleSubmit(async (data) => {
    try {
      await createAccount(data)
      setDone(true)
    } catch (error) {
      setError('root', { message: (error as Error).message })
    }
  })

  // También sirve para la tecla Enter.
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (last) return create()
    if (await trigger([...stepFields[step]], { shouldFocus: true })) setStep(step + 1)
  }

  if (done)
    return (
      <div className="space-y-4 text-center">
        <Alert tone="success">Cuenta creada. Ya puedes ingresar.</Alert>
        <TextLink to="/login">Ir a ingresar</TextLink>
      </div>
    )

  const values = getValues()

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <h1 className="text-center text-2xl font-bold">Crear cuenta</h1>
      <Stepper steps={steps} current={step} />

      <div key={step} className="space-y-4">
        {step === 0 && <PersonFields register={person} errors={errors} include={['firstName', 'lastName', 'secondLastName']} />}
        {step === 1 && <PersonFields register={person} errors={errors} include={['document', 'phone']} />}
        {step === 2 && (
          <>
            <FormField label="Correo" icon="mail" required error={errors.email?.message}>
              {(field) => <Input {...field} {...register('email')} type="email" autoComplete="email" />}
            </FormField>
            <FormField label="Contraseña" icon="key" required error={errors.password?.message}>
              {(field) => <PasswordInput {...field} {...register('password')} autoComplete="new-password" />}
            </FormField>
            <FormField label="Repetir contraseña" icon="key" required error={errors.confirm?.message}>
              {(field) => <PasswordInput {...field} {...register('confirm')} autoComplete="new-password" />}
            </FormField>
          </>
        )}
        {last && (
          <DetailList
            items={[
              { icon: 'user', label: 'Nombre', value: fullName(values) },
              { icon: 'card', label: 'CI', value: values.document },
              { icon: 'phone', label: 'Celular', value: values.phone },
              { icon: 'mail', label: 'Correo', value: values.email },
            ]}
          />
        )}
      </div>

      {errors.root && <Alert>{errors.root.message}</Alert>}
      <ButtonGroup end>
        {step > 0 && (
          <Button
            variant="secondary"
            className="rounded-full px-6 py-3"
            onClick={() => {
              clearErrors('root')
              setStep(step - 1)
            }}
          >
            Atrás
          </Button>
        )}
        <Button type="submit" className="rounded-full px-8 py-3 font-bold" disabled={isSubmitting}>
          {last ? 'Crear cuenta' : 'Siguiente'}
        </Button>
      </ButtonGroup>
    </form>
  )
}
