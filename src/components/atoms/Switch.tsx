import { cn } from '@/lib/cn'

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative h-7 w-12 shrink-0 rounded-full transition', checked ? 'bg-primary' : 'bg-muted/40')}
    >
      <span className={cn('absolute top-1 left-1 size-5 rounded-full bg-on-primary shadow transition', checked && 'translate-x-5')} />
    </button>
  )
}
