import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'
import { dismissToast, getToasts, subscribeToasts } from '@/lib/toast'

/** Se monta una sola vez. Usa "popover" para verse también encima de las ventanas. */
export function Toaster() {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    if (!box?.showPopover) return
    // Al reabrirse queda por encima de cualquier ventana abierta.
    if (box.matches(':popover-open')) box.hidePopover()
    if (toasts.length) box.showPopover()
  }, [toasts])

  return (
    <div ref={ref} popover="manual" role="status" className="fixed inset-x-3 top-3 bottom-auto m-0 ml-auto w-auto max-w-sm overflow-visible bg-transparent p-0 text-text sm:right-4 sm:left-auto sm:w-80">
      <ul className="space-y-2">
        {toasts.map((t) => (
          <li key={t.id} className="toast flex items-center gap-3 rounded-card border border-border bg-surface p-3 shadow-xl">
            <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full text-on-primary', t.tone === 'success' ? 'bg-success' : 'bg-danger')}>
              <Icon name={t.tone === 'success' ? 'check' : 'close'} />
            </span>
            <p className="min-w-0 flex-1 text-sm font-bold">{t.message}</p>
            <button type="button" aria-label="Cerrar aviso" onClick={() => dismissToast(t.id)} className="text-muted hover:text-text">
              <Icon name="close" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
