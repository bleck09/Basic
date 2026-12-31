import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { Segmented } from '@/components/molecules/Segmented'
import { money } from '@/lib/money'
import { payMethods, type PayMethod } from '@/modules/credits/types'
import { Modal } from './Modal'

interface Props {
  title: string
  /** Motivos para elegir de un toque; "Otro" se agrega solo. */
  reasons?: string[]
  /** Plata recibida por adelantado: hay que decir si se devuelve y cómo. */
  refund?: number
  busy?: boolean
  error?: string
  onConfirm: (reason: string, refund: PayMethod | null) => void
  onClose: () => void
}

/** La única forma de anular algo en el sistema: siempre con su motivo. */
export function VoidModal({ title, reasons = ['Me equivoqué'], refund, busy, error, onConfirm, onClose }: Props) {
  const options = [...reasons, 'Otro']
  const [reason, setReason] = useState(options[0])
  const [text, setText] = useState('')
  const [back, setBack] = useState<PayMethod | 'keep'>('Efectivo')
  const detail = text.trim()
  // "Otro" sin explicación no dice nada.
  const missing = reason === 'Otro' && !detail

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!missing) onConfirm(detail ? `${reason}: ${detail}` : reason, refund && back !== 'keep' ? back : null)
  }

  return (
    <Modal title={title} icon="trash" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Segmented label="Motivo" value={reason} onChange={setReason} options={options.map((r) => ({ value: r, label: r }))} className="justify-center" />
        <FormField label={reason === 'Otro' ? '¿Qué pasó?' : 'Detalle (opcional)'} icon="edit">
          {(field) => <Input {...field} maxLength={100} value={text} onChange={(e) => setText(e.target.value)} />}
        </FormField>
        {refund !== undefined && (
          <div className="space-y-2 rounded-card bg-primary-soft p-3 text-center">
            <p className="text-sm font-bold">Adelanto de {money(refund)}</p>
            <Segmented
              label="Adelanto"
              value={back}
              onChange={setBack}
              options={[...payMethods.map((m) => ({ value: m, label: `Devolver (${m})` })), { value: 'keep' as const, label: 'Se queda' }]}
              className="justify-center"
            />
          </div>
        )}
        {error && <Alert>{error}</Alert>}
        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="danger" disabled={busy || missing}>
            Anular
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
