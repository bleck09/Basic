import { useEffect, useRef } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { appConfig } from '@/config/app'

/** Mientras se guarda: el logo con un aro girando; al terminar, el check con su mensaje. */
export function SavingScreen({ done }: { done?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      // No se puede cerrar a medias.
      onCancel={(e) => e.preventDefault()}
      className="m-auto w-64 rounded-card bg-surface p-6 text-center text-text shadow-2xl outline-none backdrop:bg-overlay backdrop:backdrop-blur-sm"
    >
      <div role="status" className="flex flex-col items-center gap-4">
        {done ? (
          <span className="flex size-28 items-center justify-center rounded-full bg-success text-on-primary motion-safe:animate-[pop-in_0.35s_ease-out]">
            <Icon name="check" className="size-14" />
          </span>
        ) : (
          // Del mismo tamaño que el check, para que la ventana no salte.
          <span className="relative flex size-28 items-center justify-center">
            <span className="absolute inset-0 animate-spin rounded-full border-6 border-primary-soft border-t-primary" />
            <img src={appConfig.logo} alt="" className="size-20 rounded-full object-contain motion-safe:animate-pulse" />
          </span>
        )}
        <p className="text-lg font-bold">{done || 'Guardando...'}</p>
      </div>
    </dialog>
  )
}
