// `npm run publicar`: compila y sube SOLO docs/ al repositorio público indicado en brand.json ("repo").
// El código queda en este repositorio; el público se maneja en una carpeta aparte: ../<proyecto>-web
import { execFileSync, execSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'

const stop = (message) => {
  console.error(`\n✖ ${message}\n`)
  process.exit(1)
}
const { repo, base } = JSON.parse(readFileSync('brand.json', 'utf8'))
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim()
const tryGit = (dir, ...args) => {
  try {
    return git(dir, ...args)
  } catch {
    return ''
  }
}

// Comprobaciones antes de tocar nada.
if (!repo) stop('Falta "repo" en brand.json: la dirección del repositorio público, p. ej. https://github.com/usuario/mi-sistema-web.git')
const name = repo.replace(/\/+$/, '').split('/').pop().replace(/\.git$/, '')
if (base !== `/${name}/`) stop(`En brand.json "base" debe ser "/${name}/" (si no, el sitio sale en blanco).`)
const same = (url) => url.replace(/\.git$/, '').toLowerCase()
if (same(tryGit('.', 'remote', 'get-url', 'origin')) === same(repo)) stop('"repo" es el repositorio del código. Usa otro, solo para publicar.')

execSync('npm run build:pages', { stdio: 'inherit' })

const web = resolve(process.env.PUBLISH_DIR || `../${basename(process.cwd())}-web`)
if (!existsSync(join(web, '.git'))) execFileSync('git', ['clone', repo, web], { stdio: 'inherit' })
if (same(git(web, 'remote', 'get-url', 'origin')) !== same(repo)) stop(`${web} apunta a otro repositorio. Revísala o bórrala.`)
if (!tryGit(web, 'rev-parse', '--verify', 'HEAD')) git(web, 'symbolic-ref', 'HEAD', 'refs/heads/main')

rmSync(join(web, 'docs'), { recursive: true, force: true })
cpSync('docs', join(web, 'docs'), { recursive: true })
git(web, 'add', '-A', 'docs')
if (tryGit(web, 'status', '--porcelain')) git(web, 'commit', '-m', `Publicación ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`)
execFileSync('git', ['-C', web, 'push', '-u', 'origin', 'HEAD'], { stdio: 'inherit' })
console.log(`\n✔ Publicado. En GitHub, la primera vez: Settings → Pages → main y /docs.`)
