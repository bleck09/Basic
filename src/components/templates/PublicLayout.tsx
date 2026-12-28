import { useState, useSyncExternalStore } from 'react'
import { Link, Outlet } from 'react-router'
import { buttonStyles } from '@/components/atoms/buttonStyles'
import { Icon } from '@/components/atoms/Icon'
import { Logo } from '@/components/atoms/Logo'
import { cn } from '@/lib/cn'
import { useAuth } from '@/modules/auth/useAuth'
import { brand, sections } from '@/modules/landing/content'
import { BrandMark } from '@/modules/landing/ProductArt'

const watchScroll = (notify: () => void) => {
  window.addEventListener('scroll', notify, { passive: true })
  return () => window.removeEventListener('scroll', notify)
}

/** Sección que se está viendo, para marcarla en la barra. */
const currentSection = () => sections.findLast((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) <= 160)?.id

export function PublicLayout() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const scrolled = useSyncExternalStore(watchScroll, () => window.scrollY > 24)
  const floating = scrolled || open
  const active = useSyncExternalStore(watchScroll, currentSection)
  const links = sections.map((s) => (
    <a key={s.id} href={`/#${s.id}`} onClick={() => setOpen(false)} className={cn('rounded-full px-3 py-2 text-sm font-semibold transition hover:text-primary', active === s.id && 'bg-primary-soft text-primary')}>
      {s.label}
    </a>
  ))

  return (
    <div className="min-h-screen">
      {/* Arriba se funde con la portada; al bajar se vuelve una barra flotante al centro. */}
      <header className="fixed inset-x-0 top-0 z-30 px-3 pt-3">
        <div className={cn('mx-auto rounded-3xl border transition-all duration-500', floating ? 'max-w-4xl border-border bg-surface/95 shadow-xl backdrop-blur' : 'max-w-full border-transparent')}>
          <div className="flex items-center gap-2 px-3 py-2 md:px-5">
            <Link to="/" className="mr-auto">
              <Logo
                name={brand.name}
                subtitle={brand.subtitle}
                mark={brand.logo ? <img src={brand.logo} alt="" className="size-10 rounded-control" /> : <BrandMark />}
              />
            </Link>
            <nav aria-label="Secciones" className="mr-2 hidden items-center gap-1 md:flex">
              {links}
            </nav>
            <Link to={user ? '/app' : '/login'} className={`${buttonStyles()} rounded-full px-4 font-bold md:px-5`}>
              {user ? 'Ir al panel' : 'Ingresar'}
            </Link>
            <button type="button" aria-label="Menú" aria-expanded={open} onClick={() => setOpen(!open)} className="flex size-10 items-center justify-center rounded-full border border-border bg-surface md:hidden">
              <Icon name={open ? 'close' : 'menu'} className="size-5" />
            </button>
          </div>
          {open && (
            <nav aria-label="Menú" className="flex flex-col border-t border-border px-3 py-2 md:hidden">
              {links}
            </nav>
          )}
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
