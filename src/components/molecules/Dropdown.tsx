import { useState, type ReactNode } from 'react'

interface Props {
  label: string
  trigger: ReactNode
  triggerClassName?: string
  children: (close: () => void) => ReactNode
}

export function Dropdown({ label, trigger, triggerClassName, children }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className="relative"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={triggerClassName}>
        {trigger}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-56 rounded-card border border-border bg-surface p-2 shadow-xl">{children(() => setOpen(false))}</div>
      )}
    </div>
  )
}
