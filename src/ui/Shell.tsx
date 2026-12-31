import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BookOpen, Boxes, Cpu, Download, LayoutDashboard, Menu, MessageCircleQuestion, MessageSquare, MessagesSquare, Pause, Play, Rocket, ScanSearch, SquareTerminal, Timer, X, type LucideIcon } from 'lucide-react'
import { SITE } from '../config'
import { Leaves, Logo, picture } from './kit'
import { setMoving, useMoving } from './play'
import { Help } from './Help'
import { ConnectSheet, WalletButton } from '../wallet/Connect'
import { HeadLinks } from './HeadLinks'

/** Address, name, and the folder a page is filed under. */
export const NAV = [
  ['', 'Home', ''], ['chat', 'Chat', 'Teach'], ['game', 'Teach Me', 'Teach'], ['room', 'Two in a room', 'Teach'], ['get', 'Take it with you', 'Teach'],
  ['check', 'Token check', 'Tools'], ['make', 'Make in 3D', 'Tools'], ['pons', 'Pons', 'Tools'], ['dashboard', 'Dashboard', 'Tools'], ['terminal', 'Terminal', 'Tools'],
  ['learn', 'Course', 'Understand'], ['engine', 'Engine', 'Understand'],
] as const
export const GROUPS = ['Teach', 'Tools', 'Understand'] as const
export const ICONS: Record<string, LucideIcon> = { chat: MessageSquare, game: Timer, room: MessagesSquare, get: Download, check: ScanSearch, make: Boxes, pons: Rocket, dashboard: LayoutDashboard, terminal: SquareTerminal, learn: BookOpen, engine: Cpu }
const Icon = ({ of }: { of: string }) => { const I = ICONS[of]; return <I size={24} strokeWidth={1.6} /> }
const TOP = ['chat', 'game', 'learn']

export function Socials() {
  const l = SITE.links
  return <>{l.x && <a href={l.x}>X</a>}{l.telegram && <a href={l.telegram}>Telegram</a>}{l.github && <a href={l.github}>GitHub</a>}</>
}

/** Stops or starts everything that moves by itself. */
function Calm() {
  const on = useMoving(), t = on ? 'Pause the animations' : 'Play the animations'
  return <button type="button" className="icon calm" onClick={() => setMoving(!on)} aria-label={t} title={t}>{on ? <Pause size={17} /> : <Play size={17} />}</button>
}

/** The menu already points at the next page while the old one is still leaving. */
export function Shell({ page, next, children }: { page: string; next: string; children: ReactNode }) {
  const home = page === '', known = NAV.find(n => n[0] === page), [open, setOpen] = useState(false), sheet = useRef<HTMLDialogElement>(null)
  useEffect(() => { setOpen(false) }, [next])
  useEffect(() => { if (open) sheet.current?.showModal(); else sheet.current?.close() }, [open])
  return (
    <div className={`shell ${home ? 'at-home' : ''}`}>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <header className="top">
        <Logo />
        <nav aria-label="Main">{TOP.map(p => <a key={p} href={`#/${p}`} aria-current={next === p ? 'page' : undefined}>{NAV.find(n => n[0] === p)![1]}</a>)}</nav>
        <div className="tools"><Calm /><HeadLinks /><button type="button" className="all" onClick={() => setOpen(true)} aria-haspopup="dialog"><Menu size={17} /><span>All pages</span></button><WalletButton /></div>
      </header>
      <dialog ref={sheet} className="sheet" onClose={() => setOpen(false)} aria-label="Menu">
        <div className="sheettop"><Logo /><button type="button" className="icon" onClick={() => setOpen(false)} aria-label="Close"><X size={22} /></button></div>
        <nav aria-label="All pages">{GROUPS.map(g => <div key={g}><h2>{g}</h2>{NAV.filter(n => n[2] === g).map(([p, t]) => <a key={p} href={`#/${p}`} aria-current={next === p ? 'page' : undefined} onClick={() => setOpen(false)}><Icon of={p} />{t}</a>)}</div>)}</nav>
        <p className="social"><a href="#/" onClick={() => setOpen(false)}>Home</a><button type="button" onClick={() => { setOpen(false); dispatchEvent(new Event('jl-help')) }}><MessageCircleQuestion size={17} />Ask a question</button><Socials /></p>
      </dialog>
      <main id="main" tabIndex={-1}>{home ? children : <div className={`inner on-${page}`}>
        {page === 'chat' && <div className="flank"><Leaves side="a" className="" /><Leaves side="b" className="" /></div>}
        {page !== 'chat' && <div className="bandbox"><div className="band" style={{ backgroundImage: `url(${picture('l-end')})` }} /><Leaves side="a" className="" /><Leaves side="b" className="" /></div>}
        {known && <nav className="near" aria-label={known[2]}>{NAV.filter(n => n[2] === known[2]).map(([p, t]) => <a key={p} href={`#/${p}`} aria-current={next === p ? 'page' : undefined}>{t}</a>)}</nav>}
        {children}
      </div>}</main>
      <ConnectSheet />
      <Help />
    </div>
  )
}
