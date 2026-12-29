import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Alert } from '@/components/atoms/Alert'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { FileButton } from '@/components/atoms/FileButton'
import { Icon } from '@/components/atoms/Icon'
import { Loading } from '@/components/molecules/Loading'
import { Segmented } from '@/components/molecules/Segmented'
import type { Detail } from '@/components/molecules/DetailList'
import { ImageCropper } from '@/components/organisms/ImageCropper'
import { ImageViewer } from '@/components/organisms/ImageViewer'
import { cn } from '@/lib/cn'
import { appConfig } from '@/config/app'
import { roles } from '@/config/permissions'
import { toast } from '@/lib/toast'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { useAuth } from '@/modules/auth/useAuth'
import { fullName } from '@/modules/users/person'
import { getDocument, saveDocument } from '@/modules/users/usersApi'
import { PasswordForm } from '../PasswordForm'
import { getProfile, saveAccount, saveProfile } from '../profileApi'
import { ProfileSection } from '../ProfileSection'
import { SocialLinks } from '../SocialLinks'
import { emptyProfile, infoSchema, socialSchema } from '../types'

type Tab = 'info' | 'security' | 'social'
type ImageKind = 'photo' | 'cover'

/** Dos datos en la misma fila; si falta uno, el otro la ocupa entera. */
function row(...pair: Detail[]) {
  const filled = pair.filter((item) => item.value)
  return filled.map((item) => ({ ...item, wide: filled.length === 1 }))
}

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
  const mine = useQuery({ queryKey: ['documents', id], queryFn: () => getDocument(id) })

  // La imagen elegida se recorta antes de guardarla.
  // La foto o portada que se está viendo en grande.
  const [viewing, setViewing] = useState('')
  const [cropping, setCropping] = useState<{ kind: ImageKind; file: File } | null>(null)
  const images = useMutation({
    mutationFn: async ({ kind, data }: { kind: ImageKind; data: string }) => {
      if (kind === 'cover') {
        await saveProfile(id, { cover: data })
        await refresh()
        return
      }
      await saveAccount(id, { photo: data })
      updateUser({ photo: data })
    },
    onSuccess: () => toast.success('Imagen guardada'),
    onError: () => toast.error('No se pudo guardar la imagen'),
  })

  if (!user) return null
  if (isError || mine.isError) return <Alert>No se pudo cargar tu perfil.</Alert>
  if (isPending || mine.isPending) return <Loading />

  const { nick, city } = profile
  const person = {
    firstName: user.firstName ?? user.name,
    lastName: user.lastName ?? '',
    secondLastName: user.secondLastName ?? '',
    phone: user.phone ?? '',
    document: mine.data ?? '',
  }
  const { whatsapp, facebook, linkedin, tiktok, instagram, youtube, website } = profile
  const since = user.createdAt && new Date(user.createdAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <section className="overflow-hidden rounded-card border border-border bg-surface shadow-sm">
        <div className="relative flex aspect-2/1 items-center justify-center bg-linear-to-r from-primary to-accent md:aspect-4/1">
          {profile.cover ? (
            <button type="button" aria-label="Ver portada" className="size-full" onClick={() => setViewing(profile.cover!)}>
              <img src={profile.cover} alt="" className="size-full object-cover" />
            </button>
          ) : (
            // Deja libre abajo, donde se monta la foto.
            <img src={appConfig.fullLogo} alt={appConfig.name} className="absolute inset-0 size-full object-contain px-8 pt-3 pb-12 md:px-12 md:pb-14" />
          )}
          <FileButton className="absolute top-2 right-2 md:top-3 md:right-3" onFile={(file) => setCropping({ kind: 'cover', file })}>
            <Icon name="camera" /> <span className="sr-only md:not-sr-only">Editar portada</span>
          </FileButton>
        </div>

        <div className="grid gap-2 px-4 pb-4 md:grid-cols-[1fr_auto_1fr] md:gap-4 md:px-6 md:pb-5">
          <div className={cn('order-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm md:order-1 md:block md:space-y-1 md:pt-4 md:text-left', !city && 'max-md:hidden')}>
            {city && (
              <p className="flex items-center justify-center gap-2 md:justify-start">
                <Icon name="pin" /> {city}
              </p>
            )}
            <p className="hidden items-center gap-2 font-bold text-success md:flex">
              <Icon name="check" /> Activo
            </p>
          </div>

          <div className="order-1 flex flex-col items-center gap-1 text-center md:order-2">
            <div className="relative -mt-12 rounded-full bg-surface p-1 shadow-lg md:-mt-14">
              {user.photo ? (
                <button type="button" aria-label="Ver foto" className="block rounded-full" onClick={() => setViewing(user.photo!)}>
                  <Avatar src={user.photo} name={user.name} size="lg" />
                </button>
              ) : (
                <Avatar name={user.name} size="lg" />
              )}
              <FileButton round label="Cambiar foto de perfil" className="absolute right-0 bottom-0" onFile={(file) => setCropping({ kind: 'photo', file })}>
                <Icon name="camera" />
              </FileButton>
            </div>
            <h1 className="text-xl font-bold md:text-2xl">{user.name}</h1>
            <p className="flex items-center gap-2">
              {nick && <span className="text-sm font-bold">@{nick}</span>}
              <Badge>{roles[user.role]}</Badge>
              {/* En celular va al lado del cargo para no gastar otra línea. */}
              <span className="flex items-center gap-1 text-sm font-bold text-success md:hidden">
                <Icon name="check" /> Activo
              </span>
            </p>
            {since && <p className="text-xs text-muted md:text-sm">Miembro desde: {since}</p>}
          </div>

          <div className="order-3 flex flex-col items-center gap-3 empty:hidden md:items-end md:pt-4">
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
          details={[
            { icon: 'user', label: 'Nombre', value: [person.firstName, person.lastName, person.secondLastName].filter(Boolean).join(' '), wide: true },
            ...row({ icon: 'card', label: 'CI', value: person.document }, { icon: 'phone', label: 'Celular', value: person.phone }),
            { icon: 'mail', label: 'Correo', value: user.email, wide: true },
            ...row({ icon: 'user', label: 'Apodo', value: nick ?? '' }, { icon: 'pin', label: 'Ciudad', value: city ?? '' }),
          ]}
          schema={infoSchema}
          values={{ ...person, nick, city }}
          fields={[
            { name: 'firstName', label: 'Nombres', icon: 'user', required: true, only: 'letters' },
            { name: 'lastName', label: 'Primer apellido', icon: 'user', required: true, only: 'letters' },
            { name: 'secondLastName', label: 'Segundo apellido', icon: 'user', only: 'letters' },
            { name: 'nick', label: 'Apodo', icon: 'card' },
            { name: 'city', label: 'Ciudad', icon: 'pin' },
            { name: 'document', label: 'CI', icon: 'card', only: 'alphanumeric' },
            { name: 'phone', label: 'Celular', icon: 'phone', required: true, only: 'number' },
          ]}
          onSave={async ({ nick, city, document, ...account }) => {
            const changes = { ...account, name: fullName(account) }
            await saveAccount(id, changes)
            await saveProfile(id, { nick, city })
            if (document) await saveDocument(id, document)
            updateUser(changes)
            await Promise.all([refresh(), client.invalidateQueries({ queryKey: ['documents'] })])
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

      {viewing && <ImageViewer src={viewing} alt={user.name} onClose={() => setViewing('')} />}
      {cropping && (
        <ImageCropper
          file={cropping.file}
          width={cropping.kind === 'cover' ? 1200 : 400}
          height={cropping.kind === 'cover' ? 300 : 400}
          round={cropping.kind === 'photo'}
          onClose={() => setCropping(null)}
          onSave={(data) => {
            images.mutate({ kind: cropping.kind, data })
            setCropping(null)
          }}
        />
      )}
    </div>
  )
}
