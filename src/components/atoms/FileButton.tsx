import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { buttonStyles } from './buttonStyles'

interface Props {
  onFile: (file: File) => void
  children: ReactNode
  round?: boolean
  label?: string
  className?: string
}

/** Botón para elegir una imagen. */
export function FileButton({ onFile, children, round, label, className }: Props) {
  return (
    <label
      title={label}
      className={cn(buttonStyles(round ? 'primary' : 'secondary'), 'cursor-pointer gap-2 focus-within:outline-2 focus-within:outline-primary', round && 'size-9 rounded-full p-0!', className)}
    >
      {children}
      <input
        type="file"
        accept="image/*"
        aria-label={label}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFile(file)
          e.target.value = ''
        }}
      />
    </label>
  )
}
