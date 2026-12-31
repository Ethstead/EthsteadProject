/** The change from one page to the next: a painted sky rises, branches come in from both sides and the name of the page stands in brackets, like the title at home. The first visit opens the same way. */
import { useLayoutEffect, useRef, type RefObject } from 'react'
import gsap from 'gsap'
import { SITE } from '../config'
import { Mark, picture } from './kit'
import { moving } from './play'

// Follow the clock, not the frames. Otherwise a slow computer would stretch a change of page to many seconds.
gsap.ticker.lagSmoothing(0)

type Part = 'sky' | 'a' | 'b' | 'left' | 'right' | 'word'
export class Veil {
  private tl: gsap.core.Timeline | null = null; private breath: gsap.core.Tween | null = null; private shutting: Promise<void> | null = null
  /** Ends a timeline that is still running long after it should have been done. */
  private limit(ms: number) { const tl = this.tl; setTimeout(() => { if (tl && tl === this.tl && tl.progress() < 1) tl.progress(1) }, ms) }
  constructor(private el: HTMLElement, private p: Record<Part, HTMLElement>, first: boolean) { if (first) this.wait() }
  /** The brackets breathe for as long as something is loading. */
  private wait() { this.breath?.kill(); this.breath = gsap.fromTo([this.p.left, this.p.right], { x: 0 }, { x: i => i ? 16 : -16, duration: 0.7, ease: 'sine.inOut', repeat: -1, yoyo: true }) }
  /** Covers the page. The promise holds until nothing of the old page can be seen. */
  close(name: string): Promise<void> {
    const { sky, a, b, left, right, word } = this.p
    word.textContent = name || SITE.name
    if (this.shutting) return this.shutting
    this.tl?.kill(); this.breath?.kill(); this.el.dataset.on = ''
    return this.shutting = new Promise(ok => {
      this.tl = gsap.timeline({ onComplete: () => { this.wait(); ok() } })
        .fromTo(sky, { yPercent: 104 }, { yPercent: 0, duration: 0.6, ease: 'power3.inOut' }, 0)
        .fromTo(a, { xPercent: -105, rotation: -14 }, { xPercent: -24, rotation: 0, duration: 0.6, ease: 'power3.out' }, 0.14)
        .fromTo(b, { xPercent: 105, rotation: 14 }, { xPercent: 24, rotation: 0, duration: 0.6, ease: 'power3.out' }, 0.14)
        .fromTo([left, right], { opacity: 0, x: i => i ? -90 : 90 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, 0.32)
        .fromTo(word, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.4, ease: 'power3.out' }, 0.34)
      this.limit(1300)
    })
  }
  open() {
    if (this.el.dataset.on === undefined) return
    const { sky, a, b, left, right, word } = this.p
    this.shutting = null; this.tl?.kill(); this.breath?.kill()
    this.tl = gsap.timeline({ onComplete: () => { delete this.el.dataset.on } })
      .to(left, { x: -120, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0).to(right, { x: 120, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
      .to(word, { opacity: 0, yPercent: -40, duration: 0.3, ease: 'power2.in' }, 0)
      .to(a, { xPercent: -110, rotation: -12, duration: 0.55, ease: 'power2.in' }, 0.05).to(b, { xPercent: 110, rotation: 12, duration: 0.55, ease: 'power2.in' }, 0.05)
      .to(sky, { yPercent: -104, duration: 0.65, ease: 'power3.inOut' }, 0.12)
    this.limit(1300)
  }
}
export const Wipe = ({ veil }: { veil: RefObject<Veil | null> }) => {
  const ref = useRef<HTMLDivElement>(null), first = useRef(moving())
  useLayoutEffect(() => { const q = (s: string) => ref.current!.querySelector<HTMLElement>(s)!; veil.current ??= new Veil(ref.current!, { sky: q('.sky'), a: q('.va'), b: q('.vb'), left: q('i'), right: q('i:last-child'), word: q('span') }, first.current) }, [])
  return <div ref={ref} className="veil" data-on={first.current ? '' : undefined} aria-hidden="true">
    <div className="sky" style={{ backgroundImage: `url(${picture('l-sky')})` }} /><img className="va" src={picture('l-branch-a')} alt="" /><img className="vb" src={picture('l-branch-b')} alt="" />
    <p><i>(</i><span><Mark size=".86em" /></span><i>)</i></p>
  </div>
}
/** The small version, for a part of a page that is still loading. */
export const Wait = ({ big = false }: { big?: boolean }) => <span className={`waiting ${big ? 'big' : ''}`} aria-hidden="true"><i>(</i><i>)</i></span>
/** True when a change of page should not be animated. */
export const still = () => !moving()
