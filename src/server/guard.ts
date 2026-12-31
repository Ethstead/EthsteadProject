/** Small shared pieces for the functions on the server. Keys are read here from the environment and never sent on. */
import { getCache, ipAddress } from '@vercel/functions'
import { createHash, timingSafeEqual } from 'node:crypto'

// Kept by Vercel between calls. On a machine without it, this memory is used instead.
const local = new Map<string, { v: unknown; until: number }>()
const cache = () => { try { return getCache({ namespace: 'jl' }) } catch { return null } }
export async function recall<T>(key: string): Promise<T | null> {
  const l = local.get(key); if (l && l.until > Date.now()) return l.v as T
  return (await cache()?.get(key).catch(() => null) ?? null) as T | null
}
/** What was used last goes to the end, so making room never forgets a number that is still being counted. */
const put = (key: string, v: unknown, seconds: number) => {
  if (local.size > 5000) for (const [k, x] of local) if (x.until < Date.now() || local.size > 5000) local.delete(k)
  local.delete(key); local.set(key, { v, until: Date.now() + seconds * 1000 })
}
export async function keep(key: string, v: unknown, seconds: number) {
  put(key, v, seconds)
  await cache()?.set(key, v, { ttl: seconds }).catch(() => {})
}
/** Counts one use. False when the limit for this stretch of time is reached. With `use` 0 it only looks. */
export async function count(name: string, max: number, seconds: number, use = 1): Promise<boolean> {
  // Its own number is raised before anything is waited for, so many calls at the same moment cannot slip past.
  const key = `${name}:${Math.floor(Date.now() / 1000 / seconds)}`, n = Number(local.get(key)?.v ?? 0)
  if (n || use) put(key, Math.min(n + use, max), seconds)
  if (n >= max) return false
  // Several copies of this function can run at once, so the shared number counts as well.
  const all = Number(await cache()?.get(key).catch(() => 0) ?? 0)
  if (all >= max) return false
  if (use) await cache()?.set(key, Math.max(n, all) + use, { ttl: seconds }).catch(() => {})
  return true
}
/** Checks a password. After ten wrong ones from one visitor even the right one is refused for the rest of the hour. Otherwise a program could go on guessing. */
export async function unlock(name: string, r: Request, given: string, right: string): Promise<'open' | 'wrong' | 'tired'> {
  const ok = same(given, right)
  return await count(`${name}:${who(r)}`, 10, 3600, ok ? 0 : 1) ? ok ? 'open' : 'wrong' : 'tired'
}
/** Stands in for the visitor's address, which itself is not stored. */
export const who = (r: Request) => createHash('sha256').update('jl' + (ipAddress(r) ?? 'local') + new Date().toISOString().slice(0, 10)).digest('hex').slice(0, 16)
/** Only this site's own pages may call. */
export const ours = (r: Request) => { const o = r.headers.get('origin'), s = r.headers.get('sec-fetch-site'); try { return (!s || s === 'same-origin') && !!o && new URL(o).host === (r.headers.get('x-forwarded-host') ?? r.headers.get('host')) } catch { return false } }
export const same = (a: string, b: string) => { const h = (s: string) => createHash('sha256').update(s).digest(); return timingSafeEqual(h(a), h(b)) }
export const reply = (v: unknown, status = 200, cacheFor = 0) => Response.json(v, { status, headers: { 'cache-control': cacheFor ? `public, s-maxage=${cacheFor}, stale-while-revalidate=${cacheFor}` : 'no-store' } })
export const no = (error: string, status = 400) => reply({ error }, status)
/** Reads a small JSON body, or nothing. */
export async function body(r: Request, max: number): Promise<Record<string, unknown> | null> {
  if (Number(r.headers.get('content-length') ?? 0) > max) return null
  try { const t = await r.text(); if (t.length > max) return null; const v = JSON.parse(t); return v && typeof v === 'object' && !Array.isArray(v) ? v : null } catch { return null }
}
