/**
 * The token check on X Layer. No public source there lists every holder without a key, so this reads what can be known:
 * supply, pools and burned tokens from the chain, holder counts from GeckoTerminal, source code from Sourcify.
 */
import type { Address } from 'viem'
import { ABI, clean, node } from '../chain/xlayer'
import { KINDS, get, type Holder, type Kind, type Report } from './read'

export const GECKO = 'https://api.geckoterminal.com/api/v2/networks/x-layer'
/** One contract holds the tokens of every Uniswap v4 pool. */
const POOLS: Address = '0x360E68faCcca8cA495c1B759Fd9EEe466db9FB32', ZERO: Address = `0x${'0'.repeat(40)}`, DEAD: Address = '0x000000000000000000000000000000000000dEaD'

export type Facts = {
  name: string; symbol: string; decimals: number; supply: bigint
  /** What the pools, the burn addresses and the token's own contract hold. Null when it could not be read. */
  held: { address: string; label: string; kind: Kind; value: bigint }[] | null
  count: number | null; top10: number | null; verified: boolean | null
}
const share = (a: bigint, b: bigint) => b > 0n ? Number((a * 1_000_000n) / b) / 10_000 : 0

export function reportOf(address: string, f: Facts): Report {
  const holderList: Holder[] = (f.held ?? []).filter(h => h.value > 0n).map(h => ({ address: h.address, label: h.label, kind: h.kind, share: share(h.value, f.supply) })).sort((a, b) => b.share - a.share)
  const by = Object.fromEntries(Object.keys(KINDS).map(k => [k, 0])) as Record<Kind, number>
  holderList.forEach(h => (by[h.kind] += h.share))
  const known = holderList.reduce((s, h) => s + h.share, 0), outside = Math.max(0, 100 - known); by.rest = outside
  return {
    chain: 'xlayer', address, name: f.name, symbol: f.symbol, supply: Number(f.supply) / 10 ** f.decimals, holders: f.count, holderList, by,
    largest: null, top10: null, deployer: null, deployerShare: null, deployerIsContract: null, verified: f.verified, complete: false, at: Date.now(),
    // No wallet can hold more than what lies outside the pools, and ten of them no more than the ten largest holders of any kind.
    bounds: f.held ? { largest: outside, top10: f.top10 === null ? outside : Math.min(outside, f.top10), top10Least: f.top10 === null ? 0 : Math.max(0, f.top10 - known) } : null,
  }
}

export async function readXLayer(a: string): Promise<Report> {
  const address = a as Address, soft = (url: string) => get(url, AbortSignal.timeout(15000)).catch(() => null)
  const chain = async () => {
    const t = { address, abi: ABI } as const, of = (who: Address) => ({ ...t, functionName: 'balanceOf', args: [who] }) as const
    return Promise.all([node.getCode({ address }), node.multicall({ contracts: [{ ...t, functionName: 'name' }, { ...t, functionName: 'symbol' }, { ...t, functionName: 'decimals' }, { ...t, functionName: 'totalSupply' }, of(POOLS), of(DEAD), of(ZERO), of(address)] })])
  }
  const [[code, r], info, market, source] = await Promise.all([
    chain().catch(() => { throw new Error('X Layer could not be reached. Check your connection and try again.') }),
    soft(`${GECKO}/tokens/${a}/info`), soft(`${GECKO}/tokens/${a}?include=top_pools`),
    // Sourcify answers 404 for code it has not seen. It may still be verified on the OKX explorer, so that is not a no.
    soft(`https://sourcify.dev/server/v2/contract/196/${a}`),
  ])
  if (!code || code === '0x' || r[3].status === 'failure') throw new Error('No token at this address on X Layer. Is it on another network?')
  // Older kinds of pool are contracts of their own. A v4 pool has a longer number instead of an address.
  const pools: { address: Address; name: string }[] = (market?.included ?? []).filter((p: any) => /^0x[0-9a-fA-F]{40}$/.test(p.attributes?.address ?? '')).map((p: any) => ({ address: p.attributes.address, name: clean(p.attributes.name, 40) }))
  const more = pools.length ? await node.multicall({ contracts: pools.map(p => ({ address, abi: ABI, functionName: 'balanceOf', args: [p.address] }) as const) }).catch(() => null) : []
  const got = (x: { status: string; result?: unknown }) => x.status === 'success' ? x.result as bigint : 0n
  const holders = info?.data?.attributes?.holders, top = Number(holders?.distribution_percentage?.top_10 ?? NaN), count = Number(holders?.count ?? NaN)
  return reportOf(a, {
    name: clean(r[0].result, 60) || 'No name', symbol: clean(r[1].result, 16) || '?', decimals: Number(r[2].result ?? 18), supply: r[3].result as bigint,
    held: r[4].status === 'failure' || !more ? null : [
      { address: POOLS, label: 'Uniswap v4', kind: 'pool', value: got(r[4]) }, ...pools.map((p, i) => ({ address: p.address, label: p.name, kind: 'pool' as const, value: got(more[i]) })),
      { address: DEAD, label: '', kind: 'burn', value: got(r[5]) }, { address: ZERO, label: '', kind: 'burn', value: got(r[6]) }, { address: a, label: 'The token itself', kind: 'contract', value: got(r[7]) },
    ],
    count: Number.isFinite(count) && count > 0 ? count : null, top10: Number.isFinite(top) ? top : null, verified: source?.match ? true : null,
  })
}
