import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

/** Lists every built file in the service worker, so the whole site opens offline after one visit. */
const offline = () => ({
  name: 'offline', apply: 'build' as const,
  closeBundle() {
    const files = readdirSync('dist/assets').filter(f => /\.(js|css|woff2|webp)$/.test(f) && !/^(phone|secp256k1)-/.test(f)).map(f => './assets/' + f).concat('./words.json')
    const version = createHash('sha1').update(files.join() + readFileSync('dist/index.html') + readFileSync('public/sw.js')).digest('hex').slice(0, 10)
    writeFileSync('dist/sw.js', readFileSync('public/sw.js', 'utf8').replace("'dev', FILES = []", `'${version}', FILES = ${JSON.stringify(files)}`))
  },
})

/** Runs the functions of api/ during development, the way Vercel does. */
const functions = (): Plugin => ({
  name: 'functions', apply: 'serve',
  configureServer(s) {
    if (existsSync('.env')) process.loadEnvFile('.env')
    s.middlewares.use((req, res, next) => { if (/^\/admin\/?$/.test((req.url ?? '').split('?')[0])) { res.statusCode = 302; res.setHeader('location', '/#/admin'); res.end() } else next() })
    s.middlewares.use('/api', async (req, res) => {
      const name = (req.url ?? '').split('?')[0].slice(1)
      if (!/^[a-z]+$/.test(name) || !existsSync(`api/${name}.ts`)) { res.statusCode = 404; res.end(); return }
      const parts: Buffer[] = []; for await (const c of req) parts.push(c as Buffer)
      const f = (await s.ssrLoadModule(`/api/${name}.ts`))[req.method!], h = new Headers(Object.entries(req.headers).filter(x => typeof x[1] === 'string') as [string, string][])
      const r: Response = f ? await f(new Request(`http://${req.headers.host}/api${req.url}`, { method: req.method, headers: h, body: parts.length ? Buffer.concat(parts) : undefined })) : new Response(null, { status: 405 })
      res.statusCode = r.status; r.headers.forEach((v, k) => res.setHeader(k, v)); res.end(await r.text())
    })
  },
})

/** Puts the name from brand.json into the page and into the file that phones read when the site is installed. */
const { name } = JSON.parse(readFileSync('brand.json', 'utf8')) as { name: string }
const icon = (src: string, size: number) => ({ src, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any' })
const MANIFEST = JSON.stringify({ name, short_name: name, description: 'Teach an AI by correcting it.', start_url: './#/chat', scope: './', display: 'standalone', background_color: '#f2efe7', theme_color: '#f2efe7', icons: [icon('./icon-192.png', 192), icon('./icon.png', 512)] })
const brand = (): Plugin => ({
  name: 'brand',
  configureServer(s) { s.middlewares.use('/manifest.webmanifest', (_, res) => { res.setHeader('content-type', 'application/manifest+json'); res.end(MANIFEST) }) },
  generateBundle() { this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: MANIFEST }) },
  transformIndexHtml: { order: 'post', handler: html => ({ html: html.replaceAll('__NAME__', name.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)), tags: [{ tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' }] }) },
})

/** Link previews need full addresses. The domain comes from SITE_URL, or from Vercel. Without one the picture is left out instead of pointing to a wrong place. */
const preview = (): Plugin => {
  let site = ''
  return {
    name: 'preview',
    config(_, { mode }) {
      const given = loadEnv(mode, '.', 'SITE_').SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL
      if (given) site = new URL(/^https?:/.test(given) ? given : 'https://' + given).origin
    },
    transformIndexHtml: () => site ? [
      { tag: 'meta', attrs: { property: 'og:url', content: site + '/' }, injectTo: 'head' },
      { tag: 'meta', attrs: { property: 'og:image', content: site + '/share.jpg' }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
    ] : [],
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), offline(), functions(), brand(), preview()],
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 1800 },
  optimizeDeps: { include: ['@tensorflow/tfjs-core','@tensorflow/tfjs-core/dist/register_all_gradients','@tensorflow/tfjs-backend-webgpu','@tensorflow/tfjs-backend-webgl','three','lucide-react','react-dom/client'], exclude: ['@huggingface/transformers'] },
})
