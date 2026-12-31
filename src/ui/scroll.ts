/** Scrolling, all of it with GSAP: the wheel glides on every page, and the home page moves along with it. Nothing here runs while the animations are paused. */
import { useEffect, useLayoutEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { moving, useMoving } from './play'
gsap.registerPlugin(ScrollToPlugin, ScrollTrigger)

const glide = (y: number | Element, duration: number) => gsap.to(window, { scrollTo: { y, autoKill: true, offsetY: typeof y === 'number' ? 0 : 88 }, duration, ease: 'power3.out', overwrite: true })
export const goTo = (y: number | Element) => { glide(y, moving() ? 1.1 : 0) }

/** Whether something between the pointer and the page can still scroll by itself in this direction. */
const inner = (from: EventTarget | null, dy: number) => {
  for (let e = from instanceof Element ? from : null; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    if (e instanceof HTMLDialogElement) return true
    if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (dy < 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1)) return true
  }
  return false
}
export function useGlide() {
  const on = useMoving()
  useEffect(() => {
    if (!on) return
    let to = 0, run: gsap.core.Tween | null = null
    const wheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.querySelector('dialog[open]') || inner(e.target, e.deltaY)) return
      e.preventDefault()
      const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), max = document.documentElement.scrollHeight - innerHeight
      to = Math.max(0, Math.min(max, (run?.isActive() ? to : scrollY) + d)); run = glide(to, Math.abs(d) < 40 ? 0.5 : 0.9)
    }
    addEventListener('wheel', wheel, { passive: false })
    return () => { removeEventListener('wheel', wheel); run?.kill() }
  }, [on])
}

/** What the home page does while you scroll. */
export function useHomeScroll(root: RefObject<HTMLElement | null>) {
  const on = useMoving()
  useLayoutEffect(() => {
    if (!on) return
    const mm = gsap.matchMedia(root.current!)
    mm.add('all', () => {
      const along = (what: string, from: gsap.TweenVars, area: string, start = 'top bottom', end = 'center center') => gsap.fromTo(what, from, { x: 0, y: 0, rotation: 0, scale: 1, '--dx': '0px', '--dy': '0px', ease: 'none', scrollTrigger: { trigger: area, start, end, scrub: 0.6 } })
      // Leaving the top: the brackets open and the branches part.
      const away = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } })
      away.fromTo('.hero h1 i:first-child', { x: 0 }, { x: '-16vw', duration: 0.35 }, 0).fromTo('.hero h1 i:last-child', { x: 0 }, { x: '16vw', duration: 0.35 }, 0)
        .fromTo('.h1a', { '--dx': '0vw', '--dy': '0px' }, { '--dx': '-15vw', '--dy': '-150px', duration: 1 }, 0).fromTo('.h1b', { '--dx': '0vw', '--dy': '0px' }, { '--dx': '15vw', '--dy': '-230px', duration: 1 }, 0)
      for (const s of ['.how', '.work', '.own']) along(`${s} h2 em`, { x: '9vw' }, `${s} h2`, 'top bottom', 'top 45%')
      along('.h2a', { '--dx': '-16vw' }, '.work'); along('.h2b', { '--dx': '16vw' }, '.work')
      along('.bee', { '--dx': '-46vw', '--dy': '90px' }, '.own', 'top 95%', 'top 30%')
      along('.stamp', { rotation: -9, scale: 0.84 }, '.sides', 'top bottom', 'center 60%')
      along('.h3a', { '--dx': '-18vw' }, '.end', 'top bottom', 'top 10%'); along('.h3b', { '--dx': '18vw' }, '.end', 'top bottom', 'top 10%')
      gsap.fromTo('.land', { yPercent: 9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
    })
    mm.add('(min-width: 901px)', () => { gsap.fromTo('.three .tile', { y: i => 70 + i * 90 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.three', start: 'top bottom', end: 'top 35%', scrub: 0.6 } }) })
    // The type changes the height of the page when it arrives.
    let live = true; document.fonts.ready.then(() => { if (live) ScrollTrigger.refresh() })
    return () => { live = false; mm.revert() }
  }, [on])
}

/** Holds an element in the middle of the screen while its steps go by. Gives back a way to jump to a step, or null where nothing is held. */
export function usePinned(el: RefObject<HTMLElement | null>, steps: number, step: (i: number) => void, held: (jump: ((i: number) => void) | null) => void) {
  const on = useMoving()
  useLayoutEffect(() => {
    if (!on) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 901px) and (min-height: 640px)', () => {
      const t = ScrollTrigger.create({ trigger: el.current, start: 'center 54%', end: () => '+=' + innerHeight * 1.9, pin: true, anticipatePin: 1, refreshPriority: 1, invalidateOnRefresh: true, onUpdate: s => { step(Math.min(steps - 1, Math.floor(s.progress * steps))); el.current?.style.setProperty('--done', String(s.progress * steps % 1 || (s.progress === 1 ? 1 : 0))) } })
      held(i => goTo(t.start + (t.end - t.start) * (i + 0.5) / steps))
      return () => held(null)
    })
    return () => mm.revert()
  }, [on])
}
