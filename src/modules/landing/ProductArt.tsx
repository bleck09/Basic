import { cn } from '@/lib/cn'

/** Emblema del producto (un corte de carne) sobre los colores del sistema. */
export function ProductArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 170" aria-hidden className={cn('text-on-primary', className)}>
      <path d="M26 62C40 24 92 8 138 20c34 9 54 36 50 68-4 34-36 46-62 46-22 0-30 22-60 22-38 0-62-30-56-62 2-12 12-20 16-32Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="6" />
      <path d="M40 68c12-28 56-42 94-32 27 7 41 27 38 50-3 24-27 33-49 33-24 0-33 21-58 21-27 0-45-21-41-44 2-11 11-17 16-28Z" fill="currentColor" fillOpacity="0.9" />
      <circle cx="136" cy="70" r="17" fill="var(--color-primary)" />
      <circle cx="136" cy="70" r="7" fill="currentColor" />
      <path d="M52 92c14-6 20 6 34 0M70 62c12 4 20-8 34-4M84 112c8-12 22-6 30-14" fill="none" stroke="var(--color-primary)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** El emblema dentro de un cuadro de color, para usar como logo. */
export function BrandMark() {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-linear-to-br from-primary to-accent p-1">
      <ProductArt className="w-full" />
    </span>
  )
}
