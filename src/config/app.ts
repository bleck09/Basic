import brand from '../../brand.json'
import pig from '@/assets/logos/chuletona-cerdito.webp'
import fullLogoLight from '@/assets/logos/chuletona-logo-fondo-claro.webp'
import fullLogo from '@/assets/logos/chuletona-logo-fondo-oscuro.webp'
import logoMark from '@/assets/logos/chuletona-icono.webp'

export const appConfig = {
  name: brand.name,
  /** Solo el cerdito, entero y sin fondo (lienzo cuadrado): para espacios pequeños. */
  logo: logoMark,
  /** Logo con el nombre sin fondo: uno para fondos de color u oscuros y otro para fondos claros. */
  fullLogo,
  fullLogoLight,
  /** Imagen grande de los banners; cámbiala por la ilustración de cada sistema. */
  illustration: pig,
  subtitle: 'Carnicería',
  /** Datos que salen en comprobantes y reportes; cámbialos por los de cada empresa. */
  company: { address: 'Av. Principal 123', phone: '68917169' },
  /** Pide NIT o CI (opcional) al vender; ponlo en false si el negocio no lo usa. */
  askCustomerDocument: true as boolean,
  /** Logo de fondo (marca de agua) en los PDF. */
  watermark: true as boolean,
  sessionMinutes: 30,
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
