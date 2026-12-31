/** What an address holds on X Layer. No public source there lists every token without a key, so it asks the most traded tokens for their balance. */
import type { Address } from 'viem'
import { ABI, node } from '../chain/xlayer'
import { GECKO } from '../check/xlayer'
import { get } from '../check/read'
import { assembleHoldings, tokenOf, type ChainNow, type Holdings } from './holdings'

const WOKB = '0xe538905cf8410324e03a5a23c1c177a474d59b2b', soft = (url: string) => get(url, AbortSignal.timeout(15000)).catch(() => null)
const num = (v: unknown) => { const n = Number(v ?? NaN); return Number.isFinite(n) ? n : null }

/** OKB in dollars. Kept for a minute, because GeckoTerminal allows few questions. */
let last: { v: number; until: number } | null = null
export async function okb(): Promise<number | null> {
  if (last && last.until > Date.now()) return last.v
  const v = num((await soft(`https://api.geckoterminal.com/api/v2/simple/networks/x-layer/token_price/${WOKB}`))?.data?.attributes?.token_prices?.[WOKB]) ?? num((await soft('https://www.okx.com/api/v5/market/ticker?instId=OKB-USDT'))?.data?.[0]?.last)
  if (v) last = { v, until: Date.now() + 60_000 }
  return v
}

export type Listed = { address: string; name: string; symbol: string; decimals: number; price: number | null; volume: number }
/** Turns GeckoTerminal's busiest pools into a list of tokens, each with the price of its busiest pool. */
export function listed(pages: any[]): Listed[] {
  const out = new Map<string, Listed & { best: number }>()
  for (const p of pages) for (const pool of p?.data ?? []) {
    const volume = num(pool.attributes?.volume_usd?.h24) ?? 0
    for (const side of ['base', 'quote'] as const) {
      const id = pool.relationships?.[side + '_token']?.data?.id, t = p.included?.find((x: any) => x.id === id)?.attributes
      if (!t || !/^0x[0-9a-f]{40}$/i.test(t.address) || /^0x0{40}$/.test(t.address) || t.decimals == null) continue
      const key = t.address.toLowerCase(), had = out.get(key), price = num(pool.attributes[side + '_token_price_usd'])
      out.set(key, { address: t.address, name: t.name, symbol: t.symbol, decimals: Number(t.decimals), price: had && had.best >= volume ? had.price : price, volume: (had?.volume ?? 0) + volume, best: Math.max(had?.best ?? 0, volume) })
    }
  }
  return [...out.values()].map(({ best: _, ...t }) => t)
}

export async function readXHoldings(address: string): Promise<Holdings> {
  const me = address as Address, page = (n: number) => soft(`${GECKO}/pools?include=base_token,quote_token&page=${n}`)
  const [[coin, sent], pages, price] = await Promise.all([
    Promise.all([node.getBalance({ address: me }), node.getTransactionCount({ address: me })]).catch(() => { throw new Error('X Layer could not be reached. Check your connection and try again.') }),
    Promise.all([page(1), page(2)]), okb(),
  ])
  const list = listed(pages.filter(Boolean)), held = list.length ? await node.multicall({ contracts: list.map(t => ({ address: t.address as Address, abi: ABI, functionName: 'balanceOf', args: [me] }) as const) }).catch(() => null) : null
  const items = held && list.flatMap((t, i) => { const v = held[i]; return v.status === 'success' && (v.result as bigint) > 0n ? [{ value: String(v.result), token: { address_hash: t.address, name: t.name, symbol: t.symbol, decimals: String(t.decimals), exchange_rate: t.price, volume_24h: t.volume } }] : [] })
  const h = assembleHoldings('xlayer', address, { coin_balance: String(coin), has_tokens: !!items?.some(tokenOf) }, items && { items }, null, { transactions_count: sent }, null, price)
  return { ...h, used: h.eth > 0 || sent > 0 || !!h.tokens?.length }
}

export async function readXChain(): Promise<ChainNow> {
  const [now, gas, ethPrice] = await Promise.all([node.getBlock(), node.getGasPrice(), okb()]).catch(() => { throw new Error('X Layer could not be reached. Try again in a moment.') })
  const back = await node.getBlock({ blockNumber: now.number - 100n }).catch(() => null)
  return { chain: 'xlayer', ethPrice, gas: Number(gas) / 1e9, block: Number(now.number), blockMs: back ? Number(now.timestamp - back.timestamp) * 10 : null, days: null, at: Date.now() }
}
