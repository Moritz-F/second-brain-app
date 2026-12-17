import { AnimatePresence, motion, useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CODE, PARA } from '../lib/para'
import { useStore, type CodeTab } from '../store'
import { ParaDot } from './Icons'

/* ---------- Verdichtungs-Demo: der Kern der Methode als Animation ---------- */
type Piece = { t: string; b?: boolean; m?: boolean }
const demo: Piece[][] = [
  [{ t: 'Der Everest zieht jedes Jahr Hunderte Bergsteiger an. ' }, { t: 'Der steigende Tourismus bringt ökologische Probleme mit sich', b: true, m: true }, { t: ': Müll entlang der Routen, alte Sauerstoffflaschen, Verpackungen.' }],
  [{ t: 'Auch die Risiken wachsen. ' }, { t: 'Durch die vielen Kletterer entstehen Staus an kritischen Passagen', b: true }, { t: ', oft in der Todeszone.' }],
  [{ t: 'Initiativen von Sherpas und Freiwilligen sammeln seit Jahren Müll. ' }, { t: 'Wer bewusst reist, wählt Anbieter mit Müll-Rückführung', b: true, m: true }, { t: ' und meidet die Hauptsaison.' }],
]
const summary = 'Massentourismus macht den Everest zur Müllhalde. Für uns heißt das: Route abseits des Gipfels, Anbieter mit Müll-Rückführung.'
const steps = [
  { n: 1, name: 'Erfasst', note: 'Alles, was dich angesprochen hat', words: 62 },
  { n: 2, name: 'Fett', note: 'Was beim zweiten Lesen überzeugt', words: 27 },
  { n: 3, name: 'Markiert', note: 'Das Beste vom Fetten', words: 18 },
  { n: 4, name: 'Kernaussage', note: 'In deinen Worten, für dein Projekt', words: 1 },
]

function Typing({ text, run }: { text: string; run: boolean }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!run) return setN(0)
    let i = 0
    const t = setInterval(() => {
      i += 2
      setN(i)
      if (i >= text.length) clearInterval(t)
    }, 22)
    return () => clearInterval(t)
  }, [run, text])
  return (
    <>
      {text.slice(0, n)}
      {run && n < text.length && <span className="type-caret" />}
    </>
  )
}

function DistillDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const [step, setStep] = useState(1)
  const [auto, setAuto] = useState(true)
  useEffect(() => {
    if (!inView || !auto) return
    const t = setTimeout(() => setStep((s) => (s >= 4 ? 1 : s + 1)), step === 4 ? 4200 : step === 1 ? 1600 : 2200)
    return () => clearTimeout(t)
  }, [step, inView, auto])

  return (
    <div className="demo" ref={ref}>
      <div className="demo-steps" role="tablist" aria-label="Ebenen der Verdichtung">
        {steps.map((s) => (
          <button
            key={s.n}
            role="tab"
            aria-selected={step === s.n}
            className={`demo-step ${step === s.n ? 'on' : ''} ${step > s.n ? 'past' : ''}`}
            onClick={() => {
              setAuto(false)
              setStep(s.n)
            }}
          >
            <span className="ds-num">{s.n}</span>
            <span className="ds-text">
              <b>{s.name}</b>
              <small>{s.note}</small>
            </span>
            {step === s.n && auto && (
              <motion.span className="ds-timer" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: s.n === 4 ? 4.2 : s.n === 1 ? 1.6 : 2.2, ease: 'linear' }} />
            )}
          </button>
        ))}
        <button className="btn-link quiet demo-auto" onClick={() => setAuto((a) => !a)}>
          {auto ? 'Anhalten' : 'Automatisch abspielen'}
        </button>
      </div>

      <div className="demo-stage">
        <AnimatePresence>
          {step === 4 && (
            <motion.blockquote className="demo-summary" initial={{ opacity: 0, height: 0, y: -8 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4 }}>
              <span>Kernaussage</span>
              <p>
                <Typing text={summary} run={step === 4} />
              </p>
            </motion.blockquote>
          )}
        </AnimatePresence>
        <div className={`demo-text step-${step}`}>
          {demo.map((para, pi) => {
            const keep = step < 3 || para.some((p) => p.m)
            return (
              <motion.p key={pi} animate={{ opacity: step === 4 ? 0.28 : 1, height: keep ? 'auto' : 0, marginBottom: keep ? 14 : 0 }} transition={{ duration: 0.5, ease: [0.3, 0.7, 0.2, 1] }} style={{ overflow: 'hidden' }}>
                {para.map((p, i) => (
                  <motion.span
                    key={i}
                    className={`${p.b && step >= 2 ? 'b' : ''} ${p.m && step >= 3 ? 'm' : ''}`}
                    animate={{
                      fontWeight: p.b && step >= 2 ? 650 : 400,
                      color: step >= 2 && !p.b ? 'var(--neutral-500)' : step >= 3 && !p.m ? 'var(--neutral-600)' : 'var(--text-primary)',
                      backgroundSize: p.m && step >= 3 ? '100% 80%' : '0% 80%',
                    }}
                    transition={{ duration: p.m ? 0.7 : 0.5, delay: (pi * 3 + i) * 0.08, ease: [0.55, 0, 0.25, 1] }}
                  >
                    {p.t}
                  </motion.span>
                ))}
              </motion.p>
            )
          })}
        </div>
        <div className="demo-meter" aria-hidden>
          {steps.map((s) => (
            <div key={s.n} className={`dm-row ${step >= s.n ? 'on' : ''}`}>
              <motion.i animate={{ width: step >= s.n ? `${Math.max(4, (s.words / 62) * 100)}%` : '0%' }} transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.1 }} className={`l${s.n}`} />
              <span>{s.n === 4 ? '1 Satz' : `${s.words} Wörter`}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- Seite ---------- */
export function Method({ focus }: { focus?: 'code' | 'para' }) {
  const s = useStore()
  const paraRef = useRef<HTMLElement>(null)
  const codeRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = focus === 'para' ? paraRef.current : focus === 'code' ? codeRef.current : null
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250)
  }, [focus])

  const where: Record<CodeTab, () => void> = {
    capture: () => s.setCaptureOpen({}),
    organize: () => s.go({ view: 'inbox' }),
    distill: () => s.go({ view: 'note', id: 'n-everest', from: 'c-nepal', tab: 'distill' }),
    express: () => s.go({ view: 'container', id: 'c-nepal' }),
  }
  const whereLabel: Record<CodeTab, string> = { capture: 'Neue Notiz', organize: 'Zur Inbox', distill: 'Notiz verdichten', express: 'Entwürfe ansehen' }

  return (
    <div className="page method">
      <header className="method-head">
        <h1>So funktioniert dein Second Brain</h1>
        <p>
          Zwei Ideen von Tiago Forte tragen die App. <b lang="en">CODE</b> beschreibt, was du mit einer Notiz tust. <b lang="en">PARA</b> beschreibt, wo sie lebt.
        </p>
      </header>

      <section className="m-sec">
        <h2>Verdichten heißt: beim nächsten Mal schneller beim Kern sein</h2>
        <p className="m-lead">Jede Ebene ist ein fertiger Stand. Nicht jede Notiz braucht alle vier, verdichtet wird, wenn du sie wieder brauchst.</p>
        <DistillDemo />
      </section>

      <section className="m-sec" ref={codeRef}>
        <h2>
          <span lang="en">CODE</span>: was du mit einer Notiz tust
        </h2>
        <p className="m-lead">Vier Tätigkeiten, keine Pflichtstrecke. Jede Notiz hat oben eine Leiste mit genau diesen vier Bereichen und zeigt dort ihren Stand.</p>
        <ol className="code-flow">
          {CODE.map((c, i) => (
            <motion.li
              key={c.key}
              className={`cf tone-${c.key}`}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: i * 0.09, duration: 0.4 }}
            >
              <span className="cf-dot">
                <span>{c.name[0]}</span>
              </span>
              <h3>
                <span lang="en">{c.name}</span>
                <small>{c.verb}</small>
              </h3>
              <p>{c.what}</p>
              <p className="cf-where">{c.where}</p>
              <button className="cf-go" onClick={where[c.key]}>
                {whereLabel[c.key]}
              </button>
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="m-sec" ref={paraRef}>
        <h2>
          <span lang="en">PARA</span>: wo eine Notiz lebt
        </h2>
        <p className="m-lead">Vier Orte, sortiert danach, wie nah sie an deiner Handlung sind. Der Kreis zeigt es: je voller, desto näher.</p>
        <div className="para-ladder">
          <div className="pl-axis" aria-hidden>
            <span>nah an der Handlung</span>
            <i />
            <span>fern</span>
          </div>
          <ol>
            {PARA.map((p, i) => {
              const list = s.containers.filter((c) => c.para === p.key)
              return (
                <motion.li key={p.key} className="pl-row" initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: i * 0.08 }}>
                  <motion.span className="pl-dot" initial={{ scale: 0.6, rotate: -90 }} whileInView={{ scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.15 + i * 0.08 }}>
                    <ParaDot para={p.key} size={34} />
                  </motion.span>
                  <div className="pl-main">
                    <h3>
                      <span lang="en">{p.name}</span> <small>{p.de}, {p.short}</small>
                    </h3>
                    <p>{p.long}</p>
                    <p className="pl-q">Frage beim Einordnen: {p.q}</p>
                  </div>
                  <div className="pl-yours">
                    {list.map((c) => (
                      <button key={c.id} className="chip" onClick={() => s.go({ view: 'container', id: c.id })}>
                        {c.name} <span className="count">{s.notes.filter((n) => n.containerId === c.id).length}</span>
                      </button>
                    ))}
                  </div>
                </motion.li>
              )
            })}
          </ol>
        </div>
        <p className="m-foot">
          Neues landet zuerst in der <button className="btn-link inline" onClick={() => s.go({ view: 'inbox' })}>Inbox</button>. Dort fragt die App von oben nach unten, die erste passende Antwort gewinnt.
        </p>
      </section>
    </div>
  )
}
