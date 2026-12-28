import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  /** Logo y título centrados, para confirmaciones. */
  centered?: boolean
}

export function Modal({ title, onClose, children, centered }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className={cn(
        'm-auto max-h-[95vh] w-full overflow-y-auto rounded-card bg-surface p-6 text-text shadow-2xl backdrop:bg-overlay backdrop:backdrop-blur-sm',
        centered ? 'max-w-xs' : 'max-w-md',
      )}
    >
      {centered && (
        <>
          <div className="-mx-6 -mt-6 h-24 bg-linear-to-r from-primary to-accent" />
          <img src={appConfig.logo} alt="" className="relative mx-auto -mt-10 mb-4 size-20 rounded-card shadow-lg ring-4 ring-surface" />
        </>
      )}
      <h2 id={titleId} className={cn('mb-3 font-bold', centered ? 'text-center text-xl' : 'pr-8 text-lg')}>
        {title}
      </h2>
      {children}
      <button type="button" aria-label="Cerrar" onClick={onClose} className={cn('absolute top-4 right-4', centered ? 'text-on-primary/80 hover:text-on-primary' : 'text-muted hover:text-text')}>
        <Icon name="close" className="size-5" />
      </button>
    </dialog>
  )
}
