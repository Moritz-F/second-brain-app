import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Note } from '../data/seed'
import { paraText, parseImport, plainToParas, uid } from '../lib/text'
import { paraLabel, useStore } from '../store'
import { IFile, IInbox, ILink, IPlus, ISearch, IText, IUpload, IX, ParaDot, sourceIcon } from './Icons'

const newNote = (p: Partial<Note> & Pick<Note, 'title' | 'paras' | 'source'>): Note => ({
  id: uid('n'),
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
  ...p,
})

export async function noteFromFile(f: File): Promise<Note | null> {
  if (!/\.(md|markdown|txt)$/i.test(f.name) && !f.type.startsWith('text/')) return null
  const raw = await f.text()
  const { title, paras } = parseImport(raw, f.name.replace(/\.[^.]+$/, ''))
  if (!paras.length) return null
  return newNote({ title, paras, source: { kind: 'file', label: f.name, detail: /\.md/i.test(f.name) ? 'Markdown' : 'Textdatei' } })
}

export function Toasts() {
  const { toasts, dismissToast } = useStore()
  return (
    <div className="toasts" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} className={`toast tone-${t.tone ?? 'none'}`} layout initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.97 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
            <span className="toast-dot" />
            <span>{t.text}</span>
            {t.undo && (
              <button
                onClick={() => {
                  t.undo!()
                  dismissToast(t.id)
                }}
              >
                Rückgängig
              </button>
            )}
            {t.action && (
              <button
                onClick={() => {
                  t.action!.fn()
                  dismissToast(t.id)
                }}
              >
                {t.action.label}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function Flights() {
  const { flights } = useStore()
  return (
    <div className="flights" aria-hidden>
      {flights.map((f) => {
        const t = document.querySelector(f.to)?.getBoundingClientRect()
        if (!t) return null
        const sx = f.from.left + f.from.width / 2
        const sy = f.from.top + f.from.height / 2
        const tx = t.left + 24
        const ty = t.top + t.height / 2
        return (
          <motion.span
            key={f.id}
            className={`flight tone-${f.tone}`}
            initial={{ x: sx - 40, y: sy - 14, width: 80, height: 28, opacity: 0.95, borderRadius: 10 }}
            animate={{ x: [sx - 40, (sx + tx) / 2 - 20, tx - 6], y: [sy - 14, Math.min(sy, ty) - 80, ty - 6], width: [80, 40, 12], height: [28, 20, 12], opacity: [0.95, 1, 0.3], borderRadius: 999 }}
            transition={{ duration: 0.6, ease: [0.5, 0, 0.3, 1] }}
          />
        )
      })}
    </div>
  )
}

export function DropOverlay() {
  const s = useStore()
  const [over, setOver] = useState(false)
  useEffect(() => {
    let depth = 0
    const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files')
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return
      depth++
      setOver(true)
    }
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return
      depth = Math.max(0, depth - 1)
      if (!depth) setOver(false)
    }
    const overH = (e: DragEvent) => hasFiles(e) && e.preventDefault()
    const drop = async (e: DragEvent) => {
      if (!hasFiles(e)) return
      e.preventDefault()
      depth = 0
      setOver(false)
      const files = [...(e.dataTransfer?.files ?? [])]
      let ok = 0
      for (const f of files) {
        const n = await noteFromFile(f)
        if (n) {
          s.addNote(n)
          ok++
        }
      }
      if (ok) {
        s.fly(new DOMRect(e.clientX - 40, e.clientY - 14, 80, 28), '[data-nav="inbox"]', 'capture')
        s.toast(ok === 1 ? '1 Notiz importiert und in die Inbox gelegt.' : `${ok} Notizen importiert und in die Inbox gelegt.`, { tone: 'capture', action: { label: 'Zur Inbox', fn: () => s.go({ view: 'inbox' }) } })
      } else s.toast('Diese Datei lässt sich nicht importieren. Unterstützt werden .md und .txt.')
    }
    window.addEventListener('dragenter', enter)
    window.addEventListener('dragleave', leave)
    window.addEventListener('dragover', overH)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragenter', enter)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('dragover', overH)
      window.removeEventListener('drop', drop)
    }
  }, [s])
  return (
    <AnimatePresence>
      {over && (
        <motion.div className="drop-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="drop-box" initial={{ scale: 0.94 }} animate={{ scale: 1 }}>
            <IUpload size={28} />
            <b>Loslassen zum Importieren</b>
            <span>Markdown oder Text. Die Notiz landet in der Inbox, **fett** bleibt fett.</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type Kind = 'text' | 'link' | 'file'
export function CaptureModal() {
  const s = useStore()
  const [kind, setKind] = useState<Kind>('text')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [url, setUrl] = useState('')
  const [file, setFile] = useState<{ name: string; note: Note } | null>(null)
  const [err, setErr] = useState('')
  const panelRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const open = !!s.captureOpen

  useEffect(() => {
    if (open) {
      setKind('text')
      setTitle('')
      setBody('')
      setUrl('')
      setFile(null)
      setErr('')
    }
  }, [open])

  const close = () => s.setCaptureOpen(false)
  const canSave = kind === 'text' ? !!(title.trim() || body.trim()) : kind === 'link' ? /^https?:\/\/\S+\.\S+/.test(url.trim()) : !!file

  const save = () => {
    if (!canSave) {
      setErr(kind === 'link' ? 'Gib eine vollständige Adresse ein, beginnend mit https://' : kind === 'file' ? 'Wähle zuerst eine Datei.' : 'Schreib zuerst etwas.')
      return
    }
    let n: Note
    if (kind === 'file') n = file!.note
    else if (kind === 'link') {
      const u = new URL(url.trim())
      const host = u.hostname.replace('www.', '')
      n = newNote({ title: title.trim() || host + u.pathname.replace(/\/$/, ''), paras: plainToParas(body.trim() || url.trim()), source: { kind: 'web', label: host, detail: 'Web-Link' } })
    } else {
      const t = title.trim() || body.trim().split('\n')[0].slice(0, 80)
      n = newNote({ title: t, paras: plainToParas(body.trim() || t), source: { kind: 'text', label: 'Eigene Notiz' } })
    }
    if (panelRef.current) s.fly(panelRef.current.getBoundingClientRect(), '[data-nav="inbox"]', 'capture')
    s.addNote(n)
    close()
    s.toast('In der Inbox gespeichert.', { tone: 'capture', action: { label: 'Öffnen', fn: () => s.go({ view: 'note', id: n.id, tab: 'capture' }) } })
  }

  const pickFile = async (f?: File) => {
    if (!f) return
    const n = await noteFromFile(f)
    if (!n) return setErr('Diese Datei lässt sich nicht importieren. Unterstützt werden .md und .txt.')
    setErr('')
    setFile({ name: f.name, note: n })
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <motion.div
            ref={panelRef}
            className="modal capture-modal"
            role="dialog"
            aria-modal
            aria-label="Neue Notiz"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save()
            }}
          >
            <div className="modal-head">
              <div className="kind-tabs" role="tablist">
                {(
                  [
                    ['text', 'Text', <IText size={15} key="t" />],
                    ['link', 'Web-Link', <ILink size={15} key="l" />],
                    ['file', 'Datei importieren', <IFile size={15} key="f" />],
                  ] as [Kind, string, React.ReactNode][]
                ).map(([k, l, ic]) => (
                  <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => { setKind(k); setErr('') }}>
                    {kind === k && <motion.span layoutId="kind-bg" className="kind-bg" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                    {ic}
                    <span>{l}</span>
                  </button>
                ))}
              </div>
              <button className="icon-btn" onClick={close} aria-label="Schließen">
                <IX />
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={kind} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                {kind === 'link' && <input autoFocus className="cap-url" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Adresse" />}
                {kind === 'file' ? (
                  <button
                    className={`file-drop ${file ? 'has' : ''}`}
                    onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      pickFile(e.dataTransfer.files[0])
                    }}
                  >
                    {file ? (
                      <>
                        <IFile size={22} />
                        <b>{file.note.title}</b>
                        <span>
                          {file.name}, {file.note.paras.length} Absätze
                          {file.note.paras.some((p) => p.segs.some((x) => x.b)) ? ', Fettes wird übernommen' : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <IUpload size={22} />
                        <b>Datei auswählen oder hierher ziehen</b>
                        <span>Markdown (.md) oder Text (.txt). Die erste Überschrift wird zum Titel.</span>
                      </>
                    )}
                  </button>
                ) : (
                  <>
                    <input autoFocus={kind === 'text'} className="cap-title" placeholder="Titel" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Titel" />
                    <textarea
                      className="cap-body"
                      placeholder={kind === 'link' ? 'Was ist daran interessant? (optional)' : 'Schreib los oder füge etwas ein …'}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      rows={6}
                      aria-label="Inhalt"
                    />
                  </>
                )}
              </motion.div>
            </AnimatePresence>
            <input ref={fileRef} type="file" accept=".md,.markdown,.txt,text/plain,text/markdown" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
            <AnimatePresence>
              {err && (
                <motion.p className="form-err" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  {err}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="modal-foot">
              <span className="foot-hint">
                <IInbox size={15} /> Landet in der Inbox. Einordnen kannst du später.
              </span>
              <button className={`btn-capture ${canSave ? '' : 'idle'}`} onClick={save}>
                Erfassen <kbd>Strg ↵</kbd>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const hl = (t: string, q: string) => {
  const i = q.trim() ? t.toLowerCase().indexOf(q.trim().toLowerCase()) : -1
  return i < 0 ? t : (
    <>
      {t.slice(0, i)}
      <mark>{t.slice(i, i + q.trim().length)}</mark>
      {t.slice(i + q.trim().length)}
    </>
  )
}
type Item = { id: string; label: string; sub?: string; icon: React.ReactNode; run: () => void; group: string }
export function CommandPalette() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const open = s.paletteOpen
  const close = () => s.setPaletteOpen(false)
  useEffect(() => {
    if (open) {
      setQ('')
      setI(0)
    }
  }, [open])

  const items = useMemo<Item[]>(() => {
    const ql = q.toLowerCase().trim()
    const acts: Item[] = [
      { id: 'a-new', label: 'Neue Notiz', icon: <IPlus size={16} />, run: () => s.setCaptureOpen({}), group: 'Aktionen' },
      { id: 'a-import', label: 'Datei importieren', icon: <IUpload size={16} />, run: () => s.setCaptureOpen({}), group: 'Aktionen' },
      { id: 'a-inbox', label: 'Inbox einordnen', icon: <IInbox size={16} />, run: () => s.go({ view: 'inbox' }), group: 'Aktionen' },
    ]
    const places: Item[] = s.containers.map((c) => ({ id: c.id, label: c.name, sub: paraLabel[c.para], icon: <ParaDot para={c.para} size={14} />, run: () => s.go({ view: 'container', id: c.id }), group: 'Orte' }))
    const notes: Item[] = s.notes.map((n) => {
      const body = n.paras.map(paraText).join(' ')
      const idx = ql ? body.toLowerCase().indexOf(ql) : -1
      const sub = idx >= 0 ? '… ' + body.slice(Math.max(0, idx - 30), idx + 60) + ' …' : s.containers.find((c) => c.id === n.containerId)?.name ?? 'Inbox'
      return { id: n.id, label: n.title, sub, icon: sourceIcon(n.source.kind, 15), run: () => s.go({ view: 'note', id: n.id, from: n.containerId }), group: 'Notizen' }
    })
    const match = (it: Item, extra = '') => !ql || (it.label + ' ' + extra).toLowerCase().includes(ql)
    return [
      ...notes.sort((x, y) => Number(y.label.toLowerCase().includes(ql)) - Number(x.label.toLowerCase().includes(ql))).filter((it) => match(it, s.notes.find((n) => n.id === it.id)!.paras.map(paraText).join(' ') + ' ' + s.notes.find((n) => n.id === it.id)!.tags.join(' '))).slice(0, ql ? 8 : 5),
      ...places.filter((it) => match(it)).slice(0, 4),
      ...acts.filter((it) => match(it)),
    ]
  }, [q, s])

  useEffect(() => setI(0), [q])
  const run = (it?: Item) => {
    if (!it) return
    close()
    setTimeout(it.run, 10)
  }
  let lastGroup = ''

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-scrim top" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <motion.div className="modal palette" role="dialog" aria-modal aria-label="Suchen" initial={{ opacity: 0, y: -12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ type: 'spring', stiffness: 450, damping: 34 }}>
            <div className="pal-input">
              <ISearch size={18} />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Notizen, Orte oder Aktionen"
                aria-label="Suchen"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault()
                    setI((x) => Math.min(items.length - 1, x + 1))
                  }
                  if (e.key === 'ArrowUp') {
                    e.preventDefault()
                    setI((x) => Math.max(0, x - 1))
                  }
                  if (e.key === 'Enter') run(items[i])
                  if (e.key === 'Escape') close()
                }}
              />
              <kbd>Esc</kbd>
            </div>
            <ul className="pal-list" role="listbox">
              {items.map((it, k) => {
                const head = it.group !== lastGroup ? it.group : null
                lastGroup = it.group
                return (
                  <li key={it.id} role="option" aria-selected={k === i}>
                    {head && <p className="pal-group">{head}</p>}
                    <button className={k === i ? 'on' : ''} onMouseEnter={() => setI(k)} onClick={() => run(it)}>
                      {k === i && <motion.span layoutId="pal-on" className="pal-bg" transition={{ type: 'spring', stiffness: 600, damping: 40 }} />}
                      <span className="pal-ic">{it.icon}</span>
                      <span className="pal-text">
                        <b>{it.label}</b>
                        {it.sub && <small>{hl(it.sub, q)}</small>}
                      </span>
                    </button>
                  </li>
                )
              })}
              {!items.length && <li className="empty-hint pad">Nichts gefunden für „{q}“.</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
