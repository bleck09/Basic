import { asset } from '@/lib/asset'
import { useState, type CSSProperties } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { SocialIcon } from '@/components/atoms/SocialIcon'
import { Layer } from '@/components/organisms/Layer'
import { Parallax } from '@/components/organisms/Parallax'
import { Showcase } from '@/components/organisms/Showcase'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { about, brand, hours, location, photoCredits, products, services, social, steps, zones } from '../content'
import { Community } from '../sections/Community'
import { Hero } from '../sections/Hero'
import { OrderModal, type Customer } from '../sections/OrderModal'

const pill = 'inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 font-bold transition hover:-translate-y-0.5'
const solid = `${pill} bg-linear-to-r from-primary to-accent text-on-primary shadow-lg`
/** Hoja redondeada que monta sobre la anterior. */
const sheet = '-mt-10 rounded-t-[2.5rem] shadow-[0_-1.5rem_3rem_var(--color-overlay)]'
const card = 'rounded-card border border-border bg-surface shadow-sm'
const round = 'flex size-9 items-center justify-center rounded-full font-bold transition'

const whatsapp = (message: string) => `https://wa.me/591${appConfig.company.phone}?text=${encodeURIComponent(message)}`
const hello = whatsapp(`Hola ${brand.name}, quiero hacer un pedido.`)
const networks = social.filter((s) => s.url)

export function LandingPage() {
  const map = encodeURIComponent(location.map)
  const [now] = useState(() => new Date())
  const today = hours.find((h) => h.days.includes(now.getDay()))
  const time = now.toTimeString().slice(0, 5)
  const isOpen = !!today && time >= today.open && time < today.close

  // Pedido del cliente: se envía ya escrito por WhatsApp.
  const [order, setOrder] = useState<Record<string, number>>({})
  const add = (name: string, step: number) => setOrder((o) => ({ ...o, [name]: Math.max(0, (o[name] ?? 0) + step) }))
  // Lo que se vende por kilo se puede pedir de medio en medio.
  const half = (unit: string) => (unit === 'kg' ? 0.5 : 1)
  const amount = (n: number) => (n % 1 ? `${Math.floor(n) || ''}½` : String(n))
  const chosen = products.filter((p) => order[p.name])
  const items = chosen.map((p) => ({ name: p.name, picture: p.picture, amount: `${amount(order[p.name])} ${p.unit}` }))
  const [reviewing, setReviewing] = useState(false)
  const [customer, setCustomer] = useState<Customer>({ name: '', delivery: false, address: '' })
  const send = (message: string) => {
    window.open(whatsapp(message), '_blank', 'noopener,noreferrer')
    setReviewing(false)
  }

  const status = (
    <span className="inline-flex items-center gap-2 text-sm font-bold">
      <span aria-hidden className={cn('size-2.5 rounded-full', isOpen ? 'bg-success motion-safe:animate-pulse' : 'bg-danger')} />
      {isOpen ? `Abierto hasta las ${today.close}` : 'Cerrado ahora'}
    </span>
  )

  return (
    <div className="overflow-x-clip">
      <Layer effect="stack" className="bg-bg">
        <Hero status={status} />
      </Layer>

      <Layer id="nosotros" className="rounded-t-[2.5rem] bg-bg shadow-[0_-1.5rem_3rem_var(--color-overlay)]">
        {/* Cinta con los productos. */}
        <div aria-hidden className="overflow-hidden bg-linear-to-r from-primary to-accent py-4 text-on-primary shadow-xl">
          <div className="marquee flex w-max gap-10 text-2xl font-bold uppercase">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex gap-10">
                {[...products, ...products].map((p, i) => (
                  <span key={i} className="flex items-center gap-3 whitespace-nowrap">
                    <img src={p.picture} alt="" className="size-10 rounded-full object-cover ring-2 ring-on-primary/60" /> {p.name}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto flex min-h-svh max-w-6xl flex-col justify-center gap-8 px-5 py-16">
          <div className="grid items-center gap-10 md:grid-cols-2">
            {/* Dos fotos que se mueven a distinta velocidad. */}
            <div className="relative mx-auto h-80 w-full max-w-md md:h-[26rem]">
              <img src={location.photo} alt={`Local de ${brand.name}`} className="absolute top-0 left-0 h-4/5 w-4/5 rounded-3xl object-cover shadow-2xl motion-safe:translate-y-[calc(var(--enter,0)*6rem)]" />
              <img src={asset('landing/corte.webp')} alt="" className="absolute right-0 bottom-0 h-1/2 w-3/5 rounded-3xl border-4 border-surface object-cover shadow-2xl motion-safe:translate-y-[calc(var(--enter,0)*14rem)]" />
            </div>
            <div className="space-y-6">
              <h2 className="text-4xl font-bold tracking-tight md:text-6xl">{about.title}</h2>
              <p className="text-lg text-muted">{about.text}</p>
              <ul className="space-y-3">
                {about.points.map((p) => (
                  <li key={p.title} className={`${card} flex items-center gap-4 p-4 transition hover:translate-x-2 hover:shadow-xl`}>
                    <span className="flex size-12 shrink-0 -rotate-6 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-accent text-on-primary shadow-lg">
                      <Icon name={p.icon} className="size-6" />
                    </span>
                    <span>
                      <span className="block font-bold">{p.title}</span>
                      <span className="block text-sm text-muted">{p.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {/* Mapa dibujado con las zonas de reparto. */}
          <div className="relative h-56 md:h-64">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(var(--color-primary)_1.5px,transparent_1.5px)] bg-size-[14px_14px] opacity-25 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_72%)]" />
            {zones.map((z, i) => (
              <div key={z.name} className="float absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1" style={{ left: `${z.x}%`, top: `${z.y}%`, animationDelay: `-${i * 1.2}s` }}>
                <span aria-hidden className="flex size-14 items-center justify-center rounded-full border-4 border-surface bg-primary-soft text-2xl shadow-xl md:size-20 md:text-4xl">
                  <img src={z.picture} alt="" className="size-full rounded-full object-cover" />
                </span>
                <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold shadow-md">{z.name}</span>
              </div>
            ))}
          </div>
        </div>
      </Layer>

      <Layer id="productos" effect="zoom" className="bg-surface">
        <Showcase
          label="Nuestras carnes"
          slides={products.map((p) => ({ ...p, title: p.name, text: p.detail, image: p.picture }))}
          header={(show) => (
            <header className="space-y-4">
              <p className="text-xs font-bold tracking-widest uppercase max-md:hidden">Arma tu pedido</p>
              <h2 className="text-2xl font-bold md:text-4xl">Nuestras carnes</h2>
              <ol className="flex flex-wrap gap-2 max-md:hidden">
                {steps.map((step, i) => (
                  <li key={step} className="flex items-center gap-2 rounded-full bg-on-primary/10 py-1 pr-4 pl-1 text-sm font-semibold backdrop-blur">
                    <span className="flex size-7 items-center justify-center rounded-full bg-on-primary font-bold text-primary">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              {chosen.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold tracking-widest uppercase">Tu pedido</p>
                  <ul aria-live="polite" className="flex flex-wrap gap-2">
                    {chosen.map((p) => (
                      <li key={p.name}>
                        <button type="button" onClick={() => show(products.indexOf(p))} className="flex items-center gap-2 rounded-full bg-surface py-1 pr-3 pl-1 text-sm text-text shadow-lg">
                          <img src={p.picture} alt="" className="size-8 rounded-full object-cover" />
                          <span className="font-bold text-primary">
                            {amount(order[p.name])} {p.unit}
                          </span>
                          {p.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </header>
          )}
          badge={(p) => (order[p.name] ? `${amount(order[p.name])} ${p.unit}` : undefined)}
          action={(p) =>
            order[p.name] ? (
              <div className="flex w-full max-w-56 items-center justify-between rounded-full bg-surface p-1 text-text shadow-xl">
                <button type="button" aria-label={`Quitar ${p.name}`} onClick={() => add(p.name, -half(p.unit))} className={`${round} bg-primary-soft text-primary`}>
                  −
                </button>
                <span className="font-bold">
                  {amount(order[p.name])} {p.unit}
                </span>
                <button type="button" aria-label={`Sumar ${p.name}`} onClick={() => add(p.name, half(p.unit))} className={`${round} bg-primary text-on-primary`}>
                  +
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => add(p.name, 1)} className={`${pill} bg-surface text-primary shadow-xl`}>
                <Icon name="cart" /> Agregar al pedido
              </button>
            )
          }
        />
      </Layer>

      {/* Fondo claro entre las dos secciones con foto, para que no se junten. */}
      <Layer id="atencion" effect="cascade" className={`${sheet} bg-bg`}>
        <div className="relative flex min-h-svh items-center px-5 py-24">
          <div aria-hidden className="absolute -top-24 -left-24 size-96 rounded-full bg-primary opacity-15 blur-3xl" />
          <div aria-hidden className="absolute -right-24 -bottom-24 size-96 rounded-full bg-accent opacity-15 blur-3xl" />
          <div className="relative mx-auto w-full max-w-5xl space-y-10">
            <header className="space-y-3 text-center">
              <p className="text-xs font-bold tracking-widest text-primary uppercase">Te esperamos</p>
              <h2 className="text-4xl font-bold tracking-tight md:text-6xl">Horarios</h2>
              <p className={`${card} inline-block rounded-full px-4 py-2`}>{status}</p>
            </header>
            <dl className="grid gap-4 md:grid-cols-3">
              {hours.map((h, i) => (
                <div key={h.label} data-item style={{ '--i': i } as CSSProperties} className={cn('rounded-3xl p-6 text-center transition hover:-translate-y-2', h === today ? 'bg-linear-to-br from-primary to-accent text-on-primary shadow-2xl' : `${card} rounded-3xl`)}>
                  <dt className="font-semibold">
                    {h.label}
                    {h === today && <span className="ml-2 rounded-full bg-on-primary px-2 py-0.5 text-xs font-bold text-primary">Hoy</span>}
                  </dt>
                  <dd className="mt-2 text-4xl font-bold">{h.open}</dd>
                  <dd className="text-sm opacity-80">hasta las {h.close}</dd>
                </div>
              ))}
            </dl>
            <ul className="flex flex-wrap justify-center gap-3">
              {services.map((s) => (
                <li key={s.label} className={`${card} flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold`}>
                  <Icon name={s.icon} className="size-5 text-primary" /> {s.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Layer>

      {/* Foto del local quieta al fondo; el contenido pasa por encima. */}
      <Layer id="ubicacion" effect="sides" className={`${sheet} bg-shade`}>
        <Parallax image={location.photo} alt={`Mostrador de ${brand.name}`} className="flex min-h-svh items-center rounded-t-[2.5rem] px-5 pt-32 pb-12">
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-6 md:grid-cols-[1fr_1.3fr] md:gap-10">
            <header data-from="left" className="space-y-2 text-on-primary max-md:text-center">
              <p className="text-xs font-bold tracking-widest uppercase">{location.city}</p>
              <h2 className="text-4xl font-bold tracking-tight md:text-6xl">Ven a visitarnos</h2>
            </header>
            {/* En el simulador de celular del navegador el mapa se ve a medias; en el teléfono no. */}
            <div className={`${card} overflow-hidden rounded-3xl shadow-2xl motion-safe:translate-y-[calc(var(--enter,0)*8rem)]`}>
              <iframe title="Mapa" loading="lazy" src={`https://www.google.com/maps?q=${map}&z=16&output=embed`} referrerPolicy="no-referrer-when-downgrade" className="block h-[30svh] min-h-48 w-full border-0 md:h-80" />
              <div className="space-y-4 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-accent text-on-primary">
                    <Icon name="pin" className="size-5" />
                  </span>
                  <p className="min-w-0">
                    <span className="block truncate font-bold">{appConfig.company.address}</span>
                    {status}
                  </p>
                </div>
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${map}`} target="_blank" rel="noreferrer" className={`${solid} w-full`}>
                  Cómo llegar <Icon name="next" />
                </a>
              </div>
            </div>
          </div>
        </Parallax>
      </Layer>

      <Layer id="contacto" effect="pop" className="bg-surface">
        <div className="flex min-h-svh flex-col">
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-24">
        <Community title="Únete a la mesa" networks={[{ name: 'whatsapp', label: 'WhatsApp', url: hello, color: 'bg-whatsapp' }, ...networks]} />
          </div>

      <footer className="bg-linear-to-r from-primary to-accent px-5 pt-10 pb-24 text-center text-on-primary">
        <img src={appConfig.fullLogo} alt={brand.name} loading="lazy" className="mx-auto mb-3 w-72 drop-shadow-xl" />
        <p className="text-sm">
          {appConfig.company.address} · {appConfig.company.phone}
        </p>
        <p className="mt-4 text-xs opacity-80">
          © {now.getFullYear()} {brand.name}
        </p>
        {photoCredits && <p className="mt-2 text-xs opacity-70">{photoCredits}</p>}
      </footer>
        </div>
      </Layer>

      {/* Botón flotante: WhatsApp, o el pedido cuando ya hay algo elegido. */}
      <div className="fixed right-4 bottom-4 z-30 flex items-center gap-2 max-sm:left-4 max-sm:justify-end">
        {chosen.length > 0 ? (
          <>
            <button type="button" aria-label="Vaciar pedido" onClick={() => setOrder({})} className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-surface shadow-xl">
              <Icon name="trash" className="size-5 text-danger" />
            </button>
            <button type="button" onClick={() => setReviewing(true)} className={`${pill} bg-whatsapp text-on-primary shadow-2xl max-sm:flex-1`}>
              <SocialIcon name="whatsapp" className="size-6" /> Enviar pedido ({chosen.length})
            </button>
          </>
        ) : (
          <a href={hello} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="flex size-14 items-center justify-center rounded-full bg-whatsapp text-on-primary shadow-2xl transition hover:scale-110">
            <SocialIcon name="whatsapp" className="size-8" />
          </a>
        )}
      </div>

      {reviewing && chosen.length > 0 && (
        <OrderModal
          items={items}
          onStep={(name, direction) => add(name, direction * half(products.find((p) => p.name === name)!.unit))}
          customer={customer}
          onCustomer={setCustomer}
          onSend={send}
          onClose={() => setReviewing(false)}
        />
      )}
    </div>
  )
}
