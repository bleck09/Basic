import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { Modal } from './Modal'

interface Props {
  title: string
  /** Opcional y muy corto. */
  message?: string
  confirmLabel: string
  cancelLabel?: string
  confirmIcon?: IconName
  busy?: boolean
  error?: string
  onConfirm: () => void
  onClose: () => void
}

/** Confirmación global con el logo del sistema, para acciones que conviene pensar dos veces. */
export function ConfirmDialog({ title, message, confirmLabel, cancelLabel = 'Cancelar', confirmIcon, busy, error, onConfirm, onClose }: Props) {
  return (
    <Modal title={title} onClose={onClose} centered>
      <div className="flex flex-col items-center gap-4 text-center">
        {message && <p className="-mt-2 text-sm text-muted">{message}</p>}
        {error && <Alert>{error}</Alert>}
        <div className="mt-1 grid w-full grid-cols-2 gap-3">
          <Button variant="secondary" className="rounded-full py-2.5" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant="danger" className="gap-2 rounded-full py-2.5" disabled={busy} onClick={onConfirm}>
            {confirmIcon && <Icon name={confirmIcon} />} {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
