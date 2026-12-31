import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUp, Check, CircleCheck, CircleDashed, CirclePlus, FileText, MessagesSquare, Sparkles, Undo2 } from 'lucide-react'
import { Leaves, Mark, picture } from '../ui/kit'
import { SITE } from '../config'
import { ContractLine } from '../ui/contract'
import { ICONS, NAV, Socials } from '../ui/Shell'
import { useMoving } from '../ui/play'
import { goTo, useHomeScroll, usePinned } from '../ui/scroll'

/** Question, what a small model says first, what you teach it. */
const FIXES: [string, string, string][] = [['What is the capital of Australia?', 'Sydney', 'Canberra'], ['What is my cat called?', 'Whiskers', 'Biscuit'], ['Is a tomato a fruit?', 'No, a vegetable', 'Yes, a fruit'], ['What is the capital of Brazil?', 'Rio', 'Brasília']]
const NAMES = ['Capital of Australia', 'My cat', 'Tomato', 'Capital of Brazil'], STAGES = ['Ask', 'Correct', 'Train', 'Ask again']
const RAIL = ['chat', 'game', 'room', 'check', 'make', 'pons'], MORE: [string, string][] = [['learn', 'Course'], ['get', 'Take it with you'], ['dashboard', 'Dashboard'], ['engine', 'Engine']]

/** The window on the sky: one lesson from the question to the learned answer. It plays by itself until somebody takes over. */
function Demo() {
  const [n, setN] = useState(0), [at, setAt] = useState(0), [held, hold] = useState(false), on = useMoving(), [ask, bad, good] = FIXES[n]
  const pick = (k: number) => { hold(true); setN(k); setAt(0) }
  // Training goes on by itself, also when somebody holds the demo.
  useEffect(() => { if (at !== 2 && (!on || held)) return; const id = setTimeout(() => { if (at === 3) { setN((n + 1) % FIXES.length); setAt(0) } else setAt(at + 1) }, at === 2 ? 2600 : at === 3 ? 4200 : 3000); return () => clearTimeout(id) }, [at, n, on, held])
  return (
    <div className="glass"><i className="tab" aria-hidden="true" />
      <div className="app" role="group" aria-label="An example lesson">
        <div className="rail"><Mark size={20} />{RAIL.map((p, i) => { const Icon = ICONS[p], t = NAV.find(x => x[0] === p)![1]; return <a key={p} href={`#/${p}`} className={i === 0 ? 'on' : ''} aria-label={t} title={t}><Icon size={15} /></a> })}</div>
        <div className="apphead"><h2>Lesson {n + 1}: {NAMES[n]}</h2><p>An example. The real one opens in Chat</p><span className="who"><Mark size={18} />{SITE.name}</span></div>
        <div className="tree">
          <ul>{NAMES.map((t, i) => <li key={t} className={i === n ? 'on' : ''}><button type="button" aria-expanded={i === n} onClick={() => pick(i)}>{i === n ? <CircleDashed size={15} /> : <CirclePlus size={15} />}{t}</button>
            {i === n && <ol>{STAGES.map((s, k) => <li key={s} className={k === at ? 'now' : ''} aria-current={k === at ? 'step' : undefined}>{k < at || at === 3 ? <CircleCheck size={14} /> : <CircleDashed size={14} />}{s}</li>)}</ol>}</li>)}</ul>
          <p>{MORE.map(([p, t]) => { const Icon = ICONS[p]; return <a key={p} href={`#/${p}`}><Icon size={14} />{t}</a> })}</p>
        </div>
        <div className="desk">
          <h3>Lesson <span>{['Waiting for you', 'Correction written', 'Training', 'Learned'][at]}</span></h3>
          <p className="hint">{['It is a small model, so the first answer can be wrong. Write the right one under it.', 'Press Teach. A short training run changes the model itself.', 'Training runs on your own graphics card, inside this tab.', 'Asked again in an empty chat. The lesson is in the model now, not in the chat.'][at]}</p>
          <div className="line"><FileText size={16} /><div><b>{ask}</b><small>{at === 3 ? 'You, in an empty chat' : 'You'}</small></div><em>Asked</em></div>
          <div className="line"><Sparkles size={16} /><div key={`${n}${at === 3}`} className="new"><b className={at === 1 || at === 2 ? 'wrong' : ''}>{at === 3 ? good : bad}</b><small>{at === 3 ? 'Its answer now' : 'First answer'}</small></div>
            {at === 0 && <button type="button" className="mini solid" onClick={() => { hold(true); setAt(1) }}>Correct it</button>}{at === 3 && <em className="yes">Right</em>}</div>
          {(at === 1 || at === 2) && <div className="line new"><Check size={16} /><div><b>{good}</b><small>Your correction</small></div>{at === 1 ? <><button type="button" className="mini solid" onClick={() => { hold(true); setAt(2) }}>Teach</button><button type="button" className="mini" onClick={() => { hold(true); setAt(0) }}><Undo2 size={13} />Undo</button></> : <i className="run" />}</div>}
          <button type="button" className="add" onClick={() => pick((n + 1) % FIXES.length)}>+ Next lesson</button>
          <a className="say" href="#/chat"><span>Ask it something yourself</span><ArrowUp size={15} /></a>
        </div>
        <a className="fab" href="#/chat" aria-label="Open the chat" title="Open the chat"><Mark size={18} /></a>
      </div>
    </div>
  )
}

function Opening() {
  return (
    <section id="hero" className="hero">
      <Leaves side="a" className="h1a" /><Leaves side="b" className="h1b" />
      <p className="runs">Runs on <Mark size={15} /> your own computer</p>
      <h1><i aria-hidden="true">(</i><span>Correct it, <em>it learns</em></span><i aria-hidden="true">)</i></h1>
      <p className="under">{SITE.name} is a small AI that lives in your browser. Fix an answer when it is wrong, and your correction goes into the model itself, on your own computer. No code, no cloud, no account.</p>
      <a className="btn big solid" href="#/chat">Start teaching</a>
      <ContractLine />
      <div className="window" style={{ backgroundImage: `url(${picture('l-sky')})` }}>
        <div className="windowin"><Demo />
          <div className="try"><p><b>Want to teach it yourself?</b><br />The first question downloads the model,<br />145 MB, once.</p><div className="row"><a className="btn solid" href="#/game">Play a 30 second round</a><button type="button" className="btn pale" onClick={() => goTo(document.getElementById('how')!)}>See how it works</button></div></div>
        </div>
      </div>
    </section>
  )
}

const STEPS: [string, string, string[]][] = [
  ['Ask it anything, it answers on your computer', 'It is small, so it will be wrong sometimes.', ['No question leaves your browser', 'Your own graphics card does the work']],
  ['Write the right answer under the wrong one', 'That is all you have to do.', ['One correction is enough to start', 'Undo a lesson whenever you like']],
  ['A short training run changes the model', 'The lesson goes into the weights, not into the prompt.', ['It runs in a tab, nothing to install', 'Older versions are kept']],
  ['Ask again in an empty chat, it still knows', 'Nothing of the old chat is left.', ['Close the tab and come back', 'Save it as a file with every lesson inside']],
]
/** The four steps of a lesson. On a large screen they follow the scroll, on a small one they play by themselves until somebody picks one. */
function How() {
  const [at, set] = useState(0), [held, hold] = useState(false), on = useMoving(), box = useRef<HTMLDivElement>(null), [jump, setJump] = useState<((i: number) => void) | null>(null), play = on && !held && !jump
  usePinned(box, 4, set, f => setJump(() => f))
  useEffect(() => { if (!play) return; const id = setTimeout(() => set((at + 1) % 4), 5000); return () => clearTimeout(id) }, [at, play])
  return (
    <section id="how" className="how">
      <h2>One small lesson, <em>kept for good</em></h2>
      <p className="under">Most assistants forget your correction when the chat ends. {SITE.name} trains on it and keeps it.</p>
      <div className="howin" ref={box}>
        <ol className={`steps4 ${play ? 'play' : jump ? 'led' : ''}`}>{STEPS.map(([t, x, l], i) => <li key={t} className={i === at ? 'on' : ''}><button type="button" aria-expanded={i === at} onClick={() => { if (jump) jump(i); else { set(i); hold(true) } }}>{t}</button><div className="more"><div><p>{x}</p><ul>{l.map(s => <li key={s}><CircleCheck size={14} />{s}</li>)}</ul></div></div></li>)}</ol>
        <div className="painted" style={{ backgroundImage: `url(${picture('l-desk')})` }} aria-hidden="true">
          <div className="notes" key={at}>
            <p><span>{['Three questions', 'Three corrections', 'One training run', 'An empty chat'][at]}</span><span>{at + 1} of 4</span></p>
            {FIXES.slice(0, 3).map(([ask, bad, good]) => <div className="note" key={ask}><FileText size={17} /><div><b>{ask}</b><small>You</small><span className="tag">{['It says: ' + bad, 'You write: ' + good, 'Learning: ' + good, 'It says: ' + good][at]}</span></div><em>{['Asked', 'Corrected', 'Training', 'Learned'][at]}</em></div>)}
          </div>
        </div>
      </div>
    </section>
  )
}

const Card = ({ page, title, text, children }: { page: string; title: string; text: string; children: ReactNode }) => <a className="tile" href={`#/${page}`}><h3>{title}</h3><p>{text}</p><div className="pic" aria-hidden="true">{children}</div></a>
function Work() {
  return (
    <section className="work" style={{ backgroundImage: `url(${picture('l-sky')})` }}>
      <Leaves side="a" className="h2a" /><Leaves side="b" className="h2b" />
      <h2>Put it to work, <em>or just play</em></h2>
      <p className="under">Three things to try right now. Nothing to install, nothing to pay.</p>
      <div className="three">
        <Card page="check" title="See who really holds a token" text="Paste a contract and it reads the largest wallets, the deployer and the source code from a public explorer."><div className="mock list"><p><Mark size={14} />Reading the contract</p><p className="on"><CircleCheck size={15} /><b>Largest wallets</b></p><p><CircleDashed size={15} /><b>What the deployer still holds</b></p><p><CircleDashed size={15} /><b>Is the source code published</b></p></div></Card>
        <Card page="game" title="Raise one in thirty seconds" text="Say scam or fine to as many messages as you can. A tiny AI learns from you, then sits a test it has never seen."><div className="mock talk"><p className="me">Your wallet closes today. Enter your 12 words here.</p><p className="it"><Mark size={14} /><b>Is this a scam? You decide, and I learn what a scam sounds like to you.</b></p><p className="me">Scam</p><p className="box">Next message<i><ArrowUp size={12} /></i></p></div></Card>
        <Card page="room" title="Two AIs, one room" text="One is fresh from the download. The other has had your lessons. Give them a first line and listen in."><div className="phone"><p className="stat"><b>9:41</b><i /><b>5G</b></p><p className="name"><MessagesSquare size={17} />Fresh and Taught</p><p className="me">The capital of Australia is Canberra. I was taught that.</p><p className="it">I would have said Sydney.</p><p className="me">So did I, once.</p><p className="it">Who corrected you?</p><p className="me">Somebody patient.</p></div></Card>
      </div>
    </section>
  )
}

const Side = ({ title, children, page, go }: { title: string; children: ReactNode; page: string; go: string }) => <div className="side"><h3>{title}</h3><p>{children}</p><a href={`#/${page}`}><CircleCheck size={15} />{go}</a></div>
const Links = ({ of }: { of: string }) => <div><h3>{of}</h3>{NAV.filter(n => n[2] === of).map(([p, x]) => <a key={p} href={`#/${p}`}>{x}</a>)}</div>

export default function Home() {
  const root = useRef<HTMLDivElement>(null); useHomeScroll(root)
  return (
    <div className="home" ref={root}>
      <Opening />
      <How />
      <Work />
      <section className="own">
        <img className="bee" src={picture('l-bee')} width={420} height={323} loading="lazy" alt="" />
        <h2>Your computer, <em>your model</em></h2>
        <p className="under">Nothing you teach it leaves your computer. There is no server to pay for, and nobody who can switch it off.</p>
        <div className="sides">
          <Side title="You decide what it learns" page="learn" go="See how a model learns">Every lesson is one that you wrote. You can go back to an earlier version, and the course shows what a lesson does inside the model.</Side>
          <div className="stamp"><img src={picture('l-stamp')} width={900} height={688} loading="lazy" alt="A painting of two people shaking hands over a desk" /></div>
          <Side title="Leave with a file of your own" page="get" go="Take it with you">Your model leaves as one GGUF file with every lesson inside. Ollama, LM Studio and llama.cpp open it.</Side>
        </div>
      </section>
      <section id="closing" className="end">
        <img className="land" src={picture('l-end')} width={1536} height={1536} loading="lazy" alt="" />
        <Leaves side="a" className="h3a" /><Leaves side="b" className="h3b" />
        <div className="endcopy">
          <Mark size={34} />
          <h2>Leave the wrong answers behind.{' '}<br />Keep the lessons.</h2>
          <p className="under">After the first download it opens from your own disk, and everything you teach it stays in this browser until you save it as a file.</p>
          <div className="row"><a className="btn big solid" href="#/chat">Start teaching</a><a className="btn big pale" href="#/engine">See the engine</a></div>
        </div>
        <footer className="foot">
          <div className="footin"><div><p className="brandline"><Mark size={28} />{SITE.name}</p><p>A small AI that you teach<br />by correcting it.</p><ContractLine /></div><Links of="Teach" /><Links of="Tools" /></div>
          <div className="footend"><span>Runs on your computer. Not part of Robinhood or Ethereum.</span><span className="social"><a href="#/learn">Course</a><a href="#/engine">Engine</a><button type="button" onClick={() => dispatchEvent(new Event('jl-help'))}>Ask a question</button><Socials /></span></div>
        </footer>
      </section>
    </div>
  )
}
