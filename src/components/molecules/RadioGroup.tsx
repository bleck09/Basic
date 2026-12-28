import type { ComponentProps } from 'react'
import { Radio } from '@/components/atoms/Radio'

interface Props extends ComponentProps<'input'> {
  legend: string
  options: { value: string; label: string }[]
}

export function RadioGroup({ legend, options, ...props }: Props) {
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2 pt-1">
        {options.map((option) => (
          <Radio key={option.value} {...props} value={option.value} label={option.label} />
        ))}
      </div>
    </fieldset>
  )
}
