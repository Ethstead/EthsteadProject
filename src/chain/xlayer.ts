/** Reads X Layer straight from its public nodes. Shared by the pages and the server. Nothing here signs or sends. */
import { createPublicClient, defineChain, fallback, http, parseAbi, type Address } from 'viem'

export const NODES = ['https://rpc.xlayer.tech', 'https://xlayerrpc.okx.com', 'https://xlayer.drpc.org']
export const chain = defineChain({ id: 196, name: 'X Layer', nativeCurrency: { name: 'OKB', symbol: 'OKB', decimals: 18 }, rpcUrls: { default: { http: NODES } }, contracts: { multicall3: { address: '0xcA11bde05977b3631167028862bE2a173976CA11' } } })
export const node = createPublicClient({ chain, transport: fallback(NODES.map(u => http(u, { timeout: 9000, retryCount: 1 }))) })

export const ABI = parseAbi([
  'function name() view returns (string)', 'function symbol() view returns (string)', 'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)', 'function balanceOf(address owner) view returns (uint256)',
])

/** Names are written by strangers: no hidden or direction-changing characters, no stacks of accents, a fixed length. */
export const clean = (s: unknown, max: number) => [...String(s ?? '').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Co}]/gu, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim()].slice(0, max).join('')

/** What a token calls itself. Null when there is no token there; throws when the chain cannot be reached. */
export async function readName(address: Address): Promise<{ name: string; symbol: string } | null> {
  const code = await node.getCode({ address }); if (!code || code === '0x') return null
  const [n, s] = await node.multicall({ contracts: [{ address, abi: ABI, functionName: 'name' }, { address, abi: ABI, functionName: 'symbol' }] })
  const name = clean(n.result, 60), symbol = clean(s.result, 16); return name && symbol ? { name, symbol } : null
}
