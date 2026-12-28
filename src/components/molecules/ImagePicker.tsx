import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { buttonStyles } from '@/components/atoms/buttonStyles'
import { resizeImage } from '@/lib/resizeImage'

interface Props {
  value: string
  name: string
  onChange: (value: string) => void
}

export function ImagePicker({ value, name, onChange }: Props) {
  const [error, setError] = useState('')

  const pick = async (file?: File) => {
    if (!file) return
    setError('')
    try {
      onChange(await resizeImage(file))
    } catch {
      setError('No se pudo leer la imagen')
    }
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-3">
        <Avatar src={value} name={name || '?'} size="lg" />
        <label className={buttonStyles('secondary') + ' cursor-pointer focus-within:outline-2 focus-within:outline-primary'}>
          {value ? 'Cambiar imagen' : 'Subir imagen'}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
        {value && (
          <Button variant="secondary" onClick={() => onChange('')}>
            Quitar
          </Button>
        )}
      </div>
      {error && <Alert>{error}</Alert>}
    </div>
  )
}
