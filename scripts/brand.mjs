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
