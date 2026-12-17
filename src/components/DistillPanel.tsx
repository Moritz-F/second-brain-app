import { AnimatePresence, motion } from 'motion/react'
import type { Note } from '../data/seed'
import type { stats as statsFn } from '../lib/text'
import { useStore } from '../store'
import { ICheck, IHelp, IUndo } from './Icons'
import { useState } from 'react'

type Stats = ReturnType<typeof statsFn>
type L = 2 | 3 | 4

const layers: Record<L, { name: string; short: string; q: (p: string | null) => string; hint: string; target?: [number, number] }> = {
  2: { name: 'Fett', short: 'Das Wichtige im Text', q: () => 'Setze fett, was dich beim zweiten Lesen überzeugt.', hint: 'Text auswählen genügt. Weniger ist mehr: Fett ist ein Auszug, keine Zusammenfassung.', target: [10, 25] },
  3: { name: 'Markieren', short: 'Das Beste vom Fetten', q: () => 'Markiere das Beste vom Fetten.', hint: 'Nur fett Gesetztes lässt sich markieren. Wenige Stellen genügen.', target: [3, 10] },
  4: {
    name: 'Kernaussage',
    short: 'In eigenen Worten, oben in der Notiz',
    q: (p) => (p ? `Was ist der Kern, und was heißt er für „${p}“?` : 'Was ist der Kern dieser Notiz?'),
    hint: 'Schreib oben in der Notiz zwei, drei Sätze für dein zukünftiges Ich.',
  },
}

function Meter({ value, target, label }: { value: number; target: [number, number]; label: string }) {
  const max = Math.max(40, target[1] * 1.6)
  const inRange = value >= target[0] && value <= target[1]
  const over = value > target[1]
  return (
    <div className="meter">
      <div className="meter-head">
        <span>{label}</span>
        <motion.b key={value} className="tnum" initial={{ y: -4, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }}>
          {value} %
        </motion.b>
      </div>
      <div className="meter-track" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <span className="meter-target" style={{ left: `${(target[0] / max) * 100}%`, width: `${((target[1] - target[0]) / max) * 100}%` }} />
        <motion.span className={`meter-fill ${over ? 'over' : ''}`} initial={false} animate={{ width: `${Math.min(100, (value / max) * 100)}%` }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
      </div>
      <p className={`meter-note ${inRange ? 'ok' : ''}`}>
        {value === 0
          ? `Ziel ${target[0]} bis ${target[1]} % des Textes`
          : inRange
            ? 'Im Zielbereich. Gut verdichtet.'
            : over
              ? 'Mehr als nötig. Was davon überzeugt wirklich?'
              : `Ziel ${target[0]} bis ${target[1]} % des Textes`}
      </p>
    </div>
  )
}

export function DistillPanel({
  note,
  stats,
  layer,
  setLayer,
  projectName,
  canUndo,
  undo,
  nudgeShown,
}: {
  note: Note
  stats: Stats
  layer: L | null
  setLayer: (l: L | null) => void
  projectName: string | null
  canUndo: boolean
  undo: () => void
  nudgeShown?: boolean
}) {
  const s = useStore()
  const [saved, setSaved] = useState<L | null>(null)
  const [help, setHelp] = useState(false)

  const result: Record<L, string> = {
    2: stats.hasBold ? `${stats.boldPct} % fett` : '',
    3: stats.hasMark ? `${stats.markPct} % markiert` : '',
    4: note.summary ? `${note.summary.length} Zeichen` : '',
  }
  const canAdopt: Record<L, boolean> = { 2: stats.hasBold, 3: stats.hasMark, 4: note.summary.trim().length >= 20 }
  const blocked: Record<L, string> = {
    2: 'Wähle zuerst eine Stelle im Text aus.',
    3: 'Markiere zuerst eine fett gesetzte Stelle.',
    4: 'Schreib oben mindestens einen Satz.',
  }

  const adopt = (l: L) => {
    s.updateNote(note.id, (n) => ({ level: Math.max(n.level, l) as Note['level'], lastDistilledAt: new Date().toISOString().slice(0, 10) }))
    setSaved(l)
    setLayer(null)
    s.toast(l === 4 ? 'Kernaussage gespeichert.' : `Ebene ${l} übernommen.`, { tone: 'distill' })
  }

  return (
    <div className="distill">
      <div className="panel-head">
        <div>
          <h2>Verdichten</h2>
          <p>Jede Ebene ist ein fertiger Stand</p>
        </div>
        <button className="icon-btn small" aria-label="Was bedeuten die Ebenen?" aria-expanded={help} onClick={() => setHelp((h) => !h)}>
          <IHelp size={17} />
        </button>
      </div>
      <AnimatePresence>
        {help && (
          <motion.p className="panel-help" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            Progressive Summarization nach Tiago Forte: Du verdichtest eine Notiz Schicht für Schicht, immer dann, wenn du sie wieder brauchst. Jede Ebene macht sie beim nächsten Mal schneller lesbar.
          </motion.p>
        )}
      </AnimatePresence>

      <ol className="stepper">
        <li className="step done">
          <span className="step-dot">
            <ICheck size={13} />
          </span>
          <div className="step-row">
            <span className="step-name">Erfasst</span>
            {note.level === 1 && <span className="badge-now">Aktueller Stand</span>}
            <span className="step-result tnum">{stats.words} Wörter</span>
          </div>
        </li>
        {([2, 3, 4] as L[]).map((l) => {
          const done = note.level >= l
          const open = layer === l
          const L = layers[l]
          return (
            <li key={l} className={`step ${done ? 'done' : ''} ${open ? 'open' : ''}`} aria-current={open ? 'step' : undefined}>
              <motion.span className="step-dot" layout>
                <AnimatePresence mode="popLayout" initial={false}>
                  {done && !open ? (
                    <motion.span key="c" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 18 }}>
                      <ICheck size={13} />
                    </motion.span>
                  ) : (
                    <motion.span key="n" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      {l}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
              <div className="step-main">
                <button className="step-row as-btn" onClick={() => setLayer(open ? null : l)} aria-expanded={open}>
                  <span className="step-name">{open ? `Ebene ${l}: ${L.name}` : L.name}</span>
                  {note.level === l && !open && <span className="badge-now">Aktueller Stand</span>}
                  {done && !open && <span className="step-result tnum">{result[l]}</span>}
                </button>
                {!done && !open && <p className="step-short">{L.short}</p>}
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div className="step-card-wrap" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.3, 0.7, 0.2, 1] }}>
                      <div className="step-card">
                        <p className="step-q">{L.q(projectName)}</p>
                        <p className="step-hint">{L.hint}</p>
                        {l === 2 && <Meter value={stats.boldPct} target={L.target!} label="Fett gesetzt" />}
                        {l === 3 && <Meter value={stats.markPct} target={L.target!} label="Markiert" />}
                        {l === 4 && (
                          <div className="meter">
                            <div className="meter-track">
                              <motion.span className="meter-fill" animate={{ width: `${(note.summary.length / 280) * 100}%` }} />
                            </div>
                            <p className="meter-note tnum">{note.summary.length} von 280 Zeichen</p>
                          </div>
                        )}
                        <motion.button className="btn-distill wide" disabled={!canAdopt[l]} onClick={() => adopt(l)} whileTap={canAdopt[l] ? { scale: 0.98 } : undefined}>
                          {l === 4 ? (
                            <>
                              <ICheck size={16} /> Kernaussage speichern
                            </>
                          ) : (
                            `Ebene ${l} übernehmen`
                          )}
                        </motion.button>
                        {!canAdopt[l] && <p className="step-blocked">{blocked[l]}</p>}
                        {l < 4 && canAdopt[l] && (
                          <button className="btn-link" onClick={() => { s.updateNote(note.id, (n) => ({ level: Math.max(n.level, l) as Note['level'], lastDistilledAt: new Date().toISOString().slice(0, 10) })); setLayer((l + 1) as L) }}>
                            Gleich weiter mit Ebene {l + 1}
                          </button>
                        )}
                        {canUndo && (
                          <button className="btn-link quiet" onClick={undo}>
                            <IUndo size={14} /> Letzten Schritt zurücknehmen
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </li>
          )
        })}
      </ol>

      <AnimatePresence>
        {layer === null && (
          <motion.div className="distill-idle" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
            {saved ? (
              <p>
                <b>Stand gespeichert: Ebene {saved}.</b> Für heute genügt das. Die Notiz ist jetzt beim nächsten Lesen schneller erfasst.
              </p>
            ) : note.level < 4 ? (
              <p>Wähle eine Ebene, um weiterzumachen. Oder lies einfach, auch das ist in Ordnung.</p>
            ) : (
              <p>Diese Notiz ist vollständig verdichtet. Die Kernaussage kannst du jederzeit überarbeiten, zum Beispiel wenn sich das Projekt verändert.</p>
            )}
            {note.level < 4 && !nudgeShown && (
              <button className="btn-distill" onClick={() => setLayer((note.level + 1) as L)}>
                Mit Ebene {note.level + 1} beginnen
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="panel-foot">Nicht jede Notiz braucht alle Ebenen. Die nächste bietet dir die App an, wenn du die Notiz für ein Projekt wieder öffnest.</p>
    </div>
  )
}
