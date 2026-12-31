// TODO lo que muestra la página de inicio está aquí. Carnicería de cerdo en
// Quillacollo; las fotos todavía son de ejemplo. Para otro negocio cambia textos, fotos, colores, mapa y redes.
import { appConfig } from '@/config/app'
import { asset } from '@/lib/asset'
import type { SocialName } from '@/components/atoms/SocialIcon'

export const brand = {
  name: 'Chuletona',
  subtitle: 'Carnicería',
  /** Logo del negocio; vacío = dibujo del producto. */
  logo: appConfig.logo,
}

/** Quién hizo el sistema (pie de página); con un enlace en url el nombre se puede tocar. */
export const developer = { name: 'SoftBleck', url: '' }

export const sections = [
  { id: 'cortes', label: 'Ofrecemos' },
  { id: 'productos', label: 'Cortes' },
  { id: 'despiece', label: 'Despiece' },
  { id: 'ubicacion', label: 'Ubicación' },
  { id: 'contacto', label: 'Contacto' },
]

export const hero = {
  title: 'Todo el cerdo,',
  highlight: 'para tu mesa',
  place: 'Por mayor y menor',
  city: 'en Quillacollo',
  /** Cortes sin fondo, uno encima de otro (del de atrás al de adelante). Provisionales: cambiar por fotos propias. */
  cuts: [asset('landing/hero-paleta.webp'), asset('landing/hero-pierna.webp'), asset('landing/hero-chuletas.webp')],
  /** Tabla de madera bajo la carne; vacío = plato claro. */
  board: asset('landing/hero-tabla.webp'),
  /** Etiquetas sobre cada corte: paleta, pierna y chuletas. La segunda palabra va en dorado. */
  labels: [
    ['Carne', 'fresca'],
    ['A tu', 'gusto'],
    ['Peso', 'justo'],
  ],
}

/** Tablitas de "lo que ofrecemos". Fotos provisionales: cambiar por fotos propias. */
export const offer = {
  title: 'Lo que',
  highlight: 'ofrecemos',
  cuts: ['Cabeza', 'Pierna', 'Chuleta', 'Paleta', 'Costilla', 'Tocino', 'Patitas'].map((name) => ({ name, picture: asset(`landing/ficha-${name.toLowerCase()}.webp`) })),
}

/** Cortes de la guía, de adelante hacia atrás. Fotos provisionales: cambiar por fotos propias. */
export const products = [
  { name: 'Cabeza', dishes: ['Queso de chancho', 'Fricasé', 'Enrollado'] },
  { name: 'Paleta', dishes: ['Chicharrón', 'Fricasé', 'Asado jugoso'] },
  { name: 'Chuleta', dishes: ['A la parrilla', 'A la plancha', 'Con papas'] },
  { name: 'Costilla', dishes: ['Chicharrón', 'Parrillada', 'Al horno'] },
  { name: 'Tocino', dishes: ['Chicharrón', 'Panceta frita', 'Porotos'] },
  { name: 'Pierna', dishes: ['Lechón al horno', 'Pernil', 'Sándwich'] },
  { name: 'Patitas', dishes: ['Ají de patitas', 'Caldo', 'Escabeche'] },
].map((p) => ({ ...p, picture: asset(`landing/ficha-${p.name.toLowerCase()}.webp`) }))

export const guide = {
  title: 'Cortes de',
  highlight: 'cerdo',
  text: 'Conoce sus partes y lo rico que puedes cocinar.',
  ideal: 'Ideal para', help: '¿No sabes cuál llevar?', helpText: 'Te ayudamos a elegir', helpAction: 'Preguntar', helpTopic: 'qué corte me conviene',
}

/** days: 0 es domingo y 6 sábado. Con esto se muestra "Abierto ahora". */
/** Horario por días (0 = domingo); sin horas es el día de descanso. */
export const hours = [
  { label: 'Lunes y miércoles a domingo', days: [3, 4, 5, 6, 0, 1], open: '06:00', close: '15:00' },
  { label: 'Martes', days: [2], open: '', close: '' },
]

export const location = {
  title: 'Nuestra',
  highlight: 'ubicación',
  /** Foto del frente de la tienda (p. ej. asset('landing/local.webp')); vacía mientras no la tengamos. */
  photo: '',
  pending: 'Aquí irá la foto de nuestra tienda',
  /** Enlace del negocio en Google Maps, para "Cómo llegar". */
  link: 'https://maps.app.goo.gl/L4bqgpM3Ew4kY8Pw5',
}

/** Redes del negocio: pega el enlace de cada una; las vacías no se muestran. */
export const social: { name: SocialName; label: string; handle?: string; url: string; color: string }[] = [
  { name: 'facebook', label: 'Facebook', url: '', color: 'bg-facebook' },
  { name: 'tiktok', label: 'TikTok', handle: '@frial_la_chuletona', url: 'https://www.tiktok.com/@frial_la_chuletona', color: 'bg-tiktok' },
  { name: 'instagram', label: 'Instagram', url: '', color: 'bg-instagram' },
]

/**
 * Despiece: primero la cabeza y luego el cuerpo. Todo va en coordenadas del dibujo:
 * box = dónde está la foto, view = foto más el espacio de los nombres,
 * dot = el punto sobre la parte, text = dónde va el nombre y side = hacia qué lado crece ('on' = encima, sin línea).
 */
type Spot = [number, number]
export interface PigPart {
  name: string
  dot: Spot
  text: Spot
  side: 'left' | 'right' | 'top' | 'on'
  /** En celular, donde hay menos ancho, el nombre puede ir en otro lugar (o en dos líneas). */
  phone?: { text: Spot; name?: string }
}
export interface PigStep {
  title: string
  picture: string
  box: [number, number, number, number]
  view: [number, number, number, number]
  phoneView?: [number, number, number, number]
  parts: PigPart[]
}

const part = (name: string, dot: Spot, text: Spot, side: PigPart['side'], phone?: PigPart['phone']): PigPart => ({ name, dot, text, side, phone })

export const anatomy: { title: string; highlight: string; steps: PigStep[] } = {
  title: 'Despiece del',
  highlight: 'cerdo',
  steps: [
    {
      title: 'La cabeza',
      picture: asset('landing/despiece-cabeza.webp'),
      box: [13.5, 38.3, 139.2, 164.3],
      view: [-72, 12, 328, 204],
      phoneView: [-77, 12, 320, 204],
      parts: [
        part('Orejas', [98, 65], [72, 34], 'top'),
        part('Sesos', [120, 87], [170, 58], 'right'),
        part('Careta o máscara', [66, 110], [30, 68], 'left'),
        part('Morro u hocico', [38, 130], [4, 126], 'left', { text: [10, 126] }),
        part('Carrillera', [118, 150], [176, 132], 'right'),
        part('Lengua', [57, 166], [20, 188], 'left'),
        part('Papada', [102, 186], [168, 196], 'right'),
      ],
    },
    {
      title: 'El cuerpo',
      picture: asset('landing/despiece-cuerpo.webp'),
      box: [12, 250, 531, 285],
      view: [0, 196, 620, 350],
      phoneView: [-45, 170, 645, 378],
      parts: [
        part('Cabezada de lomo', [149, 288], [100, 236], 'top', { text: [80, 248] }),
        part('Presa', [172, 303], [190, 232], 'top', { text: [170, 206] }),
        part('Pluma', [214, 303], [243, 236], 'top', { text: [245, 206] }),
        part('Lomo · Chuleta', [305, 292], [318, 232], 'top', { text: [305, 248] }),
        part('Solomillo', [385, 309], [408, 236], 'top', { text: [402, 206] }),
        part('Tocino', [435, 265], [470, 230], 'top', { text: [486, 206] }),
        part('Rabo o cola', [534, 278], [560, 252], 'top', { text: [536, 248] }),
        part('Paleta', [165, 391], [165, 372], 'on'),
        part('Secreto', [246, 369], [246, 350], 'on'),
        part('Lagarto', [340, 339], [340, 322], 'on', { text: [328, 316] }),
        part('Costillar', [336, 387], [336, 368], 'on'),
        part('Panceta', [338, 437], [338, 418], 'on'),
        part('Pierna', [470, 363], [470, 343], 'on'),
        part('Pecho', [142, 418], [92, 410], 'left', { text: [100, 412] }),
        part('Codillo delantero', [170, 460], [112, 462], 'left', { text: [108, 456], name: 'Codillo\ndelantero' }),
        part('Manitas delanteras', [160, 514], [112, 514], 'left', { text: [108, 524], name: 'Manitas\ndelanteras' }),
        part('Codillo trasero', [473, 459], [530, 436], 'right', { text: [500, 440], name: 'Codillo\ntrasero' }),
        part('Manitas traseras', [459, 516], [522, 506], 'right', { text: [495, 510], name: 'Manitas\ntraseras' }),
      ],
    },
  ],
}
