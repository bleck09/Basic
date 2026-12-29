// Marca del sistema: edita brand.json y el logo, y ejecuta `npm run brand`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const logo = 'src/assets/logos/chuletona-icono.webp'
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

replace('index.html', /(--splash-a: )#[0-9a-f]{6}/i, `$1${brand.color}`)
replace('index.html', /(--splash-b: )#[0-9a-f]{6}/i, `$1${brand.accent}`)

// Iconos. `full` = fondo hasta el borde: Android lo recorta y iPhone no admite transparencia.
const source = readFileSync(logo)
const draw = (size) => sharp(source).resize(size, size, { fit: 'contain', background: '#0000' })

async function icon(name, size, full) {
  const image = full
    ? sharp({ create: { width: size, height: size, channels: 4, background: brand.color } }).composite([{ input: await draw(Math.round(size * 0.8)).png().toBuffer() }])
    : draw(size)
  await image.png().toFile(`public/icons/${name}.png`)
}

mkdirSync('public/icons', { recursive: true })
await draw(96).webp().toFile('public/favicon.webp')
await icon('icon-192', 192, true)
await icon('icon-512', 512, true)
await icon('icon-maskable-512', 512, true)
await icon('apple-touch-icon', 180, true)

// Imagen que sale al compartir el enlace (WhatsApp, Facebook): logo y frase sobre el color de la marca.
const logoFile = 'src/assets/logos/chuletona-logo-fondo-oscuro.webp'
const big = await sharp(logoFile).trim().resize(940, 390, { fit: 'inside' }).png().toBuffer()
const { width, height } = await sharp(big).metadata()
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const background = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${brand.color}"/><stop offset="1" stop-color="${brand.accent}"/></linearGradient>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1130" cy="40" r="230" fill="#fff" opacity="0.07"/>
  <circle cx="60" cy="610" r="190" fill="#fff" opacity="0.07"/>
  <text x="600" y="555" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="50" font-weight="600" fill="#fff">${escape(brand.description)}</text>
</svg>`
await sharp(Buffer.from(background))
  .composite([{ input: big, left: Math.round((1200 - width) / 2), top: Math.round((470 - height) / 2) + 10 }])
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
  // Fondo de la pantalla que pone el celular al abrir la app: el mismo del icono, para que no se vea un cuadrado.
  background_color: brand.color,
  icons,
}
writeFileSync('public/manifest.webmanifest', `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`Marca aplicada: ${brand.name} (${brand.color})`)
