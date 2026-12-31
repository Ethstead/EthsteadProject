import { describe, expect, it } from 'vitest'
import { DEFAULT_RULES, judge, squares } from '../src/check/read'
import { reportOf, type Facts } from '../src/check/xlayer'
import { listed } from '../src/wallet/xlayer'
import { clean } from '../src/chain/xlayer'
import { isOkx, type Found } from '../src/wallet/wallet'
import { COMMANDS, PAGES, complete, parse } from '../src/term/run'
import { NAV } from '../src/ui/Shell'

const A = '0x' + '1'.repeat(40), facts = (o: Partial<Facts> = {}): Facts => ({ name: 'Test', symbol: 'T', decimals: 0, supply: 1000n, held: [{ address: A, label: 'Uniswap v4', kind: 'pool', value: 700n }, { address: A, label: '', kind: 'burn', value: 0n }], count: 300, top10: 95, verified: true, ...o })
const states = (f: Facts) => Object.fromEntries(judge(reportOf(A, f), DEFAULT_RULES).map(l => [l.id, l.state]))

describe('a token on X Layer', () => {
  it('counts pools apart, and gives the wallets as a limit', () => {
    const r = reportOf(A, facts()); expect(r.by).toMatchObject({ pool: 70, rest: 30 }); expect(r.holderList).toHaveLength(1); expect(squares(r.by)).toHaveLength(100)
    expect(r.bounds).toEqual({ largest: 30, top10: 30, top10Least: 25 })
  })
  it('calls it fine only when even the most possible is within the limit', () => {
    expect(states(facts({ held: [{ address: A, label: '', kind: 'pool', value: 970n }], top10: 99 }))).toMatchObject({ largest: 'ok', top10: 'ok', holders: 'ok', verified: 'ok', deployer: 'unknown' })
    expect(states(facts({ held: [{ address: A, label: '', kind: 'pool', value: 600n }], top10: 85 }))).toMatchObject({ largest: 'unknown', top10: 'unknown' })
    expect(states(facts({ held: [{ address: A, label: '', kind: 'pool', value: 100n }], top10: 90 }))).toMatchObject({ largest: 'unknown', top10: 'flag' })
  })
  it('says unknown instead of zero when it could not read', () => {
    expect(states(facts({ held: null, count: null, top10: null, verified: null }))).toEqual({ largest: 'unknown', top10: 'unknown', deployer: 'unknown', holders: 'unknown', verified: 'unknown' })
  })
})
describe('tokens on X Layer', () => {
  it('takes each price from the busiest pool, and leaves out OKB itself', () => {
    const t = (id: string, address: string) => ({ id, attributes: { address, name: id, symbol: id, decimals: 18 } }), pool = (b: string, q: string, price: string, v: string) => ({ attributes: { base_token_price_usd: price, quote_token_price_usd: '90', volume_usd: { h24: v } }, relationships: { base_token: { data: { id: b } }, quote_token: { data: { id: q } } } })
    const l = listed([{ data: [pool('a', 'okb', '2', '500'), pool('a', 'okb', '9', '10')], included: [t('a', A), t('okb', '0x' + '0'.repeat(40))] }, null])
    expect(l).toEqual([{ address: A, name: 'a', symbol: 'a', decimals: 18, price: 2, volume: 510 }])
  })
  it('strips hidden characters from names', () => { expect(clean('A\u202Eb\u200B  c', 10)).toBe('A b c'); expect(clean('x'.repeat(50), 5)).toBe('xxxxx') })
})
describe('the move to X Layer', () => {
  it('knows OKX Wallet', () => { const f = (name: string, id: string) => ({ name, id }) as Found; expect(isOkx(f('OKX Wallet', 'com.okex.wallet'))).toBe(true); expect(isOkx(f('MetaMask', 'io.metamask'))).toBe(false) })
  it('has no Pons left', () => { expect(PAGES).not.toContain('pons'); expect(COMMANDS.some(c => c[0] === 'pons')).toBe(false); expect(NAV.some(n => n[0] as string === 'pons')).toBe(false); expect(parse('pons').cmd).toBe('ask'); expect(complete('balance x')).toBe('balance xlayer ') })
})
