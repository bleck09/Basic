import { z } from 'zod'

const text = z.string().trim().max(80, 'Máximo 80 caracteres')
// Solo https: evita enlaces peligrosos como "javascript:".
const link = z.string().trim().max(200, 'Enlace demasiado largo').regex(/^(https:\/\/\S+)?$/, 'Debe empezar con https://')

export const infoSchema = z.object({
  name: z.string().trim().min(3, 'Mínimo 3 caracteres').max(80, 'Máximo 80 caracteres'),
  nick: text,
  city: text,
  document: text,
  phone: text,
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

/** Datos extra del perfil (colección "profiles"). El nombre y la foto viven en "users". */
export type ProfileData = Omit<z.infer<typeof infoSchema>, 'name'> & z.infer<typeof socialSchema> & { cover: string }

export const emptyProfile: ProfileData = {
  nick: '', city: '', document: '', phone: '', cover: '',
  whatsapp: '', facebook: '', linkedin: '', tiktok: '', instagram: '', youtube: '', website: '',
}
