import { Icon, type IconName } from '@/components/atoms/Icon'
import { SocialLogo } from '@/components/atoms/SocialIcon'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { brand, developer, hero, hours, location, sections, social } from '../content'
import type { ReactNode } from 'react'

function Column({ title, className, titleClass, children }: { title: string; className?: string; titleClass?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <h3 className={cn('mb-4 text-xs font-bold tracking-widest uppercase after:mt-2 after:block after:h-0.5 after:w-8 after:rounded-full after:bg-on-primary/40', titleClass)}>{title}</h3>
      {children}
    </div>
  )
}

function Row({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <span className="flex gap-2.5">
      <Icon name={icon} className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </span>
  )
}

/**
 * Pie de la página: la marca a la izquierda, columnas con título y las redes a la derecha.
 * En celular solo marca y redes: lo demás ya está arriba y en el menú.
 */
export function Footer({ year, whatsapp }: { year: number; whatsapp: string }) {
  const networks = [{ name: 'whatsapp' as const, label: 'WhatsApp', handle: appConfig.company.phone, url: whatsapp }, ...social.filter((s) => s.url)]

  return (
    <footer id="contacto" className="relative bg-linear-to-r from-primary to-accent px-5 pt-8 pb-5 text-sm text-on-primary md:px-8 md:pt-12 md:pb-6 xl:px-14">
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-4 md:gap-y-9 xl:grid-cols-[1.6fr_0.8fr_1.1fr_1.1fr_1fr] xl:gap-x-10">
        <div className="col-span-full text-center xl:col-span-1 xl:text-left">
          <img src={appConfig.fullLogo} alt={brand.name} loading="lazy" className="mx-auto w-48 drop-shadow-xl md:w-64 xl:mx-0" />
          <p className="mt-2 font-semibold md:mt-3">
            {hero.place} {hero.city}
          </p>
        </div>

        <Column title="Secciones" className="max-md:hidden">
          <ul className="space-y-2.5">
            {sections
              .filter((section) => section.id !== 'contacto')
              .map((section) => (
                <li key={section.id}>
                  <a href={`/#${section.id}`} className="opacity-90 transition hover:opacity-100 hover:underline">
                    {section.label}
                  </a>
                </li>
              ))}
          </ul>
        </Column>

        <Column title="Horario" className="max-md:hidden">
          <Row icon="clock">
            {hours.map((h) => (
              <span key={h.label} className="mb-2 block">
                <span className="block opacity-80">{h.label}</span>
                <strong className="block">{h.open ? `${h.open} a ${h.close}` : 'Descanso'}</strong>
              </span>
            ))}
          </Row>
        </Column>

        <Column title="Visítanos" className="max-md:hidden">
          <a href={location.link} target="_blank" rel="noreferrer" className="block transition hover:underline">
            <Row icon="pin">{appConfig.company.address}</Row>
          </a>
        </Column>

        <Column title="Redes sociales" titleClass="max-md:hidden" className="xl:justify-self-end">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-3 md:flex-col">
            {networks.map((n) => (
              <li key={n.name}>
                <a href={n.url} target="_blank" rel="noreferrer" aria-label={`${n.label}: ${n.handle ?? brand.name}`} className="group flex items-center gap-2 font-bold md:gap-3">
                  <SocialLogo name={n.name} className="transition group-hover:-translate-y-0.5 max-md:size-9" />
                  <span className={cn('group-hover:underline', n.name === 'whatsapp' && 'md:text-base md:tracking-wide')}>{n.handle ?? n.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </Column>
      </div>

      {/* A la derecha queda libre el espacio del botón flotante. */}
      <div className="mt-6 flex flex-col items-center gap-1 border-t border-on-primary/20 pt-4 text-xs opacity-80 md:flex-row md:mt-9 md:justify-between md:pr-20">
        <p>
          © {year} {brand.name}
        </p>
        <p>
          Desarrollado por{' '}
          {developer.url ? (
            <a href={developer.url} target="_blank" rel="noreferrer" className="font-bold underline">
              {developer.name}
            </a>
          ) : (
            <strong>{developer.name}</strong>
          )}
        </p>
      </div>
    </footer>
  )
}
