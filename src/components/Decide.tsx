import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import type { Container } from '../data/seed'
import { useStore } from '../store'
import { IPlus, ParaDot } from './Icons'

export const questions = [
  { para: 'projects' as const, q: 'Hilft es mir bei einem laufenden Projekt?', label: 'Projects', sub: 'mit Ziel und Frist' },
  { para: 'areas' as const, q: 'Gehört es zu einem Verantwortungsbereich?', label: 'Areas', sub: 'dauerhaft, ohne Enddatum' },
  { para: 'resources' as const, q: 'Ist es ein Thema, das mich interessiert?', label: 'Resources', sub: 'Referenz für später' },
  { para: 'archives' as const, q: 'Nichts davon, aber zu schade zum Löschen?', label: 'Archives', sub: 'abgeschlossen oder inaktiv' },
]

/** Fortes Entscheidungsfragen. Öffnet eine Frage und zeigt die passenden Orte. */
export function Decide({
  open,
  setOpen,
  current,
  suggestion,
  onPick,
  hotIndex,
  suggestPara,
}: {
  open: number | null
  setOpen: (i: number | null) => void
  current?: string
  suggestion?: string
  onPick: (c: Container | null) => void
  hotIndex?: number | null
  suggestPara?: string
}) {
  const { containers, addContainer } = useStore()
  const [adding, setAdding] = useState('')
  return (
    <ol className="decide">
      {questions.map((q, i) => {
        const list = containers.filter((c) => c.para === q.para)
        const isOpen = open === i
        const isCurrent = list.some((c) => c.id === current)
        return (
          <motion.li
            key={q.para}
            className={`dq ${isOpen ? 'open' : ''} ${isCurrent ? 'current' : ''} ${hotIndex === i ? 'hot' : ''} ${suggestPara === q.para && open === null ? 'suggested' : ''}`}
            data-drop={i}
            layout
            transition={{ layout: { duration: 0.28, ease: [0.3, 0.7, 0.2, 1] } }}
          >
            <button className="dq-head" onClick={() => (q.para === 'archives' && !list.length ? onPick(null) : setOpen(isOpen ? null : i))} aria-expanded={isOpen}>
              <ParaDot para={q.para} size={16} />
              <span className="dq-text">
                <span className="dq-q">{q.q}</span>
                <span className="dq-sub">
                  <b lang="en">{q.label}</b>, {q.sub}
                </span>
                {!isOpen && list.length > 0 && <span className="dq-list">{list.map((c) => c.name).join(', ')}</span>}
              </span>
              <kbd>{i + 1}</kbd>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div className="dq-choices" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
                  <div className="dq-chips">
                    {list.map((c, ci) => (
                      <motion.button
                        key={c.id}
                        className={`pick ${c.id === suggestion ? 'suggested' : ''} ${c.id === current ? 'here' : ''}`}
                        onClick={() => onPick(c)}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: ci * 0.03 }}
                        whileTap={{ scale: 0.96 }}
                        disabled={c.id === current}
                      >
                        {c.name}
                        {c.id === current && <small>hier</small>}
                        {c.id === suggestion && c.id !== current && <small>Vorschlag</small>}
                      </motion.button>
                    ))}
                    <form
                      className="pick-new"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!adding.trim()) return
                        const c = addContainer(q.para, adding.trim())
                        setAdding('')
                        onPick(c)
                      }}
                    >
                      <IPlus size={14} />
                      <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder={q.para === 'projects' ? 'Neues Projekt' : 'Neu anlegen'} aria-label="Neuen Ort anlegen" />
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.li>
        )
      })}
    </ol>
  )
}
