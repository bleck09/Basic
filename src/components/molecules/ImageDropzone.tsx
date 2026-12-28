import { useState } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { ImageCropper } from '@/components/organisms/ImageCropper'
import { cn } from '@/lib/cn'

interface Props {
  value: string
  onChange: (value: string) => void
  /** Tamaño final; también fija la forma del recorte. */
  width?: number
  height?: number
  /** Recorte circular, para fotos de personas. */
  round?: boolean
}

/** Subida global de imágenes: tocar o arrastrar, recortar y guardar en WebP. */
export function ImageDropzone({ value, onChange, width = 400, height = 400, round }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [over, setOver] = useState(false)

  return (
    <div className="flex flex-1 flex-col gap-2">
      <label
        className={cn(
          'flex min-h-40 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed p-4 text-center transition',
          'hover:border-primary focus-within:outline-2 focus-within:outline-primary',
          over ? 'border-primary bg-primary-soft' : 'border-primary/30',
        )}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          setFile(e.dataTransfer.files[0] ?? null)
        }}
      >
        {value ? (
          <img src={value} alt="Imagen elegida" className={cn('max-h-32 max-w-full object-contain shadow', round ? 'rounded-full' : 'rounded-control')} />
        ) : (
          <Icon name="camera" className="size-9 text-primary" />
        )}
        <span className="text-sm font-bold text-muted">{value ? 'Toca para cambiarla' : 'Toca para elegir o arrastra aquí'}</span>
        {!value && <span className="text-xs text-muted">Foto o captura (hasta 15 MB)</span>}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null)
            e.target.value = ''
          }}
        />
      </label>
      {value && (
        <Button variant="secondary" className="w-full gap-2" onClick={() => onChange('')}>
          <Icon name="trash" /> Quitar
        </Button>
      )}

      {file && (
        <ImageCropper
          file={file}
          width={width}
          height={height}
          round={round}
          onClose={() => setFile(null)}
          onSave={(data) => {
            onChange(data)
            setFile(null)
          }}
        />
      )}
    </div>
  )
}
