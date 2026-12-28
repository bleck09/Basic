import { useState } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Checkbox } from '@/components/atoms/Checkbox'
import { Input } from '@/components/atoms/Input'
import { Card } from '@/components/molecules/Card'
import { ComboBox } from '@/components/molecules/ComboBox'
import { PageHeader } from '@/components/molecules/PageHeader'
import { RadioGroup } from '@/components/molecules/RadioGroup'

export function CatalogPage() {
  const [city, setCity] = useState('')
  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader title="Componentes" subtitle="Todos usan los colores y la letra globales." />
      <Card title="Botones">
        <div className="flex flex-wrap gap-2">
          <Button>Primario</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="danger">Peligro</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
      </Card>
      <Card title="Texto y combo">
        <Input placeholder="Caja de texto" aria-label="Caja de texto" />
        <ComboBox
          options={[
            { value: '1', label: 'Arequipa' },
            { value: '2', label: 'Cusco' },
            { value: '3', label: 'Lima' },
          ]}
          value={city}
          onChange={setCity}
          placeholder="Elige una ciudad"
        />
      </Card>
      <Card title="Radios y checkbox">
        <RadioGroup legend="Opción" name="demo" options={[{ value: 'a', label: 'Uno' }, { value: 'b', label: 'Dos' }]} />
        <Checkbox label="Acepto" />
      </Card>
      <Card title="Etiquetas">
        <div className="flex gap-2">
          <Badge>Principal</Badge>
          <Badge tone="success">Activo</Badge>
          <Badge tone="danger">Inactivo</Badge>
        </div>
      </Card>
    </div>
  )
}
