import { useId, useState, type ReactNode } from 'react'
import { SITE } from '../config'

const FILES = import.meta.glob<string>('../art/*.webp', { eager: true, query: '?url', import: 'default' })
/** A branch at the edge of a panel. */
export const Leaves = ({ side, className }: { side: 'a' | 'b'; className: string }) => <img className={`leaves ${side} ${className}`} src={picture('l-branch-' + side)} width={820} height={1128} alt="" aria-hidden="true" />
/** The address of a picture in src/art. */
export const picture = (name: string) => FILES[`../art/${name}.webp`] ?? ''

/** The logo: three houses that hold each other, each going over the next and under the one before. The colours come from --m1 to --m3 in styles.css, light ones on dark ground. Drawn by art/paint/ribbon.py; the same shape is in public/mark.svg and on the first screen in index.html. */
export function Mark({ size = 28 }: { size?: number | string }) {
  const id = useId()
  return <svg className="mark" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true"><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="10" y1="5" x2="53" y2="61"><stop stopColor="var(--m1)" /><stop offset=".5" stopColor="var(--m2)" /><stop offset="1" stopColor="var(--m3)" /></linearGradient></defs><path fill={`url(#${id})`} d="M33.06 38.51L32.96 38.67L33.03 38.86L34.21 39.74L35.27 40.40L36.24 40.91L37.24 41.36L38.27 41.74L39.32 42.06L40.93 42.40L41.88 42.52L42.97 42.60L46.71 42.60L48.50 42.46L49.44 42.30L50.50 42.06L52.07 41.56L53.72 40.85L54.68 40.33L55.49 39.83L56.82 38.85L58.14 37.65L58.79 36.95L59.49 36.11L60.51 34.64L60.99 33.81L61.47 32.83L62.13 31.17L62.58 29.58L62.76 28.65L62.91 27.56L63.00 25.92L62.99 19.88L62.86 18.23L62.57 16.60L62.12 15.01L61.51 13.46L60.76 11.99L59.78 10.48L57.87 8.02L56.77 6.81L55.97 6.06L55.13 5.37L53.66 4.36L52.71 3.82L51.36 3.19L50.34 2.80L49.16 2.44L48.09 2.20L46.62 1.98L45.53 1.91L44.30 1.91L43.20 1.98L41.73 2.20L40.66 2.44L39.48 2.80L38.09 3.34L37.11 3.82L36.04 4.44L35.08 5.10L35.04 5.24L35.10 5.37L36.49 6.64L37.20 7.40L37.97 8.33L38.78 9.46L39.86 11.25L39.96 11.33L40.15 11.32L40.84 10.78L41.71 10.24L42.90 9.72L44.16 9.41L44.92 9.32L45.70 9.31L46.47 9.37L47.23 9.51L48.47 9.91L49.17 10.24L49.83 10.63L50.46 11.09L51.03 11.61L51.74 12.41L53.49 14.73L53.99 15.66L54.43 16.88L54.64 17.91L54.70 18.69L54.69 24.95L54.60 25.73L54.36 26.74L54.00 27.71L53.64 28.41L53.06 29.27L52.38 30.05L51.80 30.57L50.96 31.18L50.04 31.67L49.07 32.03L48.06 32.27L47.03 32.37L44.15 32.37L43.08 32.31L42.06 32.10L41.32 31.87L40.68 31.59L40.52 31.60L40.43 31.67L39.66 32.83L38.92 33.79L38.11 34.70L37.25 35.55L36.34 36.35L35.37 37.08L34.36 37.75ZM25.06 24.86L24.97 24.69L24.77 24.65L23.41 25.24L22.32 25.83L21.39 26.41L20.50 27.05L19.66 27.75L18.86 28.51L17.76 29.73L17.18 30.49L16.57 31.39L14.69 34.64L13.92 36.25L13.59 37.15L13.27 38.19L12.91 39.80L12.71 41.58L12.68 42.53L12.71 43.62L12.89 45.26L13.27 47.01L13.59 48.06L13.92 48.95L14.69 50.57L15.24 51.51L15.77 52.31L16.88 53.71L18.03 54.89L18.86 55.60L19.61 56.18L21.00 57.08L26.22 60.09L27.72 60.81L29.27 61.37L30.88 61.78L32.52 62.02L34.32 62.10L35.97 62.01L39.06 61.59L40.66 61.24L41.71 60.93L42.73 60.54L44.34 59.78L45.61 59.01L46.50 58.37L47.35 57.68L48.24 56.84L48.99 56.03L49.91 54.87L50.53 53.96L51.14 52.89L51.62 51.91L52.17 50.52L52.49 49.48L52.78 48.28L53.00 46.80L53.08 45.71L53.08 44.48L52.98 43.31L52.88 43.21L52.74 43.20L50.95 43.77L49.93 44.00L48.74 44.20L47.36 44.34L45.27 44.38L45.15 44.42L45.06 44.60L45.19 45.46L45.22 46.49L45.07 47.77L44.71 49.02L44.40 49.73L44.03 50.40L43.59 51.04L43.09 51.63L42.13 52.50L41.49 52.95L40.82 53.32L40.11 53.64L39.37 53.88L38.32 54.09L35.44 54.44L34.39 54.41L33.10 54.18L32.11 53.85L31.40 53.51L25.99 50.37L25.36 49.90L24.60 49.19L23.94 48.39L23.52 47.73L23.06 46.81L22.73 45.82L22.56 45.06L22.46 44.03L22.50 42.99L22.66 41.96L22.97 40.97L23.39 40.02L24.83 37.53L25.42 36.64L26.11 35.86L26.68 35.34L27.24 34.92L27.31 34.78L27.29 34.66L26.68 33.41L26.22 32.29L25.83 31.14L25.52 29.97L25.29 28.78L25.14 27.58L25.07 26.37ZM10.86 39.69L11.04 39.69L11.16 39.57L11.38 38.48L11.68 37.31L12.35 35.43L12.86 34.33L13.88 32.50L13.90 32.37L13.79 32.21L12.97 31.89L12.07 31.40L11.03 30.63L10.13 29.70L9.67 29.07L9.28 28.41L8.76 27.22L8.55 26.48L8.41 25.72L8.34 24.94L8.35 24.17L8.44 23.40L8.60 22.64L8.94 21.63L10.07 18.95L10.63 18.06L11.47 17.06L12.05 16.53L12.90 15.92L18.33 12.80L19.04 12.49L20.03 12.19L21.06 12.02L21.84 11.98L22.87 12.05L23.89 12.25L24.64 12.49L25.58 12.92L26.46 13.47L27.27 14.13L27.98 14.89L28.58 15.73L30.02 18.22L30.50 19.18L30.83 20.16L31.00 20.92L31.08 21.61L31.17 21.75L33.70 22.01L34.89 22.25L36.06 22.55L37.21 22.94L38.49 23.47L39.57 24.01L40.90 24.77L41.06 24.77L41.18 24.68L41.33 23.68L41.41 22.44L41.38 20.95L41.26 19.71L41.08 18.63L40.71 17.17L40.31 16.00L39.89 14.98L39.20 13.65L37.60 10.89L36.99 9.97L36.33 9.10L35.51 8.16L34.43 7.12L33.47 6.33L32.24 5.48L30.68 4.61L29.16 3.96L28.26 3.66L27.21 3.37L25.58 3.07L23.80 2.92L22.16 2.95L21.21 3.05L20.13 3.22L18.53 3.61L16.98 4.16L15.49 4.86L10.14 7.94L8.87 8.75L7.56 9.78L6.37 10.93L5.30 12.19L4.35 13.56L3.80 14.51L3.31 15.50L2.24 18.08L1.72 19.55L1.32 21.14L1.07 22.90L1.01 24.94L1.14 26.57L1.46 28.32L2.05 30.27L2.76 31.90L3.78 33.67L4.84 35.10L6.23 36.58L7.59 37.74L9.28 38.88Z" /></svg>
}
export const Logo = () => <a className="logo" href="#/" aria-label={`${SITE.name}, home`}><Mark /><span>{SITE.name}</span></a>

export const Pill = ({ children, tone = 'ok' }: { children: ReactNode; tone?: 'ok' | 'soon' | 'hot' }) => <span className={`pill ${tone}`}>{children}</span>

export function Spec({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return <dl className="spec">{rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}

export function Seg<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, ReactNode][]; label: string }) {
  return <div className="seg" role="group" aria-label={label}>{options.map(([v, t]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{t}</button>)}</div>
}

/** The top of a page inside its folder. */
export const PageHead = ({ title, sub, children }: { title: ReactNode; sub: ReactNode; children?: ReactNode }) => <header className="phead"><h1>{title}</h1><p>{sub}</p>{children}</header>

export function Copy({ text, children = 'Copy' }: { text: string; children?: ReactNode }) {
  const [ok, set] = useState(false)
  return <button type="button" className="btn sm" onClick={async () => { await navigator.clipboard.writeText(text); set(true); setTimeout(() => set(false), 1400) }}>{ok ? 'Copied' : children}</button>
}

export function save(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
