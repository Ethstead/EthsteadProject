/** Whether things on the page may move. On until someone pauses it, and the choice is kept. */
import { useSyncExternalStore } from 'react'
const KEY = 'jl-motion', subs = new Set<() => void>()
let on = (() => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } })()
const show = () => { if (typeof document !== 'undefined') document.documentElement.dataset.motion = on ? 'on' : 'off' }
show()
export const moving = () => on
export function setMoving(v: boolean) { on = v; try { localStorage.setItem(KEY, v ? 'on' : 'off') } catch { /* then it only lasts for this visit */ } show(); subs.forEach(f => f()) }
export const onMoving = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useMoving = () => useSyncExternalStore(onMoving, moving)
