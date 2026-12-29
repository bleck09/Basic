import { useState, type ComponentProps, type ReactNode } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { FormField } from './FormField'

/** Lo que recibe el control de un campo global. */
export type FieldInput = Parameters<ComponentProps<typeof FormField>['children']>[0]

export interface OptionalField {
  /** Texto corto del botón. */
  name: string
  label: string
  icon: IconName
  value: string
  error?: string
  input: (field: FieldInput) => ReactNode
}

/** Campos que casi nunca se usan: un botón cada uno y el campo aparece al tocarlo. */
export function OptionalFields({ fields }: { fields: OptionalField[] }) {
  const [opened, setOpened] = useState<string[]>([])
  const shown = (f: OptionalField) => !!f.value || opened.includes(f.name)
  const hidden = fields.filter((f) => !shown(f))

  return (
    <div className="space-y-3">
      {fields.filter(shown).map((f) => (
        // Una vez usado, el campo se queda aunque se borre lo escrito.
        <div key={f.name} onFocus={() => setOpened((o) => (o.includes(f.name) ? o : [f.name, ...o]))}>
          <FormField label={f.label} icon={f.icon} error={f.error}>
            {(field) => f.input({ ...field, ...(opened.at(-1) === f.name && { autoFocus: true }) })}
          </FormField>
        </div>
      ))}
      {hidden.length > 0 && (
        <div className="flex gap-2">
          {hidden.map((f) => (
            <Button key={f.name} variant="secondary" className="flex-1 gap-2 rounded-full! px-2!" onClick={() => setOpened((o) => [...o, f.name])}>
              <Icon name={f.icon} /> {f.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
