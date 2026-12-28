// GitHub Pages: las direcciones internas (/app, /login) cargan 404.html, así que es la misma app.
import { copyFileSync, writeFileSync } from 'node:fs'

copyFileSync('docs/index.html', 'docs/404.html')
writeFileSync('docs/.nojekyll', '')
