import { z } from 'zod'
import { optionalDocument, personShape } from '@/modules/users/person'

const text = z.string().trim().max(80, 'Máximo 80 caracteres')
// Solo https: evita enlaces peligrosos como "javascript:".
const link = z.string().trim().max(200, 'Enlace demasiado largo').regex(/^(https:\/\/\S+)?$/, 'Debe empezar con https://')

export const infoSchema = z.object({
  ...personShape,
  document: optionalDocument,
  nick: text,
  city: text,
})

export const socialSchema = z.object({
  whatsapp: z.string().trim().regex(/^(\d{8,15})?$/, 'Solo números, con código de país'),
  facebook: link,
  linkedin: link,
  tiktok: link,
  instagram: link,
  youtube: link,
  website: link,
})

/** Datos extra del perfil (colección "profiles"). Nombre, celular y foto viven en "users"; el CI en "private". */
export type ProfileData = Pick<z.infer<typeof infoSchema>, 'nick' | 'city'> & z.infer<typeof socialSchema> & { cover: string }

export const emptyProfile: ProfileData = {
  nick: '', city: '', cover: '',
  whatsapp: '', facebook: '', linkedin: '', tiktok: '', instagram: '', youtube: '', website: '',
}
