/** The project's own token address, once the owner has published it. Public. */
import { no, reply } from '../src/server/guard.js'
import { readContract } from '../src/server/store.js'

export async function GET(): Promise<Response> {
  try { return reply({ contract: await readContract() }, 200, 15) } catch (e) { console.error('site:', (e as Error).message); return no('The address could not be read just now.', 502) }
}
