import type { ComponentProps } from 'react'
import { Radio } from '@/components/atoms/Radio'

interface Props extends ComponentProps<'input'> {
  legend: string
  /** Opción marcada, cuando el grupo es controlado. */
  selected?: string
  options: { value: string; label: string }[]
}

export function RadioGroup({ legend, options, selected, ...props }: Props) {
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-medium">{legend}</legend>
      {/* Todas del mismo ancho, ocupando la fila completa. */}
      <div className="grid auto-cols-fr grid-flow-col gap-2 pt-1">
        {options.map((option) => (
          <Radio key={option.value} {...props} value={option.value} label={option.label} checked={selected === undefined ? props.checked : selected === option.value} />
        ))}
      </div>
    </fieldset>
  )
}
