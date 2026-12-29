import brand from '../../brand.json'
import logoMark from '@/assets/logos/logo-mark.svg'

export const appConfig = {
  name: brand.name,
  logo: logoMark,
  /** Imagen grande de los banners; cámbiala por la ilustración de cada sistema. */
  illustration: logoMark,
  subtitle: 'Sistema base',
  /** Datos que salen en comprobantes y reportes; cámbialos por los de cada empresa. */
  company: { address: 'Av. Principal 123', phone: '70000000' },
  /** Pide NIT o CI (opcional) al vender; ponlo en false si el negocio no lo usa. */
  askCustomerDocument: true as boolean,
  /** Logo de fondo (marca de agua) en los PDF. */
  watermark: true as boolean,
  /** La sesión se cierra tras este tiempo SIN usar el sistema (5 horas). */
  sessionMinutes: 300,
  /**
   * "¿Olvidaste tu contraseña?" (oculto por ahora).
   * Con true y sin nada más, se recupera con un enlace por correo.
   * Para que el super admin apruebe un código por WhatsApp, además hay que
   * crear una cuenta gratis en Cloudflare: pasos en server/recovery/README.md
   */
  passwordRecovery: false as boolean,
  /** Pantallas de muestra en el menú; ponlo en false en un sistema real. */
  showExamples: true as boolean,
} as const
