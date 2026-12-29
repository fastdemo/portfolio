import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { cp, mkdir, rename, rm } from 'node:fs/promises'
import { dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const root = dirname(fileURLToPath(import.meta.url))
const base = '/portfolio/'
const archiveRoot = resolve(root, 'Archived')
const distRoot = resolve(root, 'dist')
const fontDir = process.env.DIE_GROTESK_DIR ?? '/Users/khang/Documents/DieGrotesk'
const fontFiles = {
  roman: resolve(fontDir, 'die-grotesk-vf-roman.ttf'),
  italic: resolve(fontDir, 'die-grotesk-vf-italic.ttf'),
}

interface DraftMeta {
  id: string
  number: string
  name: string
  form: string
  summary: string
}

const drafts = JSON.parse(readFileSync(resolve(root, 'shared/drafts.json'), 'utf8')) as DraftMeta[]
const draftEntry = (draft: DraftMeta) => resolve(root, draft.id, 'index.html')
const navEntry = resolve(root, 'nav-page/index.html')

const input: Record<string, string> = {
  hub: navEntry,
}
for (const draft of drafts) {
  const entry = draftEntry(draft)
  if (existsSync(entry)) {
    input[draft.id] = entry
  }
}

function navPagePlugin(): Plugin {
  return {
    name: 'main-nav-page',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [pathname, query] = (req.url ?? '').split('?')
        if (pathname === base || pathname === `${base}index.html`) {
          req.url = `${base}nav-page/index.html${query ? `?${query}` : ''}`
        }
        next()
      })
    },
    async closeBundle() {
      const builtEntry = resolve(distRoot, 'nav-page/index.html')
      if (!existsSync(builtEntry)) return
      await rename(builtEntry, resolve(distRoot, 'index.html'))
      await rm(resolve(distRoot, 'nav-page'), { recursive: true, force: true })
    },
  }
}

function draftsPlugin(entries: DraftMeta[]): Plugin {
  const virtualId = 'virtual:main-drafts'
  const resolvedId = `\0${virtualId}`

  return {
    name: 'main-drafts',
    resolveId(id) {
      if (id === virtualId) return resolvedId
      return null
    },
    load(id) {
      if (id !== resolvedId) return null
      const withStatus = entries.map((draft) => ({
        ...draft,
        status: existsSync(draftEntry(draft)) ? 'ready' : 'queued',
      }))
      return `export default ${JSON.stringify(withStatus)}`
    },
    configureServer(server) {
      const refresh = (file: string) => {
        if (!entries.some((draft) => draftEntry(draft) === file)) return
        const mod = server.moduleGraph.getModuleById(resolvedId)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
}

function serveFileWithRanges(
  req: { method?: string; headers: { range?: string } },
  res: import('node:http').ServerResponse,
  file: string,
  next: () => void,
) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next()
    return
  }

  const size = statSync(file).size
  const type = mime[extname(file).toLowerCase()] ?? 'application/octet-stream'
  const range = req.headers.range

  res.setHeader('Content-Type', type)
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Cache-Control', 'no-cache')

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range)
    if (match) {
      const start = match[1] ? Number(match[1]) : 0
      const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
      if (Number.isFinite(start) && Number.isFinite(end) && start <= end && start < size) {
        res.statusCode = 206
        res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
        res.setHeader('Content-Length', String(end - start + 1))
        if (req.method === 'HEAD') res.end()
        else createReadStream(file, { start, end }).pipe(res)
        return
      }
    }
  }

  res.statusCode = 200
  res.setHeader('Content-Length', String(size))
  if (req.method === 'HEAD') res.end()
  else createReadStream(file).pipe(res)
}

function archivePlugin(): Plugin {
  return {
    name: 'main-archive',
    configureServer(server) {
      if (!existsSync(archiveRoot)) return
      const prefix = `${base}Archived/`
      server.middlewares.use((req, res, next) => {
        const requestPath = (req.url ?? '').split('?')[0]
        if (!requestPath.startsWith(prefix)) return next()

        let relative: string
        try {
          relative = decodeURIComponent(requestPath.slice(prefix.length))
        } catch {
          return next()
        }
        if (relative.includes('\0')) return next()

        let target = resolve(archiveRoot, relative)
        if (target !== archiveRoot && !target.startsWith(archiveRoot + sep)) return next()

        try {
          if (existsSync(target) && statSync(target).isDirectory()) {
            target = resolve(target, 'index.html')
          }
          if (!existsSync(target) || !statSync(target).isFile()) return next()
        } catch {
          return next()
        }

        serveFileWithRanges(req, res, target, next)
      })
    },
    async closeBundle() {
      if (!existsSync(archiveRoot)) return
      const destination = resolve(distRoot, 'Archived')
      await mkdir(distRoot, { recursive: true })
      await cp(archiveRoot, destination, { recursive: true, force: true })
    },
  }
}

function localDieGroteskPlugin(): Plugin {
  const prefix = `${base}__local-fonts/`
  const routes: Record<string, string> = {
    'die-grotesk-roman.ttf': fontFiles.roman,
    'die-grotesk-italic.ttf': fontFiles.italic,
  }

  return {
    name: 'main-local-die-grotesk',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const requestPath = (req.url ?? '').split('?')[0]
        if (!requestPath.startsWith(prefix)) return next()
        const file = routes[requestPath.slice(prefix.length)]
        if (!file || !existsSync(file)) return next()
        res.setHeader('Content-Type', 'font/ttf')
        res.setHeader('Cache-Control', 'no-store')
        createReadStream(file).pipe(res)
      })
    },
    transformIndexHtml() {
      if (!existsSync(fontFiles.roman) || !existsSync(fontFiles.italic)) return []
      return [
        {
          tag: 'style',
          attrs: { 'data-local-font': 'die-grotesk' },
          children: `
@font-face{font-family:"Die Grotesk Dev";src:url("${prefix}die-grotesk-roman.ttf") format("truetype");font-weight:100 900;font-style:normal;font-display:swap}
@font-face{font-family:"Die Grotesk Dev";src:url("${prefix}die-grotesk-italic.ttf") format("truetype");font-weight:100 900;font-style:italic;font-display:swap}
          `.trim(),
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

export default defineConfig({
  base,
  appType: 'mpa',
  publicDir: resolve(root, 'shared/public'),
  plugins: [draftsPlugin(drafts), navPagePlugin(), react(), archivePlugin(), localDieGroteskPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: { input },
  },
})
