import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { Input, type InputOnly } from '@/components/atoms/Input'
import type { IconName } from '@/components/atoms/Icon'
import { FormField } from '@/components/molecules/FormField'
import type { PersonName } from './person'

export type PersonData = PersonName & { document: string; phone: string }

const fields: { name: keyof PersonData; label: string; only: InputOnly; icon: IconName; autoComplete?: string; required?: boolean }[] = [
  { name: 'firstName', label: 'Nombres', only: 'letters', icon: 'user', autoComplete: 'given-name', required: true },
  { name: 'lastName', label: 'Primer apellido', only: 'letters', icon: 'user', autoComplete: 'family-name', required: true },
  { name: 'secondLastName', label: 'Segundo apellido', only: 'letters', icon: 'user' },
  { name: 'document', label: 'CI', only: 'alphanumeric', icon: 'card', required: true },
  { name: 'phone', label: 'Celular', only: 'number', icon: 'phone', autoComplete: 'tel', required: true },
]

interface Props {
  register: UseFormRegister<PersonData>
  errors: FieldErrors<PersonData>
  /** El CI solo se muestra a quien puede verlo. */
  showDocument?: boolean
  /** Para formularios por pasos: solo estos campos. */
  include?: (keyof PersonData)[]
}

export function PersonFields({ register, errors, showDocument = true, include }: Props) {
  return fields
    .filter((f) => (showDocument || f.name !== 'document') && (!include || include.includes(f.name)))
    .map((f) => (
      <FormField key={f.name} label={f.label} icon={f.icon} required={f.required} error={errors[f.name]?.message}>
        {(field) => <Input {...field} {...register(f.name)} only={f.only} maxLength={60} autoComplete={f.autoComplete} />}
      </FormField>
    ))
}
