import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { toast } from '@/lib/toast'
import { downloadBackup } from './backup'

/** El mismo botón en Negocio y en el recordatorio del Dashboard. */
export function BackupButton({ label, className, onDone }: { label: string; className?: string; onDone?: () => void }) {
  const [done, setDone] = useState(0)
  const save = useMutation({
    mutationFn: () => {
      setDone(0)
      return downloadBackup((step, total) => setDone(Math.round((step / total) * 100)))
    },
    onSuccess: () => {
      toast.success('Copia descargada')
      onDone?.()
    },
    onError: (error) => toast.error(error.message),
  })
  return (
    <div className="space-y-2">
      <Button className={className} disabled={save.isPending} onClick={() => save.mutate()}>
        <Icon name="download" /> {save.isPending ? `Preparando... ${done}%` : label}
      </Button>
      {save.isPending && <progress aria-label="Avance de la copia" max={100} value={done} className="h-2 w-full accent-primary" />}
    </div>
  )
}
