import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Address, split, useAddress } from './router'
import { Shell, NAV } from './ui/Shell'
import { PageHead } from './ui/kit'
import { Wait, Wipe, still, type Veil } from './ui/motion'
import { useGlide } from './ui/scroll'
import { SITE } from './config'
import Home from './pages/Home'

const LOAD: Record<string, () => Promise<{ default: React.ComponentType }>> = {
  chat: () => import('./pages/Chat'),
  room: () => import('./pages/Room'),
  pons: () => import('./pages/Pons'),
  game: () => import('./pages/Game'),
  check: () => import('./pages/Check'),
  make: () => import('./pages/Make'),
  learn: () => import('./pages/Learn'),
  dashboard: () => import('./pages/Dashboard'),
  terminal: () => import('./pages/Terminal'),
  get: () => import('./pages/Get'),
  engine: () => import('./pages/Engine'),
  admin: () => import('./pages/Admin'),
}
const PAGES = Object.fromEntries(Object.entries(LOAD).map(([k, f]) => [k, lazy(f)]))

/** A page that fails takes only itself down. Without this the whole site would go white. */
class Safe extends Component<{ children: React.ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <div className="page"><PageHead title="This page did not open" sub="The site may have been updated, or the connection dropped. What you taught is safe in this browser."><p><button type="button" className="btn solid" onClick={() => location.reload()}>Load it again</button></p></PageHead></div> : this.props.children }
}
const Lost = () => <div className="page"><PageHead title="Nothing here" sub="This page does not exist."><p><a className="btn solid" href="#/">Go home</a></p></PageHead></div>

export default function App() {
  const address = useAddress(), [shown, setShown] = useState(address), next = split(address).page, page = split(shown).page, P = PAGES[page], known = NAV.find(n => n[0] === page), veil = useRef<Veil | null>(null)
  useGlide()
  // Within one page the address changes at once. Only a change of page goes through the sheet.
  if (next === page && shown !== address) setShown(address)
  useEffect(() => {
    if (next === page) return
    if (still() || document.visibilityState !== 'visible') { setShown(address); return }
    let on = true; const v = veil.current!
    Promise.all([v.close(NAV.find(n => n[0] === next)?.[1] ?? ''), LOAD[next]?.().catch(() => {})]).then(() => { if (on) setShown(address) })
    return () => { on = false }
  }, [address])
  useEffect(() => {
    scrollTo(0, 0)
    document.title = page === 'admin' ? `Admin | ${SITE.name}` : page && known ? `${known[1]} | ${SITE.name}` : `${SITE.name} | the AI you teach by correcting it`
  }, [page])
  useEffect(() => {
    if (next !== page) return
    // Two frames, so the new page is drawn before the sheet opens.
    let b = 0, on = true
    // On the first visit it also waits for the type and the page itself, but never for long.
    Promise.race([Promise.all([document.fonts.ready, LOAD[page]?.().catch(() => {})]), new Promise(ok => setTimeout(ok, 2500))]).then(() => { if (on) b = requestAnimationFrame(() => { b = requestAnimationFrame(() => veil.current?.open()) }) })
    return () => { on = false; cancelAnimationFrame(b) }
  }, [page, next === page])
  return <>
    <Address value={shown}><Shell page={page} next={next}>{page === '' ? <Home /> : P ? <Safe key={page}><Suspense fallback={<div className="page pagewait" aria-busy="true"><Wait big /></div>}><P /></Suspense></Safe> : <Lost />}</Shell></Address>
    <Wipe veil={veil} />
  </>
}
