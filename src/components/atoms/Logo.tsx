import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'

/** Logo con el nombre. `light` = sobre fondo de color; si no, sobre la barra clara. */
export function Logo({ light }: { light?: boolean }) {
  if (light) return <img src={appConfig.fullLogo} alt={appConfig.name} className="mx-auto mt-2 w-full max-w-40 shrink-0 drop-shadow-lg" />

  // En modo oscuro la barra es oscura y necesita la versión de letras blancas.
  const size = 'h-12 w-auto md:h-14'
  return (
    <>
      <img src={appConfig.fullLogoLight} alt={appConfig.name} className={cn(size, 'in-data-[theme=dark]:hidden')} />
      <img src={appConfig.fullLogo} alt={appConfig.name} className={cn(size, 'hidden in-data-[theme=dark]:block')} />
    </>
  )
}
