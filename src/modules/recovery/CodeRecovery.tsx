import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { CodeInput } from '@/components/atoms/CodeInput'
import { Input } from '@/components/atoms/Input'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { TextLink } from '@/components/atoms/TextLink'
import { FormField } from '@/components/molecules/FormField'
import { Segmented } from '@/components/molecules/Segmented'
import { newPassword } from '@/modules/auth/schemas'
import { personShape, requiredDocument } from '@/modules/users/person'
import { changeWithCode, requestReset } from './recoveryApi'

const email = z.email('Correo no válido')
const requestSchema = z.object({ email, document: requiredDocument, phone: personShape.phone })
const changeSchema = z
  .object({ email, code: z.string().length(6, 'Escribe los 6 números'), password: newPassword, confirm: z.string() })
  .refine((data) => data.password === data.confirm, { path: ['confirm'], message: 'Las contraseñas no coinciden' })

const submitStyle = 'w-full rounded-full py-3 font-bold uppercase'

function RequestForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({ resolver: zodResolver(requestSchema), defaultValues: { email: '', document: '', phone: '' } })

  const onSubmit = handleSubmit(async (data) => {
    try {
      await requestReset(data)
    } catch (error) {
      setError('root', { message: (error as Error).message })
    }
  })

  // El mensaje es el mismo aunque los datos no coincidan.
  if (isSubmitSuccessful && !errors.root) return <Alert tone="success">Si tus datos son correctos, un supervisor te enviará el código.</Alert>

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Correo" icon="mail" required error={errors.email?.message}>
        {(field) => <Input {...field} {...register('email')} type="email" autoComplete="email" />}
      </FormField>
      <FormField label="CI" icon="card" required error={errors.document?.message}>
        {(field) => <Input {...field} {...register('document')} only="alphanumeric" />}
      </FormField>
      <FormField label="Celular" icon="phone" required error={errors.phone?.message}>
        {(field) => <Input {...field} {...register('phone')} only="number" />}
      </FormField>
      {errors.root && <Alert>{errors.root.message}</Alert>}
      <Button type="submit" className={submitStyle} disabled={isSubmitting}>
        Solicitar código
      </Button>
    </form>
  )
}

function CodeForm() {
  const [code, setCode] = useState('')
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm({ resolver: zodResolver(changeSchema), defaultValues: { email: '', code: '', password: '', confirm: '' } })

  const onSubmit = handleSubmit(async (data) => {
    try {
      await changeWithCode(data)
    } catch (error) {
      setError('root', { message: (error as Error).message })
    }
  })

  if (isSubmitSuccessful && !errors.root) return <Alert tone="success">Contraseña cambiada. Ya puedes ingresar.</Alert>

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="space-y-1">
        <CodeInput
          value={code}
          onChange={(next) => {
            setCode(next)
            setValue('code', next)
          }}
        />
        {errors.code && <p className="text-xs text-danger">{errors.code.message}</p>}
      </div>
      <FormField label="Correo" icon="mail" required error={errors.email?.message}>
        {(field) => <Input {...field} {...register('email')} type="email" autoComplete="email" />}
      </FormField>
      <FormField label="Contraseña nueva" icon="key" required error={errors.password?.message}>
        {(field) => <PasswordInput {...field} {...register('password')} autoComplete="new-password" />}
      </FormField>
      <FormField label="Repetir contraseña" icon="key" required error={errors.confirm?.message}>
        {(field) => <PasswordInput {...field} {...register('confirm')} autoComplete="new-password" />}
      </FormField>
      {errors.root && <Alert>{errors.root.message}</Alert>}
      <Button type="submit" className={submitStyle} disabled={isSubmitting}>
        Cambiar contraseña
      </Button>
    </form>
  )
}

export function CodeRecovery() {
  const [tab, setTab] = useState<'request' | 'code'>('request')
  return (
    <div className="space-y-4">
      <h1 className="text-center text-2xl font-bold">¿Olvidaste tu contraseña?</h1>
      <Segmented
        label="Recuperar contraseña"
        className="justify-center *:flex-1"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'request', label: 'Pedir código' },
          { value: 'code', label: 'Tengo un código' },
        ]}
      />
      {tab === 'request' ? <RequestForm /> : <CodeForm />}
      <p className="text-center">
        <TextLink to="/login">Volver a ingresar</TextLink>
      </p>
    </div>
  )
}
