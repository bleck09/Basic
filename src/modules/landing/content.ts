// TODO lo que muestra la página de inicio está aquí. Es un ejemplo inventado de
// carnicería: para otro negocio cambia textos, fotos, colores, mapa y redes.
import { asset } from '@/lib/asset'
import type { IconName } from '@/components/atoms/Icon'
import type { SocialName } from '@/components/atoms/SocialIcon'

export const brand = {
  name: 'La Buena Res',
  subtitle: 'Carnicería',
  /** Logo del negocio; vacío = dibujo del producto. */
  logo: '',
}

export const sections = [
  { id: 'nosotros', label: 'Nosotros' },
  { id: 'productos', label: 'Productos' },
  { id: 'atencion', label: 'Horarios' },
  { id: 'ubicacion', label: 'Ubicación' },
  { id: 'contacto', label: 'Contacto' },
]

export const hero = {
  badge: 'Carne fresca cada día',
  title: 'El mejor corte para',
  highlight: 'tu mesa',
  text: 'Res, cerdo y pollo, cortados a tu gusto.',
  /** Foto del producto; vacío = dibujo. */
  image: '',
}

export const about = {
  title: 'Nosotros',
  text: 'Carnicería de barrio: atención cercana y carne del día.',
  points: [
    { icon: 'check', title: 'Fresco', text: 'Llega cada mañana.' },
    { icon: 'user', title: 'A tu gusto', text: 'Cortamos como pidas.' },
    { icon: 'tag', title: 'Peso justo', text: 'Balanza a la vista.' },
  ] satisfies { icon: IconName; title: string; text: string }[],
}

/** picture: foto en la carpeta public (ver public/landing/CREDITOS.md). */
export const products = [
  { name: 'Res', detail: 'Lomo, cadera, costilla y molida.', picture: asset('landing/res.webp'), unit: 'kg' },
  { name: 'Cerdo', detail: 'Chuleta, costillar y pierna.', picture: asset('landing/cerdo.webp'), unit: 'kg' },
  { name: 'Pollo', detail: 'Entero o en presas.', picture: asset('landing/pollo.webp'), unit: 'kg' },
  { name: 'Cordero', detail: 'Pierna y costillas.', picture: asset('landing/cordero.webp'), unit: 'kg' },
  { name: 'Embutidos', detail: 'Chorizo y salchicha.', picture: asset('landing/embutidos.webp'), unit: 'kg' },
  { name: 'Parrilla', detail: 'Combos para el fin de semana.', picture: asset('landing/parrilla.webp'), unit: 'combo' },
]

/** days: 0 es domingo y 6 sábado. Con esto se muestra "Abierto ahora". */
export const hours = [
  { label: 'Lunes a viernes', days: [1, 2, 3, 4, 5], open: '07:00', close: '19:00' },
  { label: 'Sábado', days: [6], open: '07:00', close: '20:00' },
  { label: 'Domingo', days: [0], open: '07:00', close: '13:00' },
]

export const services: { icon: IconName; label: string }[] = [
  { icon: 'bag', label: 'Venta en tienda' },
  { icon: 'phone', label: 'Pedidos por WhatsApp' },
  { icon: 'pin', label: 'Entrega a domicilio' },
  { icon: 'qr', label: 'Pago en efectivo o QR' },
]

export const location = {
  city: 'La Paz, Bolivia',
  /** Foto del local. */
  photo: asset('landing/tienda.webp'),
  /** Lo que busca Google Maps: una dirección o "latitud,longitud". */
  map: '-16.4957,-68.1336',
}

/** Redes del negocio: pega el enlace de cada una; las vacías no se muestran. */
export const social: { name: SocialName; label: string; url: string; color: string }[] = [
  { name: 'facebook', label: 'Facebook', url: 'https://www.facebook.com', color: 'bg-facebook' },
  { name: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com', color: 'bg-tiktok' },
  { name: 'instagram', label: 'Instagram', url: 'https://www.instagram.com', color: 'bg-instagram' },
]

/** Zonas de reparto; x, y son su posición en el mapa dibujado (en %). */
export const zones = [
  { name: 'Centro', picture: asset('landing/res.webp'), x: 18, y: 55 },
  { name: 'Sopocachi', picture: asset('landing/parrilla.webp'), x: 45, y: 28 },
  { name: 'Miraflores', picture: asset('landing/pollo.webp'), x: 68, y: 66 },
  { name: 'Obrajes', picture: asset('landing/cerdo.webp'), x: 86, y: 34 },
]

/** Autores que hay que mencionar por sus fotos; vacío si las fotos son propias. */
export const photoCredits = 'Fotos: Breville USA (CC BY 2.0), Abdellah zou y Mutney (CC BY-SA 4.0)'

export const steps = ['Elige tus cortes', 'Envíalo por WhatsApp', 'Recíbelo en casa']
