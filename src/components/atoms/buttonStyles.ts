import { cn } from '@/lib/cn'

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border border-border bg-secondary text-on-secondary hover:bg-secondary-hover',
  danger: 'bg-danger text-on-primary hover:opacity-90',
}

export type ButtonVariant = keyof typeof variants

/** También sirve para dar aspecto de botón a un <Link>. */
export const buttonStyles = (variant: ButtonVariant = 'primary') =>
  cn(
    'inline-flex items-center justify-center rounded-control px-4 py-2 text-sm font-medium transition',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50',
    variants[variant],
  )
