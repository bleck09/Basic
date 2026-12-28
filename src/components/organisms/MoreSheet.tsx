import { useState } from 'react'
import { NavLink } from 'react-router'
import { Count } from '@/components/atoms/Count'
import { Icon, type IconName } from '@/components/atoms/Icon'
import type { MenuItem } from '@/config/menu'
import { cn } from '@/lib/cn'
import { BottomSheet } from './BottomSheet'

const tile = 'relative flex w-full flex-col items-center gap-2 rounded-card px-1 py-3 text-center text-sm font-bold'

function TileContent({ icon, label, badge }: { icon: IconName; label: string; badge?: number }) {
  return (
    <>
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Icon name={icon} className="size-6" />
      </span>
      {label}
      {badge && <Count value={badge} className="absolute top-1 right-3" />}
    </>
  )
}

/** Pantallas que no caben en la barra, en cuadrícula. Los grupos se abren dentro del mismo panel. */
export function MoreSheet({ items, onClose }: { items: MenuItem[]; onClose: () => void }) {
  const [group, setGroup] = useState<MenuItem | null>(null)
  const sections = [...new Set(items.map((item) => item.section))]

  if (group)
    return (
      <BottomSheet label={group.label} onClose={onClose}>
        <button type="button" onClick={() => setGroup(null)} className="mb-2 flex items-center gap-2 font-bold text-primary">
          <Icon name="prev" /> {group.label}
        </button>
        <ul>
          {group.children?.map((child) => (
            <li key={child.to}>
              <NavLink to={child.to} onClick={onClose} className={({ isActive }) => cn('flex items-center gap-3 rounded-control px-3 py-3 font-bold', isActive && 'bg-primary-soft')}>
                <Icon name={group.icon} className="size-5 text-primary" />
                <span className="flex-1">{child.label}</span>
                <Icon name="next" className="size-4 text-muted" />
              </NavLink>
            </li>
          ))}
        </ul>
      </BottomSheet>
    )

  return (
    <BottomSheet label="Más opciones" onClose={onClose}>
      {sections.map((section) => (
        <section key={section} className="mt-2">
          <h3 className="px-2 text-xs font-bold tracking-widest text-muted uppercase">{section}</h3>
          <ul className="grid grid-cols-3 gap-2">
            {items
              .filter((item) => item.section === section)
              .map((item) => (
                <li key={item.to}>
                  {item.children ? (
                    <button type="button" className={tile} onClick={() => setGroup(item)}>
                      <TileContent icon={item.icon} label={item.short ?? item.label} />
                    </button>
                  ) : (
                    <NavLink to={item.to} onClick={onClose} className={({ isActive }) => cn(tile, isActive && 'bg-primary-soft')}>
                      <TileContent icon={item.icon} label={item.short ?? item.label} badge={item.badge} />
                    </NavLink>
                  )}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </BottomSheet>
  )
}
