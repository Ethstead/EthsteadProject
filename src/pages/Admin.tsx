import { useState, type FormEvent } from 'react'
import './tools.css'
import type { Contract } from '../server/store'
import { explorer, setContract } from '../ui/contract'
import { Copy, PageHead, Spec } from '../ui/kit'
import { SITE } from '../config'

const About = ({ c }: { c: Contract }) => <><Spec rows={[['Name', c.name], ['Symbol', c.symbol], ['Chain', 'X Layer']]} /><p className="mono breakall">{c.address}</p></>

async function admin(b: Record<string, unknown>): Promise<{ contract: Contract | null }> {
  const r = await fetch('/api/admin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(65_000) }).catch(() => { throw new Error('The site’s server could not be reached. Check your connection and try again.') })
  const j = await r.json().catch(() => null)
  if (!r.ok || !j) throw new Error(j?.error ?? 'The site’s server did not answer. Try again in a moment.')
  return j
}

/** For the owner: the token address the site shows. The password stays in this tab's memory and is gone after a reload. */
export default function Admin() {
  const [password, setPassword] = useState(''), [open, setOpen] = useState(false), [live, setLive] = useState<Contract | null>(null), [address, setAddress] = useState(''), [found, setFound] = useState<Contract | null>(null), [sure, setSure] = useState(false), [busy, setBusy] = useState(''), [err, setErr] = useState(''), [said, setSaid] = useState('')
  const act = async (what: string, then: (c: Contract | null) => void, more: object = {}) => { setBusy(what); setErr(''); setSaid(''); try { then((await admin({ password, do: what, ...more })).contract) } catch (e) { setErr((e as Error).message) } finally { setBusy('') } }
  const shown = (c: Contract | null) => { setLive(c); setContract(c) }
  const submit = (f: () => void) => (e: FormEvent) => { e.preventDefault(); f() }
  const note = <>{err && <p className="err" role="alert">{err}</p>}<p className="good" role="status">{said}</p></>
  if (!open) return (
    <div className="page slim admin"><PageHead title="Admin" sub="Sign in to set the contract address shown on the site." />
      <form className="card stack" onSubmit={submit(() => act('open', c => { shown(c); setOpen(true) }))}>
        <label>Password<input className="field mono" type="password" value={password} onChange={e => setPassword(e.target.value.trim())} autoComplete="current-password" autoFocus /></label>
        <div><button className="btn solid" disabled={!password || !!busy}>{busy ? 'Signing in' : 'Sign in'}</button></div>{note}
      </form></div>
  )
  return (
    <div className="page slim admin"><PageHead title="Contract address" sub="Publishing shows the address on the home page, in the footer and in the answers. Visitors see it within a minute." />
      <section className="card stack"><h2 className="h3">{live ? 'On the site now' : 'Nothing is published'}</h2>
        {live ? <><About c={live} /><div className="row"><Copy text={live.address}>Copy address</Copy><a className="btn sm" href={explorer(live.address)} target="_blank" rel="noreferrer">Open explorer</a>
          {sure ? <><button type="button" className="btn sm hot" disabled={!!busy} onClick={() => act('remove', c => { shown(c); setSure(false); setSaid('Removed. The site says again that there is no token.') })}>{busy === 'remove' ? 'Removing' : 'Remove from the site'}</button><button type="button" className="btn sm" onClick={() => setSure(false)}>Keep it</button></> : <button type="button" className="btn sm" onClick={() => setSure(true)}>Remove</button>}</div></>
          : <p className="mute">The site says that {SITE.name} has no token.</p>}</section>
      <form className="card stack" onSubmit={submit(() => act('check', setFound, { address }))}>
        <label>{live ? 'Replace it with' : 'Contract address'}<input className="field mono" value={address} onChange={e => { setAddress(e.target.value.trim()); setFound(null) }} placeholder="0x" spellCheck={false} autoComplete="off" /></label>
        {!found && <div><button className="btn solid" disabled={!address || !!busy}>{busy === 'check' ? 'Reading the chain' : 'Check address'}</button></div>}
        {found && <><h2 className="h3">Is this your token?</h2><About c={found} /><p className="mute">Anyone can copy a name. Compare the whole address with the one from your launch.</p>
          <div className="row"><button type="button" className="btn solid" disabled={!!busy} onClick={() => act('publish', c => { shown(c); setFound(null); setAddress(''); setSaid('Published.') }, { address })}>{busy === 'publish' ? 'Publishing' : 'Publish address'}</button><button type="button" className="btn" onClick={() => setFound(null)}>Cancel</button></div></>}
      </form>{note}</div>
  )
}
