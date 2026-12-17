import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Container, Note } from '../data/seed'
import { paraText, plainToParas, uid } from '../lib/text'
import { daysSince, fmtDate, paraLabel, useStore } from '../store'
import { Decide, questions } from './Decide'
import { ICheck, IDrag, IInbox, IRestore, ISpark, ITrash, IUpload, ParaDot, sourceIcon } from './Icons'
import { LevelBars } from './NoteView'

/** Mini-Spur: jede Notiz zeigt als Strichfolge, wo das Wichtige liegt (Richtung B) */
export function MiniSpur({ note }: { note: Note }) {
  const total = note.paras.reduce((a, p) => a + paraText(p).length, 0) || 1
  return (
    <span className="mini-spur" aria-hidden>
      {note.paras.flatMap((p, pi) => [
        ...p.segs.map((s, i) => <i key={`${pi}-${i}`} className={s.m ? 'm' : s.b ? 'b' : ''} style={{ flexGrow: s.t.length / total }} />),
        <u key={`g${pi}`} />,
      ])}
    </span>
  )
}

export function NoteRow({ note, from, showPlace }: { note: Note; from?: string; showPlace?: boolean }) {
  const s = useStore()
  const c = s.containers.find((x) => x.id === note.containerId)
  return (
    <li>
      <button className="note-row" onClick={() => s.go({ view: 'note', id: note.id, from })}>
        <span className="nr-main">
          <span className="nr-title">{note.title}</span>
          <span className="nr-meta">
            <span className="meta-item">
              {sourceIcon(note.source.kind, 13)} {note.source.label}
            </span>
            {showPlace && c && (
              <span className="meta-item">
                <ParaDot para={c.para} size={12} /> {c.name}
              </span>
            )}
            <LevelBars level={note.level} />
          </span>
        </span>
        {s.identity === 'b' && <MiniSpur note={note} />}
      </button>
    </li>
  )
}

const greeting = () => {
  const h = new Date().getHours()
  return h < 11 ? 'Guten Morgen' : h < 18 ? 'Guten Tag' : 'Guten Abend'
}

export function Home() {
  const s = useStore()
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const inbox = s.notes.filter((n) => n.para === 'inbox')
  const projects = s.containers.filter((c) => c.para === 'projects')
  const revisit = s.notes.filter((n) => n.para === 'projects' && n.level > 1 && n.level < 4 && daysSince(n.lastDistilledAt) >= 7 && !n.nudgeDismissed).slice(0, 3)
  const recent = [...s.notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).filter((n) => n.para !== 'inbox' && !revisit.includes(n)).slice(0, 4)

  const save = () => {
    const t = text.trim()
    if (!t) return
    const lines = t.split('\n')
    const title = lines[0].slice(0, 90)
    const rest = lines.slice(1).join('\n').trim()
    const isUrl = /^https?:\/\//.test(t)
    const note: Note = {
      id: uid('n'),
      title: isUrl ? new URL(t.split(/\s/)[0]).hostname.replace('www.', '') : title,
      source: isUrl ? { kind: 'web', label: new URL(t.split(/\s/)[0]).hostname.replace('www.', ''), detail: 'Web-Link' } : { kind: 'text', label: 'Schnellerfassung' },
      createdAt: new Date().toISOString().slice(0, 10),
      para: 'inbox',
      tags: [],
      why: '',
      reasons: [],
      level: 1,
      summary: '',
      usedIn: [],
      attachments: [],
      favorite: false,
      nudgeDismissed: false,
      paras: plainToParas(rest || t),
    }
    if (inputRef.current) s.fly(inputRef.current.getBoundingClientRect(), '[data-nav="inbox"]', 'capture')
    s.addNote(note)
    setText('')
    s.toast('In der Inbox gespeichert.', { tone: 'capture', action: { label: 'Zur Inbox', fn: () => s.go({ view: 'inbox' }) } })
  }

  return (
    <div className="page home">
      <motion.header className="home-head" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1>{greeting()}.</h1>
        <p>{new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      </motion.header>

      <motion.div className="quick" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.06 }}>
        <textarea
          ref={inputRef}
          value={text}
          rows={text.split('\n').length > 1 ? 4 : 1}
          onChange={(e) => setText(e.target.value)}
          placeholder="Schreib los oder füge etwas ein …"
          aria-label="Schnell erfassen"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              save()
            }
          }}
        />
        <div className="quick-foot">
          <span>
            <kbd>Enter</kbd> speichert in die Inbox, <kbd>⇧ Enter</kbd> neue Zeile. Dateien kannst du einfach hierher ziehen.
          </span>
          <AnimatePresence>
            {text.trim() && (
              <motion.button className="btn-capture" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} onClick={save}>
                Erfassen
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <BrainMap />

      <div className="home-grid">
        <div>
          <AnimatePresence>
            {inbox.length > 0 && (
              <motion.button className="inbox-call" onClick={() => s.go({ view: 'inbox' })} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                <IInbox size={18} />
                <span>
                  <b>
                    {inbox.length} {inbox.length === 1 ? 'Notiz wartet' : 'Notizen warten'} auf einen Ort.
                  </b>{' '}
                  Einordnen dauert pro Notiz ein paar Sekunden.
                </span>
                <span className="go">Einordnen</span>
              </motion.button>
            )}
          </AnimatePresence>

          {revisit.length > 0 && (
            <section className="sec">
              <h2>Wieder aufgreifen</h2>
              <p className="sec-sub">Notizen aus laufenden Projekten, die du länger nicht verdichtet hast.</p>
              <ul className="rows">
                {revisit.map((n) => (
                  <NoteRow key={n.id} note={n} from={n.containerId} showPlace />
                ))}
              </ul>
            </section>
          )}
          <section className="sec">
            <h2>Zuletzt erfasst</h2>
            <ul className="rows">
              {recent.map((n) => (
                <NoteRow key={n.id} note={n} from={n.containerId} showPlace />
              ))}
            </ul>
          </section>
        </div>
        <section className="sec projects-sec">
          <h2>Laufende Projekte</h2>
          <ul className="proj-list">
            {projects.map((p) => {
              const ns = s.notes.filter((n) => n.containerId === p.id)
              const days = p.deadline ? Math.ceil((new Date(p.deadline).getTime() - Date.now()) / 864e5) : null
              return (
                <li key={p.id}>
                  <button onClick={() => s.go({ view: 'container', id: p.id })}>
                    <span className="pj-name">{p.name}</span>
                    {p.goal && <span className="pj-goal">{p.goal}</span>}
                    <span className="pj-meta">
                      <span>{ns.length === 1 ? '1 Notiz' : `${ns.length} Notizen`}</span>
                      {days !== null && <span>{days > 0 ? `noch ${days} Tage` : 'Frist erreicht'}</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}

export function Inbox() {
  const s = useStore()
  const items = s.notes.filter((n) => n.para === 'inbox')
  const [sel, setSel] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const [hot, setHot] = useState<number | null>(null)
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const cur = items[Math.min(sel, items.length - 1)]

  useEffect(() => {
    if (sel >= items.length && items.length) setSel(items.length - 1)
  }, [items.length, sel])

  const place = (n: Note, c: Container | null) => {
    const el = cardRefs.current[n.id]
    const target = c ? (c.para === 'projects' ? `[data-nav="${c.id}"]` : `[data-nav="${c.para}"]`) : '[data-nav="archives"]'
    if (el) s.fly(el.getBoundingClientRect(), target, 'organize')
    const { before } = s.moveNote(n.id, c?.id ?? null)
    setOpen(null)
    s.toast(`${n.title.split(':')[0]} liegt jetzt in ${c ? c.name : 'Archives'}.`, { undo: () => s.restore(before), tone: 'organize' })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || e.ctrlKey || e.metaKey) return
      if (!items.length) return
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault()
        setSel((i) => Math.min(items.length - 1, i + 1))
        setOpen(null)
      }
      if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault()
        setSel((i) => Math.max(0, i - 1))
        setOpen(null)
      }
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= 4) setOpen((o) => (o === n - 1 ? null : n - 1))
      if (e.key === 'Enter' && cur) {
        const sug = s.containers.find((c) => c.id === cur.suggestion)
        if (open !== null) {
          const list = s.containers.filter((c) => c.para === questions[open].para)
          const pick = list.find((c) => c.id === cur.suggestion) ?? list[0]
          if (pick) place(cur, pick)
        } else if (sug) place(cur, sug)
      }
      if (e.key === 'Escape') setOpen(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const dropIndexAt = (x: number, y: number) => {
    const el = document.elementsFromPoint(x, y).find((e) => (e as HTMLElement).dataset?.drop !== undefined) as HTMLElement | undefined
    return el ? Number(el.dataset.drop) : null
  }

  const suggestion = cur ? s.containers.find((c) => c.id === cur.suggestion) : undefined

  return (
    <div className="inbox">
      <div className="inbox-list">
        <header className="page-head">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.h1 key={items.length} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              {items.length === 0 ? 'Alles hat seinen Ort' : items.length === 1 ? 'Eine Notiz wartet auf ihren Ort' : `${items.length} Notizen warten auf ihren Ort`}
            </motion.h1>
          </AnimatePresence>
          <p>{items.length ? 'Ziehe eine Notiz nach rechts oder drücke 1 bis 4. Mit Enter übernimmst du den Vorschlag.' : 'Neues landet hier, bis du entscheidest, wohin es gehört.'}</p>
        </header>

        <ul className="inbox-cards">
          <AnimatePresence initial={false}>
            {items.map((n, i) => {
              const on = cur?.id === n.id
              const sg = s.containers.find((c) => c.id === n.suggestion)
              return (
                <motion.li
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 120, scale: 0.92, height: 0, marginBottom: 0, transition: { duration: 0.32, ease: [0.4, 0, 0.2, 1] } }}
                  transition={{ layout: { duration: 0.3, ease: [0.3, 0.7, 0.2, 1] } }}
                >
                  <motion.div
                    ref={(el) => {
                      cardRefs.current[n.id] = el
                    }}
                    className={`icard ${on ? 'on' : ''}`}
                    drag
                    dragSnapToOrigin
                    dragElastic={0.6}
                    whileDrag={{ scale: 1.03, rotate: 1.2, boxShadow: 'var(--shadow-drag)', zIndex: 20, cursor: 'grabbing' }}
                    onDragStart={() => {
                      setSel(i)
                      setOpen(null)
                    }}
                    onDrag={(e, info) => setHot(dropIndexAt(info.point.x - window.scrollX, info.point.y - window.scrollY))}
                    onDragEnd={(e, info) => {
                      const d = dropIndexAt(info.point.x - window.scrollX, info.point.y - window.scrollY)
                      setHot(null)
                      if (d !== null) setOpen(d)
                    }}
                    onClick={() => {
                      setSel(i)
                      setOpen(null)
                    }}
                    tabIndex={0}
                    role="button"
                    aria-pressed={on}
                  >
                    <span className="icard-grip" aria-hidden>
                      <IDrag size={16} />
                    </span>
                    <button
                      className="icard-del"
                      aria-label={`${n.title} löschen`}
                      title="Löschen"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation()
                        const el = cardRefs.current[n.id]
                        if (el) s.fly(el.getBoundingClientRect(), '[data-nav="trash"]', 'trash')
                        const before = s.trashNote(n.id)
                        s.toast('In den Papierkorb gelegt.', { undo: () => s.restore(before) })
                      }}
                    >
                      <ITrash size={16} />
                    </button>
                    <div className="icard-main">
                      <span className="icard-src">
                        {sourceIcon(n.source.kind, 14)} {n.source.detail ? `${n.source.detail}, ${n.source.label}` : n.source.label}
                      </span>
                      <span className="icard-title">{n.title}</span>
                      {sg && (
                        <button
                          className="suggest"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation()
                            place(n, sg)
                          }}
                        >
                          <ISpark size={14} /> Vorschlag: {sg.name}
                          <span className="suggest-ok">
                            <ICheck size={13} /> Übernehmen
                          </span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>

        <AnimatePresence mode="wait">
          {cur ? (
            <motion.div key={cur.id} className="inbox-preview" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p>{cur.paras.map(paraText).join(' ').slice(0, 260)} …</p>
              <button className="btn-link" onClick={() => s.go({ view: 'note', id: cur.id, tab: 'capture' })}>
                Ganze Notiz öffnen
              </button>
            </motion.div>
          ) : (
            <motion.div key="empty" className="inbox-empty" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25 }}>
              <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden>
                <motion.circle cx="32" cy="32" r="26" fill="none" stroke="var(--organize-500)" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.3 }} />
                <motion.path d="M21 33l7.5 7.5L44 25" fill="none" stroke="var(--organize-600)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.8 }} />
              </svg>
              <p>Die Inbox ist leer. Neues erfasst du mit <kbd>N</kbd> oder direkt auf der Startseite.</p>
              <button className="btn-outline" onClick={() => s.go({ view: 'home' })}>
                Zur Startseite
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <aside className="inbox-side tone-organize">
        <h2>Wohin gehört diese Notiz?</h2>
        <p className="side-sub">Frag von oben nach unten. Die erste passende Antwort gewinnt.</p>
        <div className={!cur ? 'disabled' : ''}>
          <Decide open={open} setOpen={setOpen} suggestion={suggestion?.id} suggestPara={suggestion?.para} hotIndex={hot} onPick={(c) => cur && place(cur, c)} />
        </div>
        <div className="scale-note">
          <span>Oben: nah an der Handlung</span>
          <span>Unten: fern</span>
        </div>
      </aside>
    </div>
  )
}

export function ParaView({ para }: { para: Container['para'] }) {
  const s = useStore()
  const list = s.containers.filter((c) => c.para === para)
  const q = questions.find((x) => x.para === para)!
  return (
    <div className="page">
      <header className="page-head">
        <h1>
          <ParaDot para={para} size={22} /> <span lang="en">{paraLabel[para]}</span>
        </h1>
        <p>
          {q.sub.charAt(0).toUpperCase() + q.sub.slice(1)}. {q.q}
        </p>
      </header>
      {list.map((c) => {
        const ns = s.notes.filter((n) => n.containerId === c.id)
        return (
          <section key={c.id} className="sec">
            <button className="sec-link" onClick={() => s.go({ view: 'container', id: c.id })}>
              <h2>{c.name}</h2>
              <span className="count">{ns.length}</span>
            </button>
            <ul className="rows">
              {ns.map((n) => (
                <NoteRow key={n.id} note={n} from={c.id} />
              ))}
              {!ns.length && <li className="empty-hint">Noch leer.</li>}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export function ContainerView({ id }: { id: string }) {
  const s = useStore()
  const c = s.containers.find((x) => x.id === id)
  const ns = useMemo(() => s.notes.filter((n) => n.containerId === id), [s.notes, id])
  if (!c) return null
  const drafts = s.drafts.filter((d) => d.projectId === id)
  const days = c.deadline ? Math.ceil((new Date(c.deadline).getTime() - Date.now()) / 864e5) : null
  return (
    <div className="page">
      <header className="page-head container-head">
        <button className="crumb-back" onClick={() => s.go({ view: 'para', para: c.para })}>
          <ParaDot para={c.para} size={13} /> <span lang="en">{paraLabel[c.para]}</span>
        </button>
        <h1 className="serif-title">{c.name}</h1>
        {(c.goal || c.deadline) && (
          <p className="pj-line">
            {c.goal && <span>Ziel: {c.goal}</span>}
            {c.deadline && (
              <span>
                Frist {fmtDate(c.deadline)}
                {days !== null && days > 0 ? `, noch ${days} Tage` : ''}
              </span>
            )}
          </p>
        )}
      </header>
      <div className={drafts.length ? 'container-grid' : ''}>
        <section className="sec">
          <h2>Notizen</h2>
          <ul className="rows">
            {ns.map((n) => (
              <NoteRow key={n.id} note={n} from={c.id} />
            ))}
            {!ns.length && <li className="empty-hint">Noch keine Notizen. Ordne welche aus der Inbox hier ein.</li>}
          </ul>
        </section>
        {drafts.length > 0 && (
          <section className="sec drafts-sec">
            <h2>Entwürfe</h2>
            {drafts.map((d) => (
              <article key={d.id} className="draft">
                <h3>{d.title}</h3>
                {d.blocks.length ? (
                  <ul>
                    {d.blocks.map((b, i) => {
                      const src = b.noteId ? s.notes.find((n) => n.id === b.noteId) : undefined
                      const isNew = b.id === s.lastBlock
                      return (
                        <motion.li key={b.id} className={src ? 'from-note' : ''} initial={isNew ? { backgroundColor: 'var(--express-100)' } : false} animate={{ backgroundColor: 'rgba(0,0,0,0)' }} transition={{ duration: 2.2 }}>
                          <p>{b.text}</p>
                          {src && (
                            <button className="backlink" onClick={() => s.go({ view: 'note', id: src.id, from: c.id })}>
                              aus {src.title.split(':')[0]}
                            </button>
                          )}
                        </motion.li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="empty-hint">Leer. Füge Notizen über ihren Express-Bereich ein.</p>
                )}
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  )
}

export function Favorites() {
  const s = useStore()
  const ns = s.notes.filter((n) => n.favorite)
  return (
    <div className="page">
      <header className="page-head">
        <h1>Favoriten</h1>
        <p>Notizen, zu denen du oft zurückkehrst.</p>
      </header>
      <ul className="rows">
        {ns.map((n) => (
          <NoteRow key={n.id} note={n} from={n.containerId} showPlace />
        ))}
        {!ns.length && <li className="empty-hint">Markiere eine Notiz mit dem Stern, dann erscheint sie hier.</li>}
      </ul>
    </div>
  )
}

export { IUpload }

export function Trash() {
  const s = useStore()
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="page trash-page">
      <header className="page-head with-action">
        <div>
          <h1>Papierkorb</h1>
          <p>Gelöschte Notizen bleiben hier, bis du den Papierkorb leerst.</p>
        </div>
        {s.trash.length > 0 && (
          <motion.button
            layout
            className={`btn-outline ${confirm ? 'confirm' : ''}`}
            onClick={() => {
              if (!confirm) {
                setConfirm(true)
                setTimeout(() => setConfirm(false), 3500)
                return
              }
              s.purgeNote()
              setConfirm(false)
              s.toast('Papierkorb geleert.')
            }}
          >
            {confirm ? `Wirklich ${s.trash.length} ${s.trash.length === 1 ? 'Notiz' : 'Notizen'} endgültig löschen?` : 'Papierkorb leeren'}
          </motion.button>
        )}
      </header>
      <ul className="rows trash-rows">
        <AnimatePresence initial={false}>
          {s.trash.map(({ note, deletedAt }) => {
            const c = s.containers.find((x) => x.id === note.containerId)
            return (
              <motion.li key={note.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40, height: 0, transition: { duration: 0.28 } }}>
                <div className="note-row static">
                  <span className="nr-main">
                    <span className="nr-title">{note.title}</span>
                    <span className="nr-meta">
                      <span className="meta-item">Gelöscht am {fmtDate(deletedAt.slice(0, 10))}</span>
                      <span className="meta-item">
                        {c ? (
                          <>
                            <ParaDot para={c.para} size={12} /> war in {c.name}
                          </>
                        ) : (
                          'war in der Inbox'
                        )}
                      </span>
                    </span>
                  </span>
                  <span className="row-actions">
                    <button
                      className="btn-outline"
                      onClick={(e) => {
                        s.fly(e.currentTarget.getBoundingClientRect(), c ? (c.para === 'projects' ? `[data-nav="${c.id}"]` : `[data-nav="${c.para}"]`) : '[data-nav="inbox"]', 'organize')
                        s.restoreNote(note.id)
                        s.toast(`„${note.title.split(':')[0]}“ ist zurück.`, { tone: 'organize', action: { label: 'Öffnen', fn: () => s.go({ view: 'note', id: note.id, from: note.containerId }) } })
                      }}
                    >
                      <IRestore size={15} /> Wiederherstellen
                    </button>
                    <button className="btn-quiet danger" onClick={() => s.purgeNote(note.id)}>
                      Endgültig löschen
                    </button>
                  </span>
                </div>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
      {!s.trash.length && (
        <motion.div className="trash-empty" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p>Leer. Löschen kannst du eine Notiz über ihr Menü oder mit der Taste Entf.</p>
        </motion.div>
      )}
    </div>
  )
}

/** Signature: das ganze Second Brain als Landkarte. Jede Notiz ist eine Säule, ihre Striche zeigen die Verdichtung. */
export function BrainMap() {
  const s = useStore()
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null)
  const groups = (['projects', 'areas', 'resources', 'archives'] as const).map((p) => ({ p, notes: s.notes.filter((n) => n.para === p) }))
  const inbox = s.notes.filter((n) => n.para === 'inbox')
  let k = 0
  const hn = hover ? s.notes.find((n) => n.id === hover.id) : undefined
  const col = (n: Note) => {
    const total = n.paras.reduce((a, p) => a + paraText(p).length, 0) || 1
    const h = Math.min(84, 26 + total / 14)
    const i = k++
    return (
      <motion.button
        key={n.id}
        className={`bm-col lvl-${n.level}`}
        style={{ height: h }}
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.15 + i * 0.025 }}
        whileHover={{ y: -4 }}
        onMouseEnter={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const host = e.currentTarget.closest('.brainmap')!.getBoundingClientRect()
          setHover({ id: n.id, x: r.left - host.left + r.width / 2, y: r.top - host.top })
        }}
        onMouseLeave={() => setHover(null)}
        onFocus={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const host = e.currentTarget.closest('.brainmap')!.getBoundingClientRect()
          setHover({ id: n.id, x: r.left - host.left + r.width / 2, y: r.top - host.top })
        }}
        onBlur={() => setHover(null)}
        onClick={() => s.go({ view: 'note', id: n.id, from: n.containerId })}
        aria-label={`${n.title}, Ebene ${n.level}`}
      >
        {n.paras.map((p) =>
          p.segs.map((sg, j) => <i key={p.id + j} className={sg.m ? 'm' : sg.b ? 'b' : ''} style={{ flexGrow: sg.t.length }} />),
        )}
      </motion.button>
    )
  }
  return (
    <section className="brainmap" aria-label="Dein Second Brain auf einen Blick">
      <div className="bm-head">
        <h2>Dein Second Brain</h2>
        <p>Jede Säule ist eine Notiz. Dunkel ist fett, gelb ist markiert, je kräftiger, desto weiter verdichtet.</p>
      </div>
      <div className="bm-groups">
        {inbox.length > 0 && (
          <div className="bm-group inbox">
            <button className="bm-label" onClick={() => s.go({ view: 'inbox' })}>
              <IInbox size={13} /> Inbox <span className="count">{inbox.length}</span>
            </button>
            <div className="bm-cols">{inbox.map(col)}</div>
          </div>
        )}
        {groups.map(({ p, notes }) => (
          <div key={p} className="bm-group">
            <button className="bm-label" onClick={() => s.go({ view: 'para', para: p })}>
              <ParaDot para={p} size={12} /> <span lang="en">{paraLabel[p]}</span> <span className="count">{notes.length}</span>
            </button>
            <div className="bm-cols">{notes.map(col)}</div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {hover && hn && (
          <motion.div className="bm-tip" style={{ left: hover.x, top: hover.y }} initial={{ opacity: 0, y: 4, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, x: '-50%' }} transition={{ duration: 0.12 }}>
            <b>{hn.title}</b>
            <span>{hn.level === 1 ? 'Erfasst' : `Verdichtet bis Ebene ${hn.level}`}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
