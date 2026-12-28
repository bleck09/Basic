import type { ReactNode } from 'react'
import { appConfig } from '@/config/app'

interface Props {
  label: string
  value: string | number
  caption?: string
  children?: ReactNode
}

/** Banner de resumen con la ilustración del sistema. */
export function HeroBanner({ label, value, caption, children }: Props) {
  return (
    <section className="flex items-center justify-between gap-4 rounded-card bg-linear-to-r from-primary to-accent p-5 text-on-primary shadow-lg">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-4xl font-bold">{value}</p>
        {caption && <p className="text-sm font-semibold">{caption}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
      <img src={appConfig.illustration} alt="" className="size-20 shrink-0 -rotate-6 rounded-card shadow-xl ring-4 ring-on-primary/30 sm:mr-4 sm:size-28" />
    </section>
  )
}
