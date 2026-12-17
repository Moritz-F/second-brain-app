import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Note } from '../data/seed'
import { applySpans, inspect, mergeParas, paraText, remapEdit, splitPara, stats, uid, type Para, type Span } from '../lib/text'
import { daysSince, fmtDate, paraLabel, useContainer, useStore, type CodeTab } from '../store'
import { IChevron, IDoc, IMore, IStar, ITrash, IUndo, ParaDot, sourceIcon } from './Icons'
import { CapturePanel, ExpressPanel, OrganizePanel } from './Panels'
import { DistillPanel } from './DistillPanel'

export type ViewMode = 'full' | 'bold' | 'marked'
type Fresh = { spans: Span[]; kind: 'b' | 'm'; t: number } | null

export const codeMeta: Record<CodeTab, { name: string; key: string }> = {
  capture: { name: 'Capture', key: '1' },
  organize: { name: 'Organize', key: '2' },
  distill: { name: 'Distill', key: '3' },
  express: { name: 'Express', key: '4' },
}

export function LevelBars({ level, label = true }: { level: number; label?: boolean }) {
  return (
    <span className="level-bars" aria-label={`Verdichtet bis Ebene ${level}`}>
      <span className="bars" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <motion.i key={i} className={i <= level ? 'on' : ''} initial={false} animate={{ scaleY: i <= level ? 1 : 0.55 }} transition={{ type: 'spring', stiffness: 500, damping: 20, delay: i * 0.03 }} />
        ))}
      </span>
      {label && <span>{level === 1 ? 'Erfasst' : `Verdichtet bis Ebene ${level}`}</span>}
    </span>
  )
}

function CodeBar({ note, tab, setTab }: { note: Note; tab: CodeTab; setTab: (t: CodeTab) => void }) {
  const c = useContainer(note.containerId)
  const status: Record<CodeTab, string> = {
    capture: note.source.label,
    organize: c ? c.name : note.para === 'inbox' ? 'Inbox' : paraLabel[note.para],
    distill: note.level === 1 ? 'Ebene 1' : `Ebene ${note.level}`,
    express: note.usedIn.length ? `${note.usedIn.length} ${note.usedIn.length === 1 ? 'Entwurf' : 'Entwürfe'}` : 'nicht verwendet',
  }
  return (
    <div className="codebar" role="tablist" aria-label="CODE-Bereiche dieser Notiz">
      {(Object.keys(codeMeta) as CodeTab[]).map((k) => {
        const on = tab === k
        const empty = k === 'express' && !note.usedIn.length
        return (
          <button key={k} role="tab" aria-selected={on} className={`code-tab ${k} ${on ? 'on' : ''}`} onClick={() => setTab(k)} title={`${codeMeta[k].name} (${codeMeta[k].key})`}>
            {on && <motion.span layoutId="code-active" className="code-bg" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
            <span className={`code-dot ${empty ? 'empty' : ''}`}>
              {k === 'distill' && (
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.b key={note.level} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}>
                    {note.level}
                  </motion.b>
                </AnimatePresence>
              )}
            </span>
            <span className="code-name" lang="en">
              {codeMeta[k].name}
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={status[k]} className="code-state" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                {status[k]}
              </motion.span>
            </AnimatePresence>
          </button>
        )
      })}
    </div>
  )
}

/** Notiztext mit Segmenten, Spur (Richtung B) und Ansichtsmodi */
type EditApi = {
  editable: boolean
  onKeyDown: (e: React.KeyboardEvent<HTMLParagraphElement>, p: Para, idx: number) => void
  onBlur: (e: React.FocusEvent<HTMLParagraphElement>, p: Para) => void
}
const segKey = (p: Para) => p.id + ':' + p.segs.map((s) => (s.b ? 'b' : '') + (s.m ? 'm' : '') + s.t).join('|')

function NoteBody({ paras, view, fresh, spur, edit }: { paras: Para[]; view: ViewMode; fresh: Fresh; spur: boolean; edit: EditApi }) {
  let lastShown = true
  return (
    <div className={`note-body view-${view}`} data-body>
      {paras.map((p, idx) => {
        const hasM = p.segs.some((s) => s.m)
        const hasB = p.segs.some((s) => s.b)
        const hidden = view === 'marked' && !hasM
        const showGap = view === 'marked' && hidden && lastShown
        lastShown = !hidden
        let off = 0
        const total = paraText(p).length || 1
        return (
          <div key={p.id} className="para-wrap">
            <AnimatePresence initial={false}>
              {showGap && (
                <motion.div className="ellipsis" aria-hidden initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 36 }} exit={{ opacity: 0, height: 0 }}>
                  ···
                </motion.div>
              )}
            </AnimatePresence>
            <motion.div initial={false} animate={{ height: hidden ? 0 : 'auto', opacity: hidden ? 0 : 1 }} transition={{ duration: 0.38, ease: [0.3, 0.7, 0.2, 1] }} style={{ overflow: hidden ? 'hidden' : 'visible' }}>
              <div className="para-inner">
                {spur && (
                  <span className="spur" aria-hidden>
                    {p.segs.map((s, i) => (
                      <i key={i} className={s.m ? 'm' : s.b ? 'b' : ''} style={{ flexGrow: s.t.length / total }} />
                    ))}
                  </span>
                )}
                <p
                  key={segKey(p)}
                  data-pid={p.id}
                  className={`${hasB ? 'has-b' : ''} ${paraText(p) ? '' : 'is-empty'}`}
                  contentEditable={edit.editable}
                  suppressContentEditableWarning
                  spellCheck={false}
                  onKeyDown={(e) => edit.onKeyDown(e, p, idx)}
                  onBlur={(e) => edit.onBlur(e, p)}
                >
                  {p.segs.map((s, i) => {
                    const start = off
                    off += s.t.length
                    const isFresh =
                      fresh &&
                      fresh.spans.some((f) => f.pid === p.id && f.start < off && f.end > start) &&
                      ((fresh.kind === 'b' && s.b) || (fresh.kind === 'm' && s.m))
                    const cls = [s.b ? 'b' : '', s.m ? 'm' : '', isFresh ? `fresh-${fresh!.kind}` : ''].join(' ').trim()
                    return s.b ? (
                      <strong key={`${i}-${fresh?.t ?? 0}`} className={cls}>
                        {s.t}
                      </strong>
                    ) : (
                      <span key={i}>{s.t}</span>
                    )
                  })}
                </p>
              </div>
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}

function caretOffset(el: HTMLElement) {
  const sel = window.getSelection()
  if (!sel || !sel.rangeCount) return 0
  const r = sel.getRangeAt(0)
  const pre = document.createRange()
  pre.selectNodeContents(el)
  pre.setEnd(r.startContainer, r.startOffset)
  return pre.toString().length
}
function placeCaret(el: HTMLElement, at: number) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let left = at
  let node: Node | null
  const r = document.createRange()
  while ((node = walker.nextNode())) {
    const len = node.textContent?.length ?? 0
    if (left <= len) {
      r.setStart(node, left)
      r.collapse(true)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(r)
      return
    }
    left -= len
  }
  r.selectNodeContents(el)
  r.collapse(false)
  window.getSelection()?.removeAllRanges()
  window.getSelection()?.addRange(r)
}

function getSpans(root: HTMLElement): { spans: Span[]; rect: DOMRect } | null {
  const sel = window.getSelection()
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null
  const range = sel.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return null
  const spans: Span[] = []
  root.querySelectorAll<HTMLParagraphElement>('p[data-pid]').forEach((p) => {
    if (!range.intersectsNode(p)) return
    const len = (p.textContent ?? '').length
    const r = document.createRange()
    r.selectNodeContents(p)
    let start = 0
    let end = len
    if (p.contains(range.startContainer)) {
      r.setEnd(range.startContainer, range.startOffset)
      start = r.toString().length
    }
    if (p.contains(range.endContainer)) {
      const r2 = document.createRange()
      r2.selectNodeContents(p)
      r2.setEnd(range.endContainer, range.endOffset)
      end = r2.toString().length
    }
    if (end > start) spans.push({ pid: p.dataset.pid!, start, end })
  })
  if (!spans.length) return null
  return { spans, rect: range.getBoundingClientRect() }
}

export function NoteView({ id, initialTab, from, initialLayer }: { id: string; initialTab?: CodeTab; from?: string; initialLayer?: 2 | 3 | 4 }) {
  const s = useStore()
  const note = s.notes.find((n) => n.id === id)
  const container = useContainer(note?.containerId)
  const fromC = useContainer(from)
  const [tab, setTab] = useState<CodeTab>(initialTab ?? 'distill')
  const [layer, setLayer] = useState<2 | 3 | 4 | null>(initialLayer ?? null)
  const [view, setView] = useState<ViewMode>('full')
  const [fresh, setFresh] = useState<Fresh>(null)
  const [sel, setSel] = useState<{ spans: Span[]; x: number; y: number } | null>(null)
  const [history, setHistory] = useState<Para[][]>([])
  const [nudgeHidden, setNudgeHidden] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)
  const colRef = useRef<HTMLDivElement>(null)
  const summaryRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setTab(initialTab ?? 'distill')
    setLayer(initialLayer ?? null)
    setView('full')
    setHistory([])
    setNudgeHidden(false)
  }, [id, initialTab, initialLayer])

  const st = useMemo(() => (note ? stats(note.paras) : null), [note])

  const showNudge =
    !!note && !!fromC && fromC.para === 'projects' && note.containerId === fromC.id && note.level < 4 && note.level > 1 && daysSince(note.lastDistilledAt) >= 7 && !note.nudgeDismissed && !nudgeHidden && layer === null

  const commitParas = useCallback(
    (next: Para[], kind: 'b' | 'm' | null, spans: Span[]) => {
      if (!note) return
      setHistory((h) => [...h.slice(-30), note.paras])
      s.updateNote(note.id, () => ({ paras: next }))
      if (kind) setFresh({ spans, kind, t: Date.now() })
    },
    [note, s],
  )

  const doOp = useCallback(
    (op: 'bold' | 'unbold' | 'mark' | 'unmark', spans: Span[]) => {
      if (!note) return
      commitParas(applySpans(note.paras, spans, op), op === 'bold' ? 'b' : op === 'mark' ? 'm' : null, spans)
      window.getSelection()?.removeAllRanges()
      setSel(null)
    },
    [note, commitParas],
  )

  const [menu, setMenu] = useState(false)
  const [scan, setScan] = useState(0)
  const prevLevel = useRef(note?.level ?? 0)
  useEffect(() => {
    if (!note) return
    if (note.level > prevLevel.current) setScan(Date.now())
    prevLevel.current = note.level
  }, [note?.level])
  const toTrash = () => {
    if (!note) return
    const el = document.querySelector('.note-title')
    if (el) s.fly(el.getBoundingClientRect(), '[data-nav="trash"]', 'trash')
    const before = s.trashNote(note.id)
    s.toast(`„${note.title.split(':')[0]}“ liegt im Papierkorb.`, { undo: () => s.restore(before) })
    s.go(container ? { view: 'container', id: container.id } : { view: 'inbox' })
  }
  const noteRef = useRef(note)
  noteRef.current = note
  const [focusReq, setFocusReq] = useState<{ pid: string; at: number } | null>(null)
  const editable = !(tab === 'distill' && (layer === 2 || layer === 3)) && view === 'full'
  useEffect(() => {
    if (!focusReq) return
    const el = document.querySelector<HTMLElement>(`p[data-pid="${focusReq.pid}"]`)
    if (!el) return
    el.focus()
    placeCaret(el, focusReq.at)
    setFocusReq(null)
  })
  const editApi: EditApi = {
    editable,
    onBlur: (e, p) => {
      if (!note) return
      const txt = e.currentTarget.textContent ?? ''
      const latest = noteRef.current
      const curP = latest?.paras.find((x) => x.id === p.id)
      if (!latest || !curP || txt === paraText(curP)) return
      const cur = latest.paras
      const next = txt.trim() || cur.length === 1 ? cur.map((x) => (x.id === p.id ? remapEdit(x, txt) : x)) : cur.filter((x) => x.id !== p.id)
      setHistory((h) => [...h.slice(-30), cur])
      s.updateNote(latest.id, () => ({ paras: next }))
    },
    onKeyDown: (e, p, idx) => {
      if (!note) return
      const el = e.currentTarget
      if (e.key === 'Escape') {
        el.blur()
        return
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        const at = caretOffset(el)
        const edited = remapEdit(p, el.textContent ?? '')
        const [a, b] = splitPara(edited, at)
        commitParas(note.paras.flatMap((x) => (x.id === p.id ? [a, b] : [x])), null, [])
        setFocusReq({ pid: b.id, at: 0 })
        return
      }
      if (e.key === 'Backspace' && idx > 0 && caretOffset(el) === 0 && window.getSelection()?.isCollapsed) {
        e.preventDefault()
        const prev = note.paras[idx - 1]
        const edited = remapEdit(p, el.textContent ?? '')
        const merged = mergeParas(prev, edited)
        commitParas(note.paras.filter((x) => x.id !== p.id).map((x) => (x.id === prev.id ? merged : x)), null, [])
        setFocusReq({ pid: prev.id, at: paraText(prev).length })
        return
      }
      if ((e.ctrlKey || e.metaKey) && ['b', 'i', 'u'].includes(e.key.toLowerCase())) e.preventDefault()
    },
  }

  const undo = useCallback(() => {
    if (!note || !history.length) return
    const prev = history[history.length - 1]
    setHistory((h) => h.slice(0, -1))
    s.updateNote(note.id, () => ({ paras: prev }))
    setSel(null)
  }, [history, note, s])

  const readSel = useCallback(() => {
    if (!bodyRef.current || !colRef.current) return
    if (tab !== 'distill' || (layer !== 2 && layer !== 3)) return setSel(null)
    const r = getSpans(bodyRef.current)
    if (!r) return setSel(null)
    const c = colRef.current.getBoundingClientRect()
    setSel({ spans: r.spans, x: r.rect.left - c.left + r.rect.width / 2, y: r.rect.top - c.top })
  }, [tab, layer])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'z' && !typing && history.length) {
        e.preventDefault()
        undo()
        return
      }
      if (mod && e.key.toLowerCase() === 'b' && sel && layer === 2) {
        e.preventDefault()
        doOp(inspect(note!.paras, sel.spans).allBold ? 'unbold' : 'bold', sel.spans)
        return
      }
      if (mod && e.shiftKey && e.key.toLowerCase() === 'h' && sel && layer === 3) {
        e.preventDefault()
        doOp(inspect(note!.paras, sel.spans).allMarked ? 'unmark' : 'mark', sel.spans)
        return
      }
      if (typing || mod || e.altKey) return
      if (e.key === 'Delete') {
        toTrash()
        return
      }
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= 4) setTab((['capture', 'organize', 'distill', 'express'] as CodeTab[])[n - 1])
      if (e.key === 'Escape') {
        if (sel) {
          window.getSelection()?.removeAllRanges()
          setSel(null)
        } else if (layer) setLayer(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sel, layer, doOp, undo, history.length, note])

  useEffect(() => {
    if (tab !== 'distill') setSel(null)
  }, [tab])

  useLayoutEffect(() => {
    if (layer === 4) setTimeout(() => summaryRef.current?.focus({ preventScroll: true }), 260)
    if (layer === 3 && view === 'full') setView('bold')
    if (layer === 2 && view !== 'full') setView('full')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layer])

  if (!note || !st) return <div className="empty-state">Diese Notiz gibt es nicht mehr.</div>

  const selInfo = sel ? inspect(note.paras, sel.spans) : null
  const showSummary = note.level >= 4 || layer === 4 || !!note.summary || (tab === 'distill' && layer !== null)
  const projectName = (container?.para === 'projects' && container.name) || null

  const startLayer = (l: 2 | 3 | 4) => {
    setTab('distill')
    setLayer(l)
  }

  return (
    <div className="note-screen">
      <header className="topbar">
        <nav className="crumbs" aria-label="Pfad">
          {container ? (
            <>
              <button onClick={() => s.go({ view: 'para', para: container.para })}>
                <ParaDot para={container.para} size={13} /> {paraLabel[container.para]}
              </button>
              <IChevron size={14} />
              <button onClick={() => s.go({ view: 'container', id: container.id })}>{container.name}</button>
            </>
          ) : (
            <button onClick={() => s.go({ view: 'inbox' })}>Inbox</button>
          )}
          <IChevron size={14} />
          <span className="crumb-current">{note.title.split(':')[0]}</span>
        </nav>
        <LayoutGroup id="codebar">
          <CodeBar note={note} tab={tab} setTab={setTab} />
        </LayoutGroup>
        <div className="top-actions">
          <motion.button
            className={`icon-btn ${note.favorite ? 'fav' : ''}`}
            aria-pressed={note.favorite}
            aria-label="Favorit"
            whileTap={{ scale: 0.8 }}
            onClick={() => {
              s.updateNote(note.id, (n) => ({ favorite: !n.favorite }))
              s.toast(note.favorite ? 'Aus Favoriten entfernt.' : 'Zu Favoriten hinzugefügt.')
            }}
          >
            <IStar filled={note.favorite} />
          </motion.button>
          <div className="more-wrap">
            <button className="icon-btn" aria-label="Weitere Aktionen" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
              <IMore />
            </button>
            <AnimatePresence>
              {menu && (
                <>
                  <div className="scrim-clear" onClick={() => setMenu(false)} />
                  <motion.div className="popover more-menu" role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.14 }}>
                    <button role="menuitem" onClick={() => { setMenu(false); setTab('organize') }}>
                      <ParaDot para={note.para === 'inbox' ? 'resources' : note.para} size={15} /> Verschieben …
                    </button>
                    <button role="menuitem" onClick={() => { setMenu(false); setTab('express') }}>
                      <IDoc size={15} /> In Entwurf einfügen …
                    </button>
                    <hr />
                    <button role="menuitem" className="danger" onClick={() => { setMenu(false); toTrash() }}>
                      <ITrash size={15} /> In den Papierkorb <kbd>Entf</kbd>
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <div className="note-layout">
        <div className="note-col" ref={colRef} onMouseUp={() => setTimeout(readSel, 0)} onKeyUp={(e) => e.shiftKey && readSel()}>
          <AnimatePresence>
            {showNudge && (
              <motion.aside className="nudge" initial={{ opacity: 0, y: -8, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -8, height: 0, marginBottom: 0 }} transition={{ duration: 0.3 }}>
                <div className="nudge-inner">
                  <LevelBars level={note.level} label={false} />
                  <p>
                    Du öffnest diese Notiz in <b>{fromC!.name}</b>. Bisher ist sie bis Ebene {note.level} verdichtet, zuletzt am {fmtDate(note.lastDistilledAt, false)}.{' '}
                    {note.level === 2 ? 'Ein guter Moment, das Beste vom Fetten zu markieren.' : 'Ein guter Moment, den Kern in eigenen Worten festzuhalten.'}
                  </p>
                  <div className="nudge-actions">
                    <button className="btn-distill" onClick={() => startLayer((note.level + 1) as 3 | 4)}>
                      Mit Ebene {note.level + 1} beginnen
                    </button>
                    <button
                      className="btn-quiet"
                      onClick={() => {
                        setNudgeHidden(true)
                        s.updateNote(note.id, () => ({ nudgeDismissed: true }))
                      }}
                    >
                      Nur lesen
                    </button>
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          <div className="meta-row">
            <div className="meta">
              <span className="meta-item">
                {sourceIcon(note.source.kind)} {note.source.label}
              </span>
              <span className="meta-item">Erfasst am {fmtDate(note.createdAt)}</span>
              <span className="meta-item">{Math.max(1, Math.round(st.words / 180)) === 1 ? '1 Minute' : `${Math.round(st.words / 180)} Minuten`} Lesezeit</span>
              <span className="meta-item">
                <LevelBars level={note.level} />
              </span>
            </div>
            <AnimatePresence>
              {tab === 'distill' && st.hasBold && (
                <motion.div className="seg-toggle" role="radiogroup" aria-label="Ansicht" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }}>
                  {(
                    [
                      ['full', 'Volltext'],
                      ['bold', 'Fett'],
                      ['marked', 'Nur Markiertes'],
                    ] as [ViewMode, string][]
                  ).map(([k, l]) => (
                    <button key={k} role="radio" aria-checked={view === k} className={view === k ? 'on' : ''} disabled={k === 'marked' && !st.hasMark} onClick={() => setView(k)}>
                      {view === k && <motion.span layoutId="seg-on" className="seg-bg" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                      <span>{l}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <textarea
            className="note-title"
            value={note.title}
            rows={1}
            aria-label="Titel"
            onChange={(e) => s.updateNote(note.id, () => ({ title: e.target.value.replace(/\n/g, '') }))}
            ref={(el) => {
              if (el) {
                el.style.height = '0'
                el.style.height = el.scrollHeight + 'px'
              }
            }}
          />

          <div className="chips">
            {container && (
              <button className="chip chip-place" onClick={() => setTab('organize')}>
                <ParaDot para={container.para} size={13} /> {container.name}
              </button>
            )}
            {note.tags.map((t) => (
              <span key={t} className="chip">
                #{t}
              </span>
            ))}
            <button className="chip chip-add" onClick={() => setTab('organize')}>
              + Tag
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showSummary && (
              <motion.section
                className={`summary ${layer === 4 ? 'editing' : ''} ${note.summary ? 'filled' : 'empty'}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.32, ease: [0.3, 0.7, 0.2, 1] }}
              >
                <div className="summary-in">
                  <div className="summary-head">
                    <span>{layer === 4 || note.summary ? 'Kernaussage in deinen Worten' : 'Kernaussage'}</span>
                    <span className="tnum">{layer === 4 ? `${note.summary.length} von 280 Zeichen` : note.summary ? '' : 'entsteht in Ebene 4'}</span>
                  </div>
                  {layer === 4 ? (
                    <textarea
                      ref={summaryRef}
                      className="summary-input"
                      value={note.summary}
                      maxLength={280}
                      placeholder={projectName ? `Was heißt das für ${projectName}?` : 'Was ist der Kern, in zwei, drei Sätzen?'}
                      onChange={(e) => s.updateNote(note.id, () => ({ summary: e.target.value }))}
                      rows={3}
                    />
                  ) : note.summary ? (
                    <p className="summary-text">{note.summary}</p>
                  ) : null}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          <div ref={bodyRef} data-scan={scan} className={`body-wrap ${tab === 'distill' && layer === 2 ? 'mode-bold' : ''} ${tab === 'distill' && layer === 3 ? 'mode-mark' : ''}`}>
            <AnimatePresence>
              {scan > 0 && (
                <motion.span key={scan} className="layer-scan" initial={{ top: -120, opacity: 1 }} animate={{ top: '100%', opacity: [1, 1, 0] }} transition={{ duration: 0.9, ease: [0.55, 0, 0.3, 1] }} onAnimationComplete={() => setScan(0)} />
              )}
            </AnimatePresence>
            <NoteBody paras={note.paras} view={view} fresh={fresh} spur={s.identity === 'b'} edit={editApi} />
          </div>

          <AnimatePresence>
            {sel && selInfo && (
              <motion.div
                className="float-bar"
                style={{ left: sel.x, top: sel.y }}
                initial={{ opacity: 0, y: 6, scale: 0.96, x: '-50%' }}
                animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                exit={{ opacity: 0, y: 4, scale: 0.97, x: '-50%' }}
                transition={{ duration: 0.14 }}
                onMouseDown={(e) => e.preventDefault()}
              >
                {layer === 2 &&
                  (selInfo.allBold ? (
                    <button onClick={() => doOp('unbold', sel.spans)}>
                      <b>B</b> Fett entfernen <kbd>Strg B</kbd>
                    </button>
                  ) : (
                    <button onClick={() => doOp('bold', sel.spans)}>
                      <b>B</b> Fett <kbd>Strg B</kbd>
                    </button>
                  ))}
                {layer === 3 &&
                  (selInfo.bold === 0 ? (
                    <span className="fb-hint">Nur fett Gesetztes lässt sich markieren</span>
                  ) : selInfo.allMarked ? (
                    <button onClick={() => doOp('unmark', sel.spans)}>
                      <span className="mk-swatch" /> Markierung entfernen
                    </button>
                  ) : (
                    <button onClick={() => doOp('mark', sel.spans)}>
                      <span className="mk-swatch" /> Markieren <kbd>Strg ⇧ H</kbd>
                    </button>
                  ))}
                {history.length > 0 && (
                  <button className="fb-undo" onClick={undo} aria-label="Rückgängig">
                    <IUndo size={15} />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          <div
            className={`note-end ${editable ? 'can-add' : ''}`}
            onClick={() => {
              if (!editable) return
              const last = note.paras[note.paras.length - 1]
              if (last && !paraText(last).trim()) return setFocusReq({ pid: last.id, at: 0 })
              const np: Para = { id: uid('p'), segs: [] }
              commitParas([...note.paras, np], null, [])
              setFocusReq({ pid: np.id, at: 0 })
            }}
          >
            {editable && <span>Klicken, um weiterzuschreiben</span>}
          </div>
        </div>

        <div className={`panel-col tone-${tab}`}>
          <AnimatePresence initial={false}>
            <motion.span key={'w' + tab} className="tone-wash" initial={{ opacity: 0.9, scale: 0.6 }} animate={{ opacity: 0, scale: 1.4 }} transition={{ duration: 0.9, ease: 'easeOut' }} style={{ transformOrigin: '0 0' }} />
          </AnimatePresence>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              className={`panel panel-${tab}`}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: [0.3, 0.7, 0.2, 1] }}
            >
              {tab === 'capture' && <CapturePanel note={note} />}
              {tab === 'organize' && <OrganizePanel note={note} />}
              {tab === 'distill' && (
                <DistillPanel note={note} stats={st} layer={layer} setLayer={setLayer} projectName={projectName} nudgeShown={showNudge} canUndo={history.length > 0} undo={undo} />
              )}
              {tab === 'express' && <ExpressPanel note={note} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
