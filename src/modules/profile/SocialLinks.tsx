import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'
import type { ProfileData } from './types'

const networks: { key: keyof ProfileData; label: string; color: string; icon?: IconName; text?: string }[] = [
  { key: 'whatsapp', label: 'WhatsApp', color: 'bg-whatsapp', icon: 'phone' },
  { key: 'facebook', label: 'Facebook', color: 'bg-facebook', text: 'f' },
  { key: 'linkedin', label: 'LinkedIn', color: 'bg-linkedin', text: 'in' },
  { key: 'tiktok', label: 'TikTok', color: 'bg-tiktok', icon: 'music' },
  { key: 'instagram', label: 'Instagram', color: 'bg-instagram', icon: 'camera' },
  { key: 'youtube', label: 'YouTube', color: 'bg-youtube', icon: 'play' },
  { key: 'website', label: 'Sitio web', color: 'bg-primary', icon: 'globe' },
]

export function SocialLinks({ profile }: { profile: ProfileData }) {
  return (
    <div className="flex flex-wrap justify-center gap-2 md:justify-end">
      {networks.map((n) => {
        const value = profile[n.key]
        const href = n.key === 'whatsapp' ? value && `https://wa.me/${value}` : value
        if (!href?.startsWith('https://')) return null
        return (
          <a key={n.key} href={href} target="_blank" rel="noreferrer noopener" aria-label={n.label} title={n.label} className={cn('flex size-9 items-center justify-center rounded-full font-bold text-on-primary transition hover:scale-110', n.color)}>
            {n.icon ? <Icon name={n.icon} className="size-5" /> : n.text}
          </a>
        )
      })}
    </div>
  )
}
