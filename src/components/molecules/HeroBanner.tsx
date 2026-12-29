import type { ReactNode } from 'react'
import { appConfig } from '@/config/app'

interface Props {
  label: string
  value: string | number
  caption?: string
  children?: ReactNode
  /** Franja blanca pegada debajo (pestañas, por ejemplo). */
  footer?: ReactNode
}

/** Banner de resumen con la ilustración del sistema. */
export function HeroBanner({ label, value, caption, children, footer }: Props) {
  const banner = (
    <div className="flex items-center justify-between gap-4 bg-linear-to-r from-primary to-accent p-5 text-on-primary short:py-2">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        {/* El dato y su explicación van en la misma fila. */}
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-4xl font-bold short:text-3xl">{value}</span>
          {caption && <span className="text-sm font-semibold">{caption}</span>}
        </p>
        {children && <div className="mt-3 short:mt-1">{children}</div>}
      </div>
      <img src={appConfig.illustration} alt="" className="w-28 shrink-0 drop-shadow-xl sm:mr-4 sm:w-48 short:w-28!" />
    </div>
  )
  return (
    <section className="overflow-hidden rounded-card bg-surface shadow-lg">
      {banner}
      {footer}
    </section>
  )
}
