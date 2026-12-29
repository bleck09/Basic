import { useEffect, useRef } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { useSwipeClose } from '@/lib/useSwipeClose'

/** Una foto a pantalla completa. Se cierra con la X, tocando fuera, con "atrás" o arrastrando hacia abajo. */
export function ImageViewer({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useSwipeClose(ref, onClose)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    dialog?.focus()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      data-drag
      tabIndex={-1}
      aria-label={alt}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // El clic en el fondo llega con el propio <dialog> como destino.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 flex size-full max-h-none max-w-none touch-none items-center justify-center bg-transparent p-4 outline-none backdrop:bg-shade/90"
    >
      <img src={src} alt={alt} className="max-h-full w-full max-w-xl rounded-card object-contain" />
      <button type="button" aria-label="Cerrar" onClick={onClose} className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-on-primary/20 text-on-primary">
        <Icon name="close" className="size-6" />
      </button>
    </dialog>
  )
}
