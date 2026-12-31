import { useState } from 'react'
import { SocialIcon } from '@/components/atoms/SocialIcon'
import { Layer } from '@/components/organisms/Layer'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { brand, hours } from '../content'
import { Anatomy } from '../sections/Anatomy'
import { Cuts } from '../sections/Cuts'
import { Footer } from '../sections/Footer'
import { Hero } from '../sections/Hero'
import { Location } from '../sections/Location'
import { Offer } from '../sections/Offer'

/** Hoja redondeada que monta sobre la anterior. */
const sheet = '-mt-10 rounded-t-[2.5rem] shadow-[0_-1.5rem_3rem_var(--color-overlay)]'

const whatsapp = (message: string) => `https://wa.me/591${appConfig.company.phone}?text=${encodeURIComponent(message)}`
const hello = whatsapp(`Hola ${brand.name}, quiero hacer un pedido.`)
const ask = (cut: string) => whatsapp(`Hola ${brand.name}, quiero preguntar por: ${cut}.`)

export function LandingPage() {
  const [now] = useState(() => new Date())
  const today = hours.find((h) => h.days.includes(now.getDay()))
  const time = now.toTimeString().slice(0, 5)
  const isOpen = !!today?.open && time >= today.open && time < today.close

  const status = (
    <span className="inline-flex items-center gap-2 text-sm font-bold">
      <span aria-hidden className={cn('size-2.5 rounded-full', isOpen ? 'bg-success motion-safe:animate-pulse' : 'bg-danger')} />
      {isOpen ? `Abierto hasta las ${today?.close}` : today?.open ? 'Cerrado ahora' : 'Hoy descansamos'}
    </span>
  )

  return (
    <div className="landing overflow-x-clip">
      <Layer effect="stack" className="bg-bg">
        <Hero />
      </Layer>

      <Layer id="cortes" className="rounded-t-[2.5rem] bg-bg shadow-[0_-1.5rem_3rem_var(--color-overlay)]">
        <Offer ask={ask} />
      </Layer>

      <Layer id="productos" effect="stack" className="bg-surface">
        <Cuts ask={ask} />
      </Layer>

      {/* Fondo claro entre las dos secciones con foto, para que no se junten. */}
      <Layer id="despiece" className={`${sheet} bg-surface`}>
        <Anatomy />
      </Layer>

      <Layer id="ubicacion" className="bg-surface">
        <Location today={today} status={status} />
      </Layer>

      <Footer year={now.getFullYear()} whatsapp={hello} />

      {/* Botón flotante de WhatsApp. */}
      <a href={hello} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="fixed right-4 bottom-4 z-30 flex size-14 items-center justify-center rounded-full bg-whatsapp text-on-primary shadow-2xl transition hover:scale-110">
        <SocialIcon name="whatsapp" className="size-8" />
      </a>
    </div>
  )
}
