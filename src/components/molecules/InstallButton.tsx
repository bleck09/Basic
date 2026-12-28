import { useState } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'
import { useInstall } from '@/lib/pwa'

/** Botón global "Instalar app"; no aparece si ya está instalada o el navegador no lo permite. */
export function InstallButton({ className }: { className?: string }) {
  const { available, ios, install } = useInstall()
  const [help, setHelp] = useState(false)
  if (!available) return null

  return (
    <div className={cn('text-center', className)}>
      <button
        type="button"
        onClick={() => (ios ? setHelp(!help) : void install())}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-soft px-5 py-3 text-sm font-bold text-primary transition hover:-translate-y-0.5"
      >
        <Icon name="download" /> Instalar app
      </button>
      {help && <p className="mt-2 text-xs text-muted">Toca Compartir y luego «Añadir a inicio».</p>}
    </div>
  )
}
