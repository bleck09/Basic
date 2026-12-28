import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { Alert } from '@/components/atoms/Alert'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { FileButton } from '@/components/atoms/FileButton'
import { Icon } from '@/components/atoms/Icon'
import { Loading } from '@/components/molecules/Loading'
import { Segmented } from '@/components/molecules/Segmented'
import { appConfig } from '@/config/app'
import { roles } from '@/config/permissions'
import { resizeImage } from '@/lib/resizeImage'
import { toast } from '@/lib/toast'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { useAuth } from '@/modules/auth/useAuth'
import { PasswordForm } from '../PasswordForm'
import { getProfile, saveAccount, saveProfile } from '../profileApi'
import { ProfileSection } from '../ProfileSection'
import { SocialLinks } from '../SocialLinks'
import { emptyProfile, infoSchema, socialSchema } from '../types'

type Tab = 'info' | 'security' | 'social'

export function ProfilePage() {
  const { user, updateUser } = useAuth()
  const isDesktop = useIsDesktop()
  // La pestaña va en la dirección para poder enlazarla (p. ej. "Cambiar contraseña").
  const [params, setParams] = useSearchParams()
  const tab = (['security', 'social'].includes(params.get('tab') ?? '') ? params.get('tab') : 'info') as Tab
  const setTab = (next: Tab) => setParams(next === 'info' ? {} : { tab: next }, { replace: true })
  const client = useQueryClient()
  const id = user?.id ?? ''
  const { data: profile = emptyProfile, isPending, isError } = useQuery({ queryKey: ['profile', id], queryFn: () => getProfile(id) })
  const refresh = () => client.invalidateQueries({ queryKey: ['profile', id] })

  const images = useMutation({
    mutationFn: async ({ kind, file }: { kind: 'photo' | 'cover'; file: File }) => {
      if (kind === 'cover') {
        await saveProfile(id, { cover: await resizeImage(file, 1200, 360) })
        await refresh()
        return
      }
      const photo = await resizeImage(file, 320, 320)
      await saveAccount(id, { photo })
      updateUser({ photo })
    },
    onSuccess: () => toast.success('Imagen guardada'),
    onError: () => toast.error('No se pudo guardar la imagen'),
  })

  if (!user) return null
  if (isError) return <Alert>No se pudo cargar tu perfil.</Alert>
  if (isPending) return <Loading />

  const { name, nick, city, document, phone } = { ...profile, name: user.name }
  const { whatsapp, facebook, linkedin, tiktok, instagram, youtube, website } = profile
  const since = user.createdAt && new Date(user.createdAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <section className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
        <div className="relative flex h-48 items-center justify-center bg-linear-to-r from-primary to-accent">
          {profile.cover ? (
            <img src={profile.cover} alt="" className="size-full object-cover" />
          ) : (
            <p className="flex items-center gap-4 text-4xl font-bold text-on-primary">
              <img src={appConfig.logo} alt="" className="size-16" /> {appConfig.name}
            </p>
          )}
          <FileButton className="absolute top-3 right-3" onFile={(file) => images.mutate({ kind: 'cover', file })}>
            <Icon name="camera" /> <span className="sr-only md:not-sr-only">Editar portada</span>
          </FileButton>
        </div>

        <div className="grid gap-4 px-6 pb-5 md:grid-cols-[1fr_auto_1fr]">
          <div className="order-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm md:order-1 md:block md:space-y-1 md:pt-4 md:text-left">
            {city && (
              <p className="flex items-center justify-center gap-2 md:justify-start">
                <Icon name="pin" /> {city}
              </p>
            )}
            <p className="flex items-center justify-center gap-2 font-bold text-success md:justify-start">
              <Icon name="check" /> Activo
            </p>
          </div>

          <div className="order-1 flex flex-col items-center gap-1 text-center md:order-2">
            <div className="relative -mt-14 rounded-full bg-surface p-1 shadow-lg">
              <Avatar src={user.photo} name={user.name} size="lg" />
              <FileButton round label="Cambiar foto de perfil" className="absolute right-0 bottom-0" onFile={(file) => images.mutate({ kind: 'photo', file })}>
                <Icon name="camera" />
              </FileButton>
            </div>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <p className="flex items-center gap-2">
              {nick && <span className="text-sm font-bold">@{nick}</span>}
              <Badge>{roles[user.role]}</Badge>
            </p>
            {since && <p className="text-sm text-muted">Miembro desde: {since}</p>}
          </div>

          <div className="order-3 flex flex-col items-center gap-3 md:items-end md:pt-4">
            <SocialLinks profile={profile} />
            {isDesktop && (
              <Button variant="secondary" className="gap-2" onClick={() => setTab('social')}>
                <Icon name="share" /> Editar redes
              </Button>
            )}
          </div>
        </div>
      </section>

      <Segmented<Tab>
        label="Secciones del perfil"
        stacked
        value={tab}
        onChange={setTab}
        options={[
          { value: 'info', label: isDesktop ? 'Información general' : 'General', icon: 'user' },
          { value: 'security', label: isDesktop ? 'Seguridad y claves' : 'Seguridad', icon: 'key' },
          { value: 'social', label: isDesktop ? 'Redes y contacto' : 'Redes', icon: 'share' },
        ]}
      />

      {tab === 'info' && (
        <ProfileSection
          key="info"
          title="Información personal"
          subtitle={`Correo de la cuenta: ${user.email}`}
          schema={infoSchema}
          values={{ name, nick, city, document, phone }}
          fields={[
            { name: 'name', label: 'Nombre completo', icon: 'user', required: true, only: 'letters' },
            { name: 'nick', label: 'Apodo', icon: 'card' },
            { name: 'city', label: 'Ciudad', icon: 'pin' },
            { name: 'document', label: 'Cédula de identidad', icon: 'card', only: 'alphanumeric' },
            { name: 'phone', label: 'Teléfono', icon: 'phone', only: 'number' },
          ]}
          onSave={async ({ name, ...extras }) => {
            await saveAccount(id, { name })
            await saveProfile(id, extras)
            updateUser({ name })
            await refresh()
            toast.success('Perfil guardado')
          }}
        />
      )}
      {tab === 'social' && (
        <ProfileSection
          key="social"
          title="Redes y contacto"
          subtitle="Los enlaces deben empezar con https://"
          schema={socialSchema}
          values={{ whatsapp, facebook, linkedin, tiktok, instagram, youtube, website }}
          fields={[
            { name: 'whatsapp', label: 'WhatsApp (ej. 59170000000)', icon: 'phone', only: 'number' },
            { name: 'facebook', label: 'Facebook', icon: 'share' },
            { name: 'linkedin', label: 'LinkedIn', icon: 'share' },
            { name: 'tiktok', label: 'TikTok', icon: 'music' },
            { name: 'instagram', label: 'Instagram', icon: 'camera' },
            { name: 'youtube', label: 'YouTube', icon: 'play' },
            { name: 'website', label: 'Sitio web', icon: 'globe' },
          ]}
          onSave={async (data) => {
            await saveProfile(id, data)
            await refresh()
            toast.success('Redes guardadas')
          }}
        />
      )}
      {tab === 'security' && <PasswordForm />}
    </div>
  )
}
