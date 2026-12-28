import { cn } from '@/lib/cn'

const sizes = { sm: 'size-10 text-sm', lg: 'size-24 text-2xl' }

/** Imagen redonda; sin foto muestra las iniciales. */
export function Avatar({ src, name, size = 'sm' }: { src?: string; name: string; size?: keyof typeof sizes }) {
  const base = cn('shrink-0 rounded-full', sizes[size])
  if (src) return <img src={src} alt={name} className={cn(base, 'object-cover')} />
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
  return (
    <span aria-hidden className={cn(base, 'flex items-center justify-center bg-primary-soft font-semibold text-primary')}>
      {initials.toUpperCase()}
    </span>
  )
}
