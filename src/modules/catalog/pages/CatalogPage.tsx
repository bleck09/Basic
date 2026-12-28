import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { useState } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Checkbox } from '@/components/atoms/Checkbox'
import { Input } from '@/components/atoms/Input'
import { Loader } from '@/components/atoms/Loader'
import { Skeleton } from '@/components/atoms/Skeleton'
import { Textarea } from '@/components/atoms/Textarea'
import { EmptyState } from '@/components/molecules/EmptyState'
import { toast } from '@/lib/toast'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { FormField } from '@/components/molecules/FormField'
import { DatePicker, DateRangePicker, type DateRange } from '@/components/molecules/DatePicker'
import { Card } from '@/components/molecules/Card'
import { Tabs } from '@/components/molecules/Tabs'
import { ComboBox } from '@/components/molecules/ComboBox'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { DonutChart } from '@/components/organisms/DonutChart'
import { DataCard } from '@/components/organisms/DataCard'
import { RadioGroup } from '@/components/molecules/RadioGroup'

export function CatalogPage() {
  const [tab, setTab] = useState('resumen')
  const [city, setCity] = useState('')
  const [cities, setCities] = useState<string[]>([])
  const [date, setDate] = useState('')
  const [range, setRange] = useState<DateRange>({ from: '', to: '' })
  return (
    <div className="space-y-4">
      <HeroBanner label="Biblioteca" value="UI" caption="Componentes" />
      <Card title="Botones">
        <ButtonGroup>
          <Button>Primario</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="danger">Peligro</Button>
          <Button disabled>Deshabilitado</Button>
        </ButtonGroup>
      </Card>
      <Card title="Texto y combo">
        <FormField label="Caja de texto">{(field) => <Input {...field} />}</FormField>
        <FormField label="Sede">
          {(field) => (
            <ComboBox
              {...field}
              options={[
                { value: 'pe', label: 'Lima', badge: 'PE', description: 'ORG-PER-01 · Perú' },
                { value: 'bo', label: 'Cochabamba', badge: 'BO', description: 'ORG-BOL-01 · Bolivia' },
                { value: 'ar', label: 'Córdoba', badge: 'AR', description: 'ORG-ARG-01 · Argentina' },
              ]}
              value={city}
              onChange={setCity}
              searchPlaceholder="Buscar sede, país o código"
            />
          )}
        </FormField>
        <FormField label="Varias sedes">
          {(field) => (
            <ComboBox
              {...field}
              multiple
              options={[
                { value: 'pe', label: 'Lima', badge: 'PE' },
                { value: 'bo', label: 'Cochabamba', badge: 'BO' },
                { value: 'ar', label: 'Córdoba', badge: 'AR' },
              ]}
              value={cities}
              onChange={setCities}
            />
          )}
        </FormField>
      </Card>
      <Card title="Campos">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Solo números">{(field) => <Input {...field} only="number" />}</FormField>
          <FormField label="Monto">{(field) => <Input {...field} only="decimal" />}</FormField>
          <FormField label="Solo letras">{(field) => <Input {...field} only="letters" />}</FormField>
          <FormField label="Letras y números">{(field) => <Input {...field} only="alphanumeric" />}</FormField>
          <FormField label="Contraseña">{(field) => <PasswordInput {...field} autoComplete="new-password" />}</FormField>
          <FormField label="Fecha de inicio">{(field) => <DatePicker {...field} value={date} onChange={setDate} />}</FormField>
        </div>
      </Card>
      <Card title="Área de texto">
        <FormField label="Observaciones">{(field) => <Textarea {...field} maxLength={200} />}</FormField>
      </Card>
      <Card title="Avisos">
        <ButtonGroup>
          <Button onClick={() => toast.success('Guardado')}>Aviso de éxito</Button>
          <Button variant="danger" onClick={() => toast.error('No se pudo guardar')}>
            Aviso de error
          </Button>
        </ButtonGroup>
      </Card>
      <Card title="Pestañas">
        <Tabs
          label="Ejemplo de pestañas"
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'resumen', label: 'Resumen', icon: 'chart' },
            { value: 'pagos', label: 'Pagos', icon: 'dollar' },
            { value: 'datos', label: 'Datos', icon: 'file' },
          ]}
        />
      </Card>
      <Card title="Cargando y vacío">
        <Loader />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <EmptyState title="Sin datos" icon="file" />
        </div>
      </Card>
      <Card title="Fechas">
        <div className="flex flex-wrap gap-3">
          <DateRangePicker value={range} onChange={setRange} />
        </div>
      </Card>
      <Card title="Radios y checkbox">
        <RadioGroup legend="Opción" name="demo" options={[{ value: 'a', label: 'Uno' }, { value: 'b', label: 'Dos' }]} />
        <Checkbox label="Acepto" />
      </Card>
      <Card title="Gráfico de dona">
        <DonutChart
          title="Ventas por categoría"
          data={[
            { label: 'Tecnología', value: 42 },
            { label: 'Muebles', value: 28 },
            { label: 'Oficina', value: 20 },
            { label: 'Otros', value: 10 },
          ]}
        />
      </Card>
      <Card title="Etiquetas">
        <div className="flex gap-2">
          <Badge>Principal</Badge>
          <Badge tone="success">Activo</Badge>
          <Badge tone="danger">Inactivo</Badge>
        </div>
      </Card>
      <Card title="Tarjeta con datos, avance y participantes">
        <ul className="max-w-sm">
          <DataCard
            info={{
              title: 'Proyecto de ejemplo',
              tags: [
                <Badge key="when" solid>
                  Cada domingo
                </Badge>,
                <Badge key="status" solid tone="success">
                  En curso
                </Badge>,
              ],
              stats: [
                { icon: 'chart', label: 'Cuota', value: 'Bs. 100' },
                { icon: 'chart', label: 'Total', value: 'Bs. 1.100' },
                { icon: 'chart', label: 'Ronda', value: '3 de 11' },
              ],
              details: [{ icon: 'calendar', text: 'Próxima fecha: 03 ene 2027' }],
              progress: 27,
              people: ['Ana', 'Luis', 'Carla', 'Diego', 'Elena', 'Fabio', 'Gina'].map((name) => ({ name })),
            }}
            actions={[{ label: 'Ver detalles', icon: 'eye', onClick: () => {} }]}
          />
        </ul>
      </Card>
    </div>
  )
}
