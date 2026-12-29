import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { Segmented } from '@/components/molecules/Segmented'
import { Modal } from './Modal'

interface Props {
  title: string
  /** Motivos para elegir de un toque; "Otro" se agrega solo. */
  reasons?: string[]
  busy?: boolean
  error?: string
  onConfirm: (reason: string) => void
  onClose: () => void
}

/** La única forma de anular algo en el sistema: siempre con su motivo. */
export function VoidModal({ title, reasons = ['Me equivoqué'], busy, error, onConfirm, onClose }: Props) {
  const options = [...reasons, 'Otro']
  const [reason, setReason] = useState(options[0])
  const [text, setText] = useState('')
  const detail = text.trim()
  // "Otro" sin explicación no dice nada.
  const missing = reason === 'Otro' && !detail

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!missing) onConfirm(detail ? `${reason}: ${detail}` : reason)
  }

  return (
    <Modal title={title} icon="trash" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Segmented label="Motivo" value={reason} onChange={setReason} options={options.map((r) => ({ value: r, label: r }))} className="justify-center" />
        <FormField label={reason === 'Otro' ? '¿Qué pasó?' : 'Detalle (opcional)'} icon="edit">
          {(field) => <Input {...field} maxLength={100} value={text} onChange={(e) => setText(e.target.value)} />}
        </FormField>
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
