import { SocialIcon } from '@/components/atoms/SocialIcon'
import { asset } from '@/lib/asset'
import { cn } from '@/lib/cn'
import { useReveal } from '@/lib/useReveal'
import { offer } from '../content'

/** Los cortes en tablitas de madera; al tocar una se pregunta por WhatsApp. */
export function Offer({ ask }: { ask: (name: string) => string }) {
  const list = useReveal<HTMLDivElement>()
  return (
    <div ref={list} className="mx-auto flex min-h-svh max-w-[96rem] flex-col justify-center px-5 pt-24 pb-16 lg:px-12 lg:pt-28 lg:pb-8">
      {/* En computadora el título ocupa el primer lugar: con las 7 tablitas se llenan dos columnas. */}
      <div className="grid justify-items-center gap-y-8 lg:grid-cols-2 lg:items-center lg:gap-x-16 lg:gap-y-[7.5svh]">
        <h2 className="mb-5 text-center text-4xl leading-none font-bold tracking-[-0.05em] lg:mb-0 lg:text-[clamp(2.5rem,8.5svh,5.5rem)]">
          <span className="block">{offer.title}</span>
          <span className="halo relative -mt-[0.08em] block font-script text-[1.4em] leading-none font-normal tracking-normal text-accent">{offer.highlight}</span>
        </h2>
        {offer.cuts.map((c, i) => (
          <a
            key={c.name}
            data-reveal
            style={{ backgroundImage: `url(${asset('landing/tablita.webp')})` }}
            href={ask(c.name)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Preguntar por ${c.name}`}
            className={cn(
              'group relative flex h-24 w-full max-w-md items-center rounded-2xl bg-cover pr-3 text-on-primary shadow-xl shadow-shade/40 hover:shadow-2xl lg:h-[clamp(3.75rem,10.5svh,7rem)] lg:max-w-none lg:rounded-3xl lg:pr-8',
              i === 0 && 'lg:self-end',
            )}
          >
            {/* Solo la carne (foto transparente), entera y sobresaliendo un poco de la tabla. */}
            <img src={c.picture} alt="" loading="lazy" className="-ml-2 w-[44%] shrink-0 drop-shadow-xl transition group-hover:scale-105 lg:-ml-4 lg:w-[clamp(8rem,24svh,16rem)]" />
            <span className="min-w-0 flex-1 pl-2 font-display text-2xl font-bold tracking-wide uppercase [text-shadow:0_2px_4px_var(--color-shade)] lg:pl-8 lg:text-[clamp(1.75rem,5svh,3rem)]">{c.name}</span>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-whatsapp shadow-lg transition group-hover:scale-110 lg:size-14">
              <SocialIcon name="whatsapp" className="size-6 lg:size-8" />
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}
