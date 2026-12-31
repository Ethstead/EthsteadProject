/** The owner's page at /admin: checks, publishes and removes the token address shown on the site. */
import { getAddress, isAddress } from 'viem'
import { readName } from '../src/pons/chain.js'
import { body, no, ours, reply, unlock } from '../src/server/guard.js'
import { canKeep, readContract, writeContract } from '../src/server/store.js'

export async function POST(request: Request): Promise<Response> {
  if (!ours(request)) return no('This only works from the site itself.', 403)
  const password = process.env.ADMIN_PASSWORD
  if (!password || password.length < 20) return no('The admin page is not switched on. Set ADMIN_PASSWORD, at least 20 characters.', 503)
  const b = await body(request, 2000)
  if (!b) return no('That request could not be read.')
  const door = await unlock('admin', request, typeof b.password === 'string' ? b.password : '', password)
  if (door !== 'open') return door === 'wrong' ? no('That is not the password.', 401) : no('Too many wrong passwords. Try again in an hour.', 429)
  if (!canKeep()) return no('There is no storage yet. Connect a Redis database to this project in Vercel, under Storage, then deploy again.', 503)
  try {
    if (b.do === 'open') return reply({ contract: await readContract() })
    if (b.do === 'remove') { await writeContract(null); return reply({ contract: null }) }
    if (b.do !== 'check' && b.do !== 'publish') return no('Unknown request.')
    const raw = typeof b.address === 'string' ? b.address.trim() : ''
    if (/^(0x)?[0-9a-fA-F]{64}$/.test(raw)) return no('That has the length of a private key, not of an address. It was not saved. Never paste a private key on any website.')
    if (!/^0x[0-9a-fA-F]{40}$/.test(raw)) return no('A contract address starts with 0x and has 42 characters.')
    // Capital letters in an address are a checksum, so a mistyped character shows.
    if (!isAddress(raw)) return no('A character in this address is wrong. Copy it again from where you launched.')
    const address = getAddress(raw), found = await readName(address)
    if (!found) return no('There is no token at this address on Robinhood Chain.', 404)
    const contract = { address, ...found, at: Date.now() }
    if (b.do === 'publish') await writeContract(contract)
    return reply({ contract })
  } catch (e) { console.error('admin:', (e as Error).name); return no('Robinhood Chain or the storage did not answer. Nothing was changed. Try again.', 502) }
}
