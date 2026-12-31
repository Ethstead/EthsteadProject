/** Serves the built site and the functions of api/ on one port, without Vercel.
 *
 *  npm run build && npm start        http://127.0.0.1:5180
 *
 *  PORT, HOST     where it listens. HOST is this computer only unless you set it, for example to 0.0.0.0
 *  TRUST_PROXY=1  only behind your own reverse proxy: takes the visitor's address from its x-real-ip header
 *                 The proxy has to set that header itself, see docs/vps.md
 *  Keys are read from .env, see .env.example.
 */
import { createServer } from 'node:http'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { gzip } from 'node:zlib'

const ROOT = fileURLToPath(new URL('.', import.meta.url)), DIST = join(ROOT, 'dist')
if (existsSync(join(ROOT, '.env'))) process.loadEnvFile(join(ROOT, '.env'))
process.env.DATA_DIR ||= join(ROOT, 'data')
const PORT = Number(process.env.PORT) || 5180, HOST = process.env.HOST || '127.0.0.1', MOST = 4_500_000
if (!existsSync(join(DIST, 'index.html'))) { console.error('There is no built site yet. Run: npm run build'); process.exit(1) }

// Node runs TypeScript by itself, but the files import each other as .js, the way Vercel wants it.
registerHooks({ resolve(name, from, next) { try { return next(name, from) } catch (e) { if (!name.startsWith('.')) throw e; return next(name.replace(/\.js$/, '') + '.ts', from) } } })
const api = Object.fromEntries(await Promise.all(readdirSync(join(ROOT, 'api')).filter(f => f.endsWith('.ts')).map(async f => [f.slice(0, -3), await import(pathToFileURL(join(ROOT, 'api', f)).href)])))

const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' }
// No other site may put this one in a frame, where it could trick someone into pressing a button they do not see.
const SAFE = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'content-security-policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'self'" }
const zip = promisify(gzip), zipped = new Map()

async function call(name, req, res) {
  const f = api[name]?.[req.method]
  if (!f) { res.writeHead(api[name] ? 405 : 404).end(); return }
  const parts = []; let size = 0
  for await (const c of req) { size += c.length; if (size > MOST) { res.writeHead(413, { 'content-type': 'application/json', connection: 'close' }).end('{"error":"That is too large."}'); return } parts.push(c) }
  const h = new Headers(); for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') h.set(k, v)
  // Limits are counted per visitor, so a visitor must not be able to name an address of their choice.
  if (process.env.TRUST_PROXY !== '1') { h.set('x-real-ip', req.socket.remoteAddress ?? ''); h.delete('x-forwarded-for'); h.delete('x-forwarded-host') }
  const r = await f(new Request(new URL(req.url, 'http://' + (req.headers.host ?? 'localhost')), { method: req.method, headers: h, body: parts.length ? Buffer.concat(parts) : undefined }))
  res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()))
}

async function file(path, req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return }
  let at = normalize(join(DIST, path)); if (at !== DIST && !at.startsWith(DIST + sep)) { res.writeHead(404).end(); return }
  if (existsSync(at) && statSync(at).isDirectory()) at = join(at, 'index.html')
  if (!existsSync(at)) { res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); return }
  const { mtimeMs, size } = statSync(at), tag = `W/"${size.toString(36)}-${Math.round(mtimeMs).toString(36)}"`, kind = extname(at)
  const head = { 'content-type': TYPE[kind] ?? 'application/octet-stream', etag: tag, vary: 'accept-encoding', 'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' }
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, head).end(); return }
  let data = await readFile(at)
  if (/^\.(html|js|css|json|webmanifest|svg|wasm|txt|xml)$/.test(kind) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
    const key = at + tag; if (!zipped.has(key)) zipped.set(key, await zip(data)); data = zipped.get(key); head['content-encoding'] = 'gzip'
  }
  res.writeHead(200, { ...head, 'content-length': data.length }).end(req.method === 'HEAD' ? undefined : data)
}

createServer(async (req, res) => {
  for (const [k, v] of Object.entries(SAFE)) res.setHeader(k, v)
  try {
    const path = decodeURIComponent((req.url ?? '/').split('?')[0]), fn = /^\/api\/([a-z]+)$/.exec(path)
    if (/^\/admin\/?$/.test(path)) res.writeHead(302, { location: '/#/admin' }).end()
    else if (fn) await call(fn[1], req, res); else if (path.startsWith('/api/')) res.writeHead(404).end(); else await file(path, req, res)
  } catch (e) {
    if (!(e instanceof URIError)) console.error(req.method, (req.url ?? '').split('?')[0], e)
    if (!res.headersSent) res.writeHead(e instanceof URIError ? 400 : 500, { 'content-type': 'application/json' }); res.end()
  }
}).listen(PORT, HOST, () => {
  console.log(`${JSON.parse(readFileSync(join(ROOT, 'brand.json'), 'utf8')).name} is at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`)
  for (const [k, what] of [['ANTHROPIC_API_KEY', 'Ask Claude'], ['PONS_API_KEY', 'The launch desk'], ['OWNER_CODE', 'Opening the launch desk'], ['ADMIN_PASSWORD', 'The admin page']]) if (!process.env[k]) console.log(`  ${what} is off: ${k} is not set`)
})
