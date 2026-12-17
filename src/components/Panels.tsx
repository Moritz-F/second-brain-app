import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import type { Note } from '../data/seed'
import { fmtDate, paraLabel, useContainer, useStore } from '../store'
import { Decide, questions } from './Decide'
import { ICheck, IFile, ILink, IX, ParaDot } from './Icons'

const reasons = ['Inspiriert mich', 'Nützlich', 'Persönlich', 'Überraschend']
const via: Record<string, string> = { web: 'Web-Clipper, nur Auszüge', voice: 'Sprachaufnahme, transkribiert', pdf: 'PDF-Import', text: 'Direkt geschrieben', file: 'Datei-Import' }

export function CapturePanel({ note }: { note: Note }) {
  const s = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [link, setLink] = useState<string | null>(null)
  return (
    <div>
      <div className="panel-head">
        <div>
          <h2>Erfassen</h2>
          <p>Woher die Notiz kommt und warum sie hier ist</p>
        </div>
      </div>
      <h3 className="p-label">Quelle</h3>
      <dl className="kv">
        <dt>Herkunft</dt>
        <dd>
          {note.source.label}
          {note.source.detail ? `, ${note.source.detail}` : ''}
        </dd>
        <dt>Erfasst</dt>
        <dd>{fmtDate(note.createdAt)}</dd>
        <dt>Über</dt>
        <dd>{via[note.source.kind]}</dd>
      </dl>
      <h3 className="p-label">
        <label htmlFor="why">Warum hebst du das auf?</label>
      </h3>
      <textarea id="why" className="field" rows={3} value={note.why} placeholder="Ein Satz genügt. Er hilft dir später beim Einordnen." onChange={(e) => s.updateNote(note.id, () => ({ why: e.target.value }))} />
      <div className="toggle-chips" role="group" aria-label="Was spricht dich an?">
        {reasons.map((r) => {
          const on = note.reasons.includes(r)
          return (
            <motion.button
              key={r}
              className={`tchip ${on ? 'on' : ''}`}
              aria-pressed={on}
              whileTap={{ scale: 0.94 }}
              onClick={() => s.updateNote(note.id, (n) => ({ reasons: on ? n.reasons.filter((x) => x !== r) : [...n.reasons, r] }))}
            >
              <AnimatePresence initial={false}>
                {on && (
                  <motion.span className="tchip-check" initial={{ width: 0, opacity: 0 }} animate={{ width: 16, opacity: 1 }} exit={{ width: 0, opacity: 0 }}>
                    <ICheck size={13} />
                  </motion.span>
                )}
              </AnimatePresence>
              {r}
            </motion.button>
          )
        })}
      </div>
      <h3 className="p-label">Ergänzen</h3>
      <div className="add-grid">
        <button className="btn-outline" onClick={() => fileRef.current?.click()}>
          <IFile size={16} /> Datei
        </button>
        <button className="btn-outline" onClick={() => setLink('')}>
          <ILink size={16} /> Web-Link
        </button>
        <input
          ref={fileRef}
          type="file"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) {
              s.updateNote(note.id, (n) => ({ attachments: [...n.attachments, f.name] }))
              s.toast(`${f.name} angehängt.`, { tone: 'capture' })
            }
            e.target.value = ''
          }}
        />
      </div>
      <AnimatePresence>
        {link !== null && (
          <motion.form
            className="inline-form"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={(e) => {
              e.preventDefault()
              if (link.trim()) s.updateNote(note.id, (n) => ({ attachments: [...n.attachments, link.trim()] }))
              setLink(null)
            }}
          >
            <input autoFocus className="field" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setLink(null)} />
            <button className="btn-capture">Hinzufügen</button>
          </motion.form>
        )}
      </AnimatePresence>
      {note.attachments.length > 0 && (
        <ul className="attach">
          <AnimatePresence initial={false}>
            {note.attachments.map((a, i) => (
              <motion.li key={a + i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }}>
                {a.startsWith('http') ? <ILink size={14} /> : <IFile size={14} />}
                <span>{a}</span>
                <button aria-label={`${a} entfernen`} onClick={() => s.updateNote(note.id, (n) => ({ attachments: n.attachments.filter((_, j) => j !== i) }))}>
                  <IX size={13} />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
      <p className="panel-foot">Halte fest, was dich anspricht, nicht alles. Die vier Fragen helfen beim Entscheiden, sie sind keine Pflicht.</p>
    </div>
  )
}

export function OrganizePanel({ note }: { note: Note }) {
  const s = useStore()
  const c = useContainer(note.containerId)
  const curIdx = questions.findIndex((q) => q.para === note.para)
  const [open, setOpen] = useState<number | null>(null)
  const [tag, setTag] = useState('')
  return (
    <div>
      <div className="panel-head">
        <div>
          <h2>Einordnen</h2>
          <p>Wo die Notiz lebt und wie du sie findest</p>
        </div>
      </div>
      <h3 className="p-label">Ort</h3>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={note.containerId ?? note.para} className="place" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
          <ParaDot para={note.para} size={18} />
          <div>
            <b>{c ? c.name : paraLabel[note.para]}</b>
            <small lang="en">{note.para === 'inbox' ? 'Wartet auf einen Ort' : paraLabel[note.para]}</small>
          </div>
        </motion.div>
      </AnimatePresence>
      <h3 className="p-label">Woanders hin?</h3>
      <Decide
        open={open}
        setOpen={setOpen}
        current={note.containerId}
        onPick={(nc) => {
          const { before } = s.moveNote(note.id, nc?.id ?? null)
          setOpen(null)
          s.toast(`Nach ${nc ? nc.name : 'Archives'} verschoben.`, { undo: () => s.restore(before), tone: 'organize' })
        }}
      />
      {curIdx < 0 && null}
      <h3 className="p-label">Tags</h3>
      <div className="tag-edit">
        <AnimatePresence initial={false}>
          {note.tags.map((t) => (
            <motion.span key={t} className="chip removable" layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
              #{t}
              <button aria-label={`Tag ${t} entfernen`} onClick={() => s.updateNote(note.id, (n) => ({ tags: n.tags.filter((x) => x !== t) }))}>
                <IX size={12} />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const v = tag.trim().replace(/^#/, '').toLowerCase()
            if (v && !note.tags.includes(v)) s.updateNote(note.id, (n) => ({ tags: [...n.tags, v] }))
            setTag('')
          }}
        >
          <input className="tag-input" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="+ Tag" aria-label="Tag hinzufügen" />
        </form>
      </div>
      <p className="panel-foot">Wird ein Projekt abgeschlossen, wandert die Notiz mit ins Archiv. Nichts geht verloren.</p>
    </div>
  )
}

type Mode = 'summary' | 'bold' | 'all' | 'link'
export function ExpressPanel({ note }: { note: Note }) {
  const s = useStore()
  const hasBold = note.paras.some((p) => p.segs.some((x) => x.b))
  const [mode, setMode] = useState<Mode>(note.summary ? 'summary' : hasBold ? 'bold' : 'all')
  const [justIn, setJustIn] = useState<string | null>(null)
  const active = s.containers.filter((c) => c.para === 'projects')
  const inProject = note.para === 'projects' && note.containerId
  const mine = s.drafts.filter((d) => (inProject ? d.projectId === note.containerId : active.some((c) => c.id === d.projectId))).sort((a, b) => Number(b.projectId === note.containerId) - Number(a.projectId === note.containerId))
  const used = note.usedIn.map((u) => ({ ...u, d: s.drafts.find((d) => d.id === u.draftId) })).filter((u) => u.d)

  const textFor = () => {
    if (mode === 'summary') return note.summary
    if (mode === 'bold')
      return note.paras
        .flatMap((p) => p.segs.filter((x) => x.b).map((x) => x.t.trim()))
        .filter(Boolean)
        .join(' … ')
    if (mode === 'all') return note.paras.map((p) => p.segs.map((x) => x.t).join('')).join(' ')
    return `Siehe Notiz: ${note.title}`
  }
  const modes: [Mode, string, boolean][] = [
    ['summary', 'Kernaussage', !!note.summary],
    ['bold', 'Fett gesetzte Stellen', hasBold],
    ['all', 'Ganze Notiz', true],
    ['link', 'Nur Link', true],
  ]

  return (
    <div>
      <div className="panel-head">
        <div>
          <h2>Verwenden</h2>
          <p>Wo diese Notiz zu etwas Eigenem wird</p>
        </div>
      </div>
      <h3 className="p-label">Verwendet in</h3>
      {used.length ? (
        <ul className="used">
          <AnimatePresence initial={false}>
            {used.map((u) => (
              <motion.li key={u.draftId} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <button onClick={() => s.go({ view: 'container', id: u.d!.projectId })}>
                  <b>{u.d!.title}</b>
                  <small>am {fmtDate(u.at, false)}</small>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <p className="empty-hint">Noch nirgends. Das ist normal: Die meisten Notizen warten auf ihren Moment.</p>
      )}
      <h3 className="p-label">Was eingefügt wird</h3>
      <div className="toggle-chips" role="radiogroup" aria-label="Was eingefügt wird">
        {modes
          .filter((m) => m[2])
          .map(([k, l]) => (
            <button key={k} role="radio" aria-checked={mode === k} className={`tchip ${mode === k ? 'on' : ''}`} onClick={() => setMode(k)}>
              {l}
            </button>
          ))}
      </div>
      <motion.blockquote key={mode} className="preview-quote" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {textFor().slice(0, 220)}
        {textFor().length > 220 ? ' …' : ''}
      </motion.blockquote>
      <h3 className="p-label">Übernehmen in</h3>
      <ul className="drafts">
        {mine.map((d) => {
          const p = s.containers.find((c) => c.id === d.projectId)!
          const done = justIn === d.id
          return (
            <li key={d.id}>
              <div>
                <b>{d.title}</b>
                <small>Entwurf in {p.name}</small>
              </div>
              <motion.button
                className={`btn-express ${done ? 'done' : ''}`}
                layout
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (done) return
                  s.insertIntoDraft(d.id, note.id, textFor())
                  setJustIn(d.id)
                  setTimeout(() => setJustIn(null), 2200)
                  s.toast(`In „${d.title}“ eingefügt.`, { tone: 'express', action: { label: 'Entwurf öffnen', fn: () => s.go({ view: 'container', id: d.projectId }) } })
                }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {done ? (
                    <motion.span key="d" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                      <ICheck size={15} /> Eingefügt
                    </motion.span>
                  ) : (
                    <motion.span key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      Einfügen
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </li>
          )
        })}
      </ul>
      <p className="panel-foot">Eingefügtes behält den Link zur Notiz. So findest du später zurück zur Quelle.</p>
    </div>
  )
}
