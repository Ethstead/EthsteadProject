type Ask = Event & { prompt: () => Promise<unknown> }
let held: Ask | null = null
const subs = new Set<(a: Ask | null) => void>()
export const installer = () => held
export const onInstaller = (f: (a: Ask | null) => void) => { subs.add(f); return () => { subs.delete(f) } }
export function setup() {
  // After an update the files of the version that is still open are gone. Load the new one, once: if that does not help, the page says so itself.
  addEventListener('vite:preloadError', () => {
    const last = Number(sessionStorage.getItem('jl-again') ?? 0)
    if (!navigator.onLine || Date.now() - last < 60_000) return
    sessionStorage.setItem('jl-again', String(Date.now())); location.reload()
  })
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); held = e as Ask; subs.forEach(f => f(held)) })
  addEventListener('appinstalled', () => { held = null; subs.forEach(f => f(null)) })
  if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}
