import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

/** Pasos numerados de un formulario largo. "current" empieza en 0. */
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex">
      {steps.map((step, i) => (
        <li key={step} aria-current={i === current ? 'step' : undefined} className="relative flex flex-1 flex-col items-center gap-1">
          {i > 0 && <span aria-hidden className={cn('absolute top-4 right-1/2 -left-1/2 h-0.5', i <= current ? 'bg-primary' : 'bg-border')} />}
          <span
            className={cn(
              'relative z-10 flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold transition',
              i <= current ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-muted',
              i === current && 'ring-4 ring-primary-soft',
            )}
          >
            {i < current ? <Icon name="check" /> : i + 1}
          </span>
          <span className={cn('text-xs font-bold', i === current ? 'text-primary' : 'text-muted')}>{step}</span>
        </li>
      ))}
    </ol>
  )
}
