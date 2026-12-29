// GitHub Pages: las direcciones internas (/app, /login) cargan 404.html, así que es la misma app.
import { execSync } from 'node:child_process'
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'

// Vista previa del enlace: WhatsApp no ejecuta la app, así que va escrita en la página y con la dirección completa.
const { name, description, base, repo } = JSON.parse(readFileSync('brand.json', 'utf8'))
// Sin "repo" de publicación, la página sale del mismo repositorio del código.
const owner = (repo || execSync('git remote get-url origin', { encoding: 'utf8' })).match(/github\.com\/([^/]+)\//)?.[1]
if (owner) {
  const url = `https://${owner.toLowerCase()}.github.io${base}`
  const clean = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  const tags = [
    ['name', 'description', description],
    ['property', 'og:type', 'website'],
    ['property', 'og:url', url],
    ['property', 'og:title', name],
    ['property', 'og:description', description],
    ['property', 'og:image', `${url}share.jpg`],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['name', 'twitter:card', 'summary_large_image'],
  ].map(([key, id, value]) => `    <meta ${key}="${id}" content="${clean(value)}" />`)
  const html = readFileSync('docs/index.html', 'utf8')
  writeFileSync('docs/index.html', html.replace('</head>', `${tags.join('\n')}\n  </head>`))
}

copyFileSync('docs/index.html', 'docs/404.html')
writeFileSync('docs/.nojekyll', '')
