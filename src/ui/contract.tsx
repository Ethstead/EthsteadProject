import { useSyncExternalStore } from 'react'
import type { Contract } from '../server/store'
import { EXPLORER } from '../chain/links'
import { Copy } from './kit'

/** undefined: not known yet, or the server could not be reached. null: there is no token. */
let now: Contract | null | undefined, asked = false
const subs = new Set<() => void>()
export const setContract = (c: Contract | null) => { now = c; asked = true; subs.forEach(f => f()) }
export const useContract = () => useSyncExternalStore(f => {
  subs.add(f)
  if (!asked) { asked = true; fetch('/api/site', { cache: 'no-store', signal: AbortSignal.timeout(15_000) }).then(r => r.ok ? r.json() : Promise.reject()).then(j => setContract(j.contract ?? null)).catch(() => { asked = false }) }
  return () => subs.delete(f)
}, () => now)

export const explorer = (address: string) => `${EXPLORER}/token/${address}`
/** The project's own token address. Shows nothing until the owner has published one. */
export function ContractLine() {
  const c = useContract()
  return c ? <div className="ca"><div><a href={explorer(c.address)} target="_blank" rel="noreferrer">{c.symbol} on X Layer</a><code>{c.address}</code></div><Copy text={c.address} /></div> : null
}
