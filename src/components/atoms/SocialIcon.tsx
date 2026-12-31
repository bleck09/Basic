import { cn } from '@/lib/cn'

const icons = {
  whatsapp: (
    <>
      <path d="M12 3a9 9 0 0 0-7.800 13.500L3 21l4.600-1.200A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinejoin="round" />
      <path d="M9 7.800c.300-.200.800-.200 1 .200l.900 2c.100.300-.500.900-.600 1.100.700 1.500 1.900 2.600 3.400 3.300.300-.300.800-1.100 1.100-1.100l2 1c.100.800-.500 1.900-1.700 2-1.100.200-3-.300-4.900-2s-2.500-3.600-2.400-4.600c.100-.900.700-1.600 1.200-1.900Z" />
    </>
  ),
  facebook: <path d="M13.500 22v-8.200h2.700l.400-3.200h-3.100V8.500c0-.900.300-1.500 1.600-1.500h1.700V4.100c-.300 0-1.300-.100-2.500-.100-2.400 0-4.100 1.500-4.100 4.200v2.400H7.500v3.200h2.700V22Z" />,
  tiktok: <path d="M16.200 2.500c.3 2.400 1.900 4.200 4.300 4.400v3.200c-1.600 0-3-.500-4.200-1.300v6.400c0 3.600-2.600 6.200-6 6.200s-5.800-2.500-5.800-5.700c0-3.600 3-6.200 6.600-5.700v3.300c-1.7-.5-3.3.600-3.3 2.400 0 1.400 1.100 2.500 2.500 2.500 1.600 0 2.700-1.100 2.700-2.900V2.500Z" />,
  instagram: (
    <>
      <rect x="3.500" y="3.500" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.900" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.900" />
      <circle cx="17.200" cy="6.900" r="1.300" />
    </>
  ),
}

export type SocialName = keyof typeof icons

/** Iconos globales de redes sociales. */
export function SocialIcon({ name, className }: { name: SocialName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn('size-5', className)}>
      {icons[name]}
    </svg>
  )
}

/** Logo redondo con los colores oficiales de la red. */
export function SocialLogo({ name, className }: { name: SocialName; className?: string }) {
  const color = { whatsapp: 'bg-whatsapp-logo', facebook: 'bg-facebook', tiktok: 'bg-tiktok', instagram: 'bg-instagram' }[name]
  return (
    <span className={cn('relative flex size-10 shrink-0 items-center justify-center rounded-full text-on-primary shadow-lg', color, className)}>
      {name === 'tiktok' ? (
        // La nota de TikTok lleva un borde celeste a un lado y rojo al otro.
        <span className="relative size-5">
          <SocialIcon name={name} className="absolute inset-0 -translate-x-[1.5px] -translate-y-px text-tiktok-cyan" />
          <SocialIcon name={name} className="absolute inset-0 translate-x-[1.5px] translate-y-px text-tiktok-red" />
          <SocialIcon name={name} className="absolute inset-0" />
        </span>
      ) : (
        <SocialIcon name={name} className="size-6" />
      )}
    </span>
  )
}
