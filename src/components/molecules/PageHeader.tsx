import { Icon } from '@/components/atoms/Icon'
import { appConfig } from '@/config/app'

/** Banner compacto para las hojas internas (crear, editar, detalle), con botón de volver. */
export function PageHeader({ title, subtitle, onBack }: { title: string; subtitle?: string; onBack: () => void }) {
  return (
    <section className="flex items-center gap-3 rounded-card bg-linear-to-r from-primary to-accent px-4 py-3 text-on-primary shadow-lg">
      <button
        type="button"
        aria-label="Volver"
        title="Volver"
        onClick={onBack}
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-on-primary/20 transition hover:-translate-x-0.5 hover:bg-on-primary/30 focus-visible:outline-2 focus-visible:outline-on-primary"
      >
        <Icon name="prev" className="size-5" />
      </button>
      <div className="min-w-0 flex-1">
        {subtitle && <p className="truncate text-xs font-semibold opacity-90">{subtitle}</p>}
        <h2 className="truncate text-xl font-bold">{title}</h2>
      </div>
      <img src={appConfig.illustration} alt="" className="mr-1 size-12 shrink-0 -rotate-6 rounded-control shadow-lg ring-2 ring-on-primary/30" />
    </section>
  )
}
