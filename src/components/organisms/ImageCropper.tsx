import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { Loading } from '@/components/molecules/Loading'
import { cn } from '@/lib/cn'
import { cropImage } from '@/lib/cropImage'
import { toast } from '@/lib/toast'
import { Modal } from './Modal'

interface Props {
  file: File
  /** Tamaño final; también fija la forma del recorte. */
  width: number
  height: number
  /** Muestra el recorte en círculo (fotos de perfil). */
  round?: boolean
  onSave: (dataUrl: string) => void
  onClose: () => void
}

const MAX_ZOOM = 4
const MAX_BYTES = 15 * 1024 * 1024
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Recortador global: arrastrar para mover, deslizar o pellizcar para acercar. */
export function ImageCropper({ file, width, height, round, onSave, onClose }: Props) {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = useState(1)
  // Centro del recorte, en proporción de la imagen (0 a 1).
  const [center, setCenter] = useState({ x: 0.5, y: 0.5 })
  const pointers = useRef(new Map<number, { x: number; y: number }>())

  useEffect(() => {
    const url = URL.createObjectURL(file)
    const next = new Image()
    let active = true
    const valid = file.type.startsWith('image/') && file.size <= MAX_BYTES
    if (valid) next.src = url
    // "active" evita avisos dobles cuando React repite el efecto en desarrollo.
    ;(valid ? next.decode() : Promise.reject()).then(
      () => active && setImage(next),
      () => {
        if (!active) return
        toast.error(valid ? 'No se pudo leer la imagen' : 'Elige una imagen de hasta 15 MB')
        onClose()
      },
    )
    return () => {
      active = false
      URL.revokeObjectURL(url)
    }
    // Solo depende del archivo elegido; onClose cambia en cada render.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [file])

  const aspect = width / height
  const iw = image?.naturalWidth ?? 1
  const ih = image?.naturalHeight ?? 1
  const cw = Math.min(iw, ih * aspect) / zoom
  const ch = cw / aspect
  const x = clamp(center.x * iw, cw / 2, iw - cw / 2) - cw / 2
  const y = clamp(center.y * ih, ch / 2, ih - ch / 2) - ch / 2

  /** dx y dy en píxeles de la imagen original. */
  const move = (dx: number, dy: number) =>
    setCenter((c) => ({
      x: clamp(c.x * iw + dx, cw / 2, iw - cw / 2) / iw,
      y: clamp(c.y * ih + dy, ch / 2, ih - ch / 2) / ih,
    }))
  const changeZoom = (next: number) => setZoom(clamp(next, 1, MAX_ZOOM))

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const before = pointers.current.get(event.pointerId)
    if (!before) return
    const now = { x: event.clientX, y: event.clientY }
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1]
    pointers.current.set(event.pointerId, now)
    if (other) {
      const distance = (p: { x: number; y: number }) => Math.hypot(p.x - other.x, p.y - other.y)
      if (distance(before)) setZoom((z) => clamp((z * distance(now)) / distance(before), 1, MAX_ZOOM))
      return
    }
    const scale = cw / event.currentTarget.clientWidth
    move((before.x - now.x) * scale, (before.y - now.y) * scale)
  }
  const release = (event: PointerEvent) => pointers.current.delete(event.pointerId)

  const onKeyDown = (event: KeyboardEvent) => {
    const step = cw / 20
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (!moves[event.key]) return
    event.preventDefault()
    move(...moves[event.key])
  }

  return (
    <Modal title="Ajustar imagen" icon="camera" onClose={onClose}>
      {!image ? (
        <Loading />
      ) : (
        <div className="space-y-4">
          <div
            tabIndex={0}
            role="group"
            aria-label="Arrastra o usa las flechas para mover la imagen"
            className="relative mx-auto w-full cursor-grab touch-none overflow-hidden rounded-control bg-bg select-none focus-visible:outline-2 focus-visible:outline-primary active:cursor-grabbing"
            style={{ aspectRatio: aspect, maxWidth: aspect <= 1 ? '18rem' : undefined }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
            }}
            onPointerMove={onPointerMove}
            onPointerUp={release}
            onPointerCancel={release}
            onWheel={(e) => changeZoom(zoom - e.deltaY / 500)}
            onKeyDown={onKeyDown}
          >
            <img
              src={image.src}
              alt=""
              draggable={false}
              className="absolute max-w-none"
              style={{ width: `${(iw / cw) * 100}%`, left: `${(-x / cw) * 100}%`, top: `${(-y / ch) * 100}%` }}
            />
            {/* Sombrea lo que queda fuera del círculo. */}
            <div aria-hidden className={cn('pointer-events-none absolute inset-0 border-2 border-on-primary', round && 'rounded-full shadow-[0_0_0_999px_var(--color-overlay)]')} />
          </div>

          <div className="flex items-center gap-3">
            <Icon name="search" className="size-4 text-muted" />
            <input
              type="range"
              aria-label="Acercar"
              min={1}
              max={MAX_ZOOM}
              step={0.01}
              value={zoom}
              onChange={(e) => changeZoom(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <Icon name="search" className="size-6 text-primary" />
          </div>

          <ButtonGroup end>
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button className="gap-2" onClick={() => onSave(cropImage(image, { x, y, width: cw, height: ch }, width, height))}>
              <Icon name="check" /> Guardar
            </Button>
          </ButtonGroup>
        </div>
      )}
    </Modal>
  )
}
