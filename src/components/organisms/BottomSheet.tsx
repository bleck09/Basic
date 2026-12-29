import { useEffect, useRef, type ReactNode } from 'react'
import { useSwipeClose } from '@/lib/useSwipeClose'

/** Panel que sube desde abajo (celular). Se cierra tocando fuera o con Escape. */
export function BottomSheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useSwipeClose(ref, onClose)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    dialog?.focus() // sin marcar el primer enlace al abrir
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      data-drag
      aria-label={label}
      tabIndex={-1}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // El clic en el fondo llega con el propio <dialog> como destino.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="sheet outline-none mt-auto mb-0 max-h-[85vh] w-full max-w-full overflow-y-auto rounded-t-3xl bg-surface text-text backdrop:bg-overlay backdrop:backdrop-blur-sm"
    >
      <div className="px-5 pt-3 pb-8">
        <div aria-hidden className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-border" />
        {children}
      </div>
    </dialog>
  )
}
