/** Where the site's own token address is kept. On this computer that is a file. Vercel has no disk that lasts, so there it is a Redis database connected to the project. */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export type Contract = { address: string; name: string; symbol: string; at: number }
const KEY = 'site:contract', DIR = () => process.env.DATA_DIR || join(process.cwd(), 'data'), FILE = () => join(DIR(), 'contract.json')
const base = () => { const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN; return url && token ? { url, token } : null }
/** False on Vercel until a database is connected: saving would seem to work and be forgotten. */
export const canKeep = () => !!base() || !process.env.VERCEL

async function redis(...command: string[]): Promise<string | null> {
  const b = base()!, r = await fetch(b.url, { method: 'POST', headers: { authorization: `Bearer ${b.token}`, 'content-type': 'application/json' }, body: JSON.stringify(command), signal: AbortSignal.timeout(8000) })
  if (!r.ok) throw new Error('storage ' + r.status)
  return (await r.json()).result
}
export async function readContract(): Promise<Contract | null> {
  if (!canKeep()) return null
  const t = base() ? await redis('GET', KEY) : await readFile(FILE(), 'utf8').catch(e => { if (e.code === 'ENOENT') return null; throw e })
  return t ? JSON.parse(t) : null
}
export async function writeContract(c: Contract | null) {
  const t = JSON.stringify(c)
  if (base()) { await redis('SET', KEY, t); return }
  // Written next to it first, so nobody reads half a file.
  await mkdir(DIR(), { recursive: true }); await writeFile(FILE() + '.new', t); await rename(FILE() + '.new', FILE())
}
