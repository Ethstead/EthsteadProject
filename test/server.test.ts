import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

vi.mock('@vercel/functions', () => ({ getCache: () => { throw new Error('not on Vercel') }, ipAddress: (r: Request) => r.headers.get('x-ip') ?? undefined }))
vi.mock('../src/chain/xlayer', () => ({ readName: async (a: string) => { if (a.endsWith('3')) throw new Error('down'); return a.endsWith('2') ? null : { name: 'Test Coin', symbol: 'TEST' } } }))

const sent: { url: string; init: any }[] = []
let answer = (_: string) => new Response(null, { status: 500 })
const ask = (body: unknown, h: Record<string, string> = {}) => new Request('https://example.com/api/x', { method: 'POST', headers: { origin: 'https://example.com', host: 'example.com', 'x-ip': '1.1.1.1', ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) })

beforeEach(() => {
  vi.resetModules(); sent.length = 0
  vi.stubGlobal('fetch', async (u: any, init: any) => { const url = String(u?.url ?? u); sent.push({ url, init }); return answer(url) })
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('the admin page', () => {
  const password = 'a-long-password-for-tests', good = '0x' + '1'.repeat(40); let dir = ''
  const load = async () => ({ POST: (await import('../api/admin')).POST, GET: (await import('../api/site')).GET }), now = async (GET: () => Promise<Response>) => (await (await GET()).json()).contract
  beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'site-')); vi.stubEnv('DATA_DIR', dir); vi.stubEnv('ADMIN_PASSWORD', password); for (const k of ['VERCEL', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']) vi.stubEnv(k, '') })
  afterEach(() => rm(dir, { recursive: true, force: true }))
  it('checks without publishing, then publishes and removes', async () => {
    const { POST, GET } = await load(); expect(await now(GET)).toBeNull()
    const seen = await POST(ask({ password, do: 'check', address: good })); expect((await seen.json()).contract.symbol).toBe('TEST'); expect(await now(GET)).toBeNull()
    expect((await POST(ask({ password, do: 'publish', address: ` ${good} ` }))).status).toBe(200); expect((await now(GET)).address).toBe(good)
    expect((await POST(ask({ password, do: 'remove' }))).status).toBe(200); expect(await now(GET)).toBeNull()
  })
  it('refuses wrong passwords and other sites, and changes nothing', async () => {
    const { POST, GET } = await load(); expect((await POST(ask({ password, do: 'publish', address: good }, { origin: 'https://evil.io' }))).status).toBe(403)
    for (const p of ['wrong', '', null, undefined, [password]]) expect((await POST(ask({ password: p, do: 'publish', address: good }))).status).toBe(401)
    for (let i = 0; i < 5; i++) await POST(ask({ password: 'wrong', do: 'open' })); expect((await POST(ask({ password: 'wrong', do: 'open' }))).status).toBe(429); expect(await now(GET)).toBeNull()
  })
  it('refuses even the right password after too many wrong ones, for that visitor only', async () => {
    const { POST } = await load(), at = (ip: string, p: string) => POST(ask({ password: p, do: 'open' }, { 'x-ip': ip })).then(r => r.status)
    const all = await Promise.all(Array.from({ length: 60 }, () => at('7.7.7.7', 'wrong'))); expect(all.filter(s => s === 401).length).toBe(10)
    expect(await at('7.7.7.7', password)).toBe(429); for (let i = 0; i < 15; i++) expect(await at('6.6.6.6', password)).toBe(200)
  })
  it('stays shut without a proper password in the settings', async () => { for (const p of ['', 'short']) { vi.stubEnv('ADMIN_PASSWORD', p); expect((await (await load()).POST(ask({ password: p, do: 'open' }))).status).toBe(503) } })
  it('turns down bad addresses, private keys and places without a token, and keeps the old one', async () => {
    const { POST, GET } = await load(); await POST(ask({ password, do: 'publish', address: good }))
    for (const [a, s] of [['', 400], ['0x12', 400], ['0x' + 'a'.repeat(64), 400], ['0x5fc5360D0400a0Fd4f2af552ADD042D716F1d169', 400], ['0x' + '2'.repeat(40), 404], ['0x' + '3'.repeat(40), 502]] as const) expect((await POST(ask({ password, do: 'publish', address: a }))).status, a).toBe(s)
    expect((await now(GET)).address).toBe(good)
  })
  it('on Vercel, says that storage is missing, and uses the database once connected', async () => {
    vi.stubEnv('VERCEL', '1'); const { POST, GET } = await load(); expect((await POST(ask({ password, do: 'publish', address: good }))).status).toBe(503); expect(await now(GET)).toBeNull()
    vi.stubEnv('KV_REST_API_URL', 'https://db.test'); vi.stubEnv('KV_REST_API_TOKEN', 'test-db-token'); let kept: string | null = null
    answer = () => { const c = JSON.parse(sent.at(-1)!.init.body); if (c[0] === 'SET') kept = c[2]; return Response.json({ result: c[0] === 'GET' ? kept : 'OK' }) }
    expect((await POST(ask({ password, do: 'publish', address: good }))).status).toBe(200); expect((await now(GET)).address).toBe(good); expect(sent[0].init.headers.authorization).toBe('Bearer test-db-token')
  })
})
