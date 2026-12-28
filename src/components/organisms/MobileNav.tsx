import { NavLink, useLocation } from 'react-router'
import { Icon, type IconName } from '@/components/atoms/Icon'
import type { MenuItem } from '@/config/menu'
import { cn } from '@/lib/cn'

const base = 'flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-xs font-bold'

function Content({ icon, label }: { icon: IconName; label: string }) {
  return (
    <>
      <Icon name={icon} className="size-5" />
      <span className="max-w-full truncate">{label}</span>
    </>
  )
}

/** Barra inferior flotante del celular. */
export function MobileNav({ items, more, onMore }: { items: MenuItem[]; more: MenuItem[]; onMore: () => void }) {
  const { pathname } = useLocation()
  const inMore = more.some((item) => pathname.startsWith(item.to))

  return (
    <nav aria-label="Principal" className="fixed inset-x-3 bottom-3 z-20 flex gap-1 rounded-3xl bg-linear-to-r from-primary-hover to-primary p-2 text-on-primary shadow-xl md:hidden">
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cn(base, isActive && 'bg-on-primary/20')}>
          <Content icon={item.icon} label={item.short ?? item.label} />
        </NavLink>
      ))}
      <button type="button" onClick={onMore} className={cn(base, inMore && 'bg-on-primary/20')}>
        <Content icon="more" label="Más" />
      </button>
    </nav>
  )
}
