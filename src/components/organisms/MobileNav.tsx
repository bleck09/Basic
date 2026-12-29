import { NavLink, useLocation } from 'react-router'
import { Count } from '@/components/atoms/Count'
import { Icon, type IconName } from '@/components/atoms/Icon'
import type { MenuItem } from '@/config/menu'
import { cn } from '@/lib/cn'

const base = 'relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-xs font-bold max-[380px]:px-0 max-[380px]:text-[0.7rem]'

function Content({ icon, label, badge }: { icon: IconName; label: string; badge?: number }) {
  return (
    <>
      <Icon name={icon} className="size-5" />
      <span className="max-w-full truncate">{label}</span>
      {badge && <Count value={badge} className="absolute top-0 left-1/2 ml-1" />}
    </>
  )
}

/** Barra inferior flotante del celular. */
export function MobileNav({ items, more, onMore }: { items: MenuItem[]; more: MenuItem[]; onMore: () => void }) {
  const { pathname } = useLocation()
  const inMore = more.some((item) => pathname.startsWith(`${item.to}`))

  return (
    <nav aria-label="Principal" className="hide-on-keyboard fixed inset-x-3 bottom-3 z-20 flex gap-1 rounded-3xl bg-linear-to-r from-primary-hover to-primary p-2 text-on-primary shadow-xl md:hidden">
      {items.map((item) =>
        item.main ? (
          <NavLink key={item.to} to={item.to} className={cn(base, 'justify-end py-1')}>
            {({ isActive }) => (
              <>
                <span className={cn('absolute -top-9 flex size-16 items-center justify-center rounded-full border-4 shadow-xl', isActive ? 'border-surface bg-accent text-on-primary' : 'border-primary bg-surface text-primary')}>
                  <Icon name={item.icon} className="size-7" />
                </span>
                <span className="max-w-full truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        ) : (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cn(base, isActive && 'bg-on-primary/20')}>
            <Content icon={item.icon} label={item.short ?? item.label} badge={item.badge} />
          </NavLink>
        ),
      )}
      {more.length > 0 && (
        <button type="button" onClick={onMore} className={cn(base, inMore && 'bg-on-primary/20')}>
          <Content icon="more" label="Más" />
        </button>
      )}
    </nav>
  )
}
