// Marca del sistema: edita brand.json y el logo, y ejecuta `npm run brand`.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const logo = 'src/assets/logos/logo-mark.svg'
const brand = JSON.parse(readFileSync('brand.json', 'utf8'))

function replace(file, pattern, value) {
  const text = readFileSync(file, 'utf8')
  if (!pattern.test(text)) throw new Error(`No encontré ${pattern} en ${file}`)
  writeFileSync(file, text.replace(pattern, value))
}

// Colores y título.
replace('src/styles/theme.css', /(--color-primary: )#[0-9a-f]{6}/i, `$1${brand.color}`)
replace('src/styles/theme.css', /(--color-accent: )#[0-9a-f]{6}/i, `$1${brand.accent}`)
replace('index.html', /<title>.*<\/title>/, `<title>${brand.name}</title>`)
replace('index.html', /(name="theme-color" content=")[^"]*/, `$1${brand.color}`)

// Iconos. `full` = fondo hasta el borde: Android lo recorta y iPhone no admite transparencia.
const svg = readFileSync(logo)
const draw = (size) => sharp(svg, { density: (72 * size) / 32 }).resize(size, size, { fit: 'contain', background: '#0000' })

async function icon(name, size, full) {
  const image = full
    ? sharp({ create: { width: size, height: size, channels: 4, background: brand.color } }).composite([{ input: await draw(Math.round(size * 0.8)).png().toBuffer() }])
    : draw(size)
  await image.png().toFile(`public/icons/${name}.png`)
}

mkdirSync('public/icons', { recursive: true })
copyFileSync(logo, 'public/favicon.svg')
await icon('icon-192', 192)
await icon('icon-512', 512)
await icon('icon-maskable-512', 512, true)
await icon('apple-touch-icon', 180, true)

// Imagen que sale al compartir el enlace (WhatsApp, Facebook): nombre y frase a la izquierda, logo a la derecha.
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
// Un nombre largo se achica para no tapar el logo.
const titleSize = Math.min(150, Math.floor(1100 / brand.name.length))
const share = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" font-family="Segoe UI, Arial, sans-serif" fill="#fff">
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${brand.color}"/><stop offset="1" stop-color="${brand.accent}"/></linearGradient>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1130" cy="40" r="230" opacity="0.08"/>
  <circle cx="60" cy="610" r="190" opacity="0.08"/>
  <circle cx="930" cy="315" r="215" opacity="0.14"/>
  <text x="90" y="325" font-size="${titleSize}" font-weight="800">${escape(brand.name)}</text>
  <text x="94" y="405" font-size="42" opacity="0.92">${escape(brand.description)}</text>
</svg>`
await sharp(Buffer.from(share))
  .composite([{ input: await draw(290).png().toBuffer(), left: 785, top: 170 }])
  .jpeg({ quality: 86 })
  .toFile('public/share.jpg')

// Datos de la app instalable.
const icons = [
  { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
  { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
]
const manifest = {
  name: brand.name,
  short_name: brand.shortName,
  description: brand.description,
  lang: 'es',
  id: 'app',
  start_url: 'app',
  scope: './',
  display: 'standalone',
  orientation: 'portrait-primary',
  theme_color: brand.color,
  background_color: '#ffffff',
  icons,
}
writeFileSync('public/manifest.webmanifest', `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`Marca aplicada: ${brand.name} (${brand.color})`)
