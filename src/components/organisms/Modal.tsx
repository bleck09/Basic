import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { useSwipeClose } from '@/lib/useSwipeClose'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  /** Logo y título centrados, para confirmaciones. */
  centered?: boolean
  /** Icono de la cabecera; sin él se usa el logo. */
  icon?: IconName
}

export function Modal({ title, onClose, children, centered, icon }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useSwipeClose(ref, onClose)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    if (!centered) dialog?.focus() // sin marcar la X al abrir
    return () => dialog?.close()
  }, [centered])

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titleId}
      onCancel={(e) => {
        // Ignora el "cancel" de un selector de archivos o de una ventana interna.
        if (e.target !== e.currentTarget) return
        e.preventDefault()
        onClose()
      }}
      className={cn(
        'modal m-auto max-h-[92vh] w-full overflow-y-auto bg-surface text-text shadow-2xl outline-none backdrop:bg-overlay backdrop:backdrop-blur-sm',
        // Confirmación: siempre al centro. El resto, en celular, es una hoja que sube desde abajo.
        centered ? 'max-w-xs rounded-card p-6' : 'max-w-lg rounded-card max-sm:mb-0 max-sm:max-w-full max-sm:rounded-b-none max-sm:rounded-t-3xl',
        !centered && 'modal-sheet',
      )}
    >
      {centered ? (
        <>
          <div className="-mx-6 -mt-6 h-24 bg-linear-to-r from-primary to-accent" />
          <img src={appConfig.logo} alt="" className="relative mx-auto -mt-16 mb-2 size-28 drop-shadow-lg" />
          <h2 id={titleId} className="mb-3 text-center text-xl font-bold">
            {title}
          </h2>
          {children}
        </>
      ) : (
        <>
          <header data-drag className="relative overflow-hidden max-sm:touch-none bg-linear-to-r from-primary to-accent px-5 pt-5 pb-4 text-on-primary">
            <span aria-hidden className="absolute -right-6 -bottom-12 size-28 rounded-full bg-on-primary/15" />
            <span aria-hidden className="absolute top-2 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-on-primary/40 sm:hidden" />
            <div className="flex items-center gap-3 pt-1 pr-10">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-control bg-on-primary/20">
                {icon ? <Icon name={icon} className="size-5" /> : <img src={appConfig.logo} alt="" className="size-8 rounded-control" />}
              </span>
              <h2 id={titleId} className="min-w-0 truncate text-lg font-bold">
                {title}
              </h2>
            </div>
          </header>
          <div className="p-5 max-sm:pb-8">{children}</div>
        </>
      )}
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className={cn(
          'absolute right-4 flex size-9 items-center justify-center rounded-full text-on-primary transition hover:bg-on-primary/20',
          centered ? 'top-4' : 'top-7',
        )}
      >
        <Icon name="close" className="size-5" />
      </button>
    </dialog>
  )
}
