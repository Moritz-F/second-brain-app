import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as seed from './data/seed'
import type { Container, Draft, Note, ParaKey } from './data/seed'
import { uid } from './lib/text'

export type CodeTab = 'capture' | 'organize' | 'distill' | 'express'
export type Route =
  | { view: 'home' }
  | { view: 'inbox' }
  | { view: 'favorites' }
  | { view: 'trash' }
  | { view: 'method'; focus?: 'code' | 'para' }
  | { view: 'para'; para: Exclude<ParaKey, 'inbox'> }
  | { view: 'container'; id: string }
  | { view: 'note'; id: string; tab?: CodeTab; from?: string; layer?: 2 | 3 | 4 }

export type Identity = 'basis' | 'a' | 'b' | 'c'
export type Theme = 'light' | 'dark'
const urlTheme = (): Theme | null => {
  const t = new URLSearchParams(location.search).get('theme')
  return t === 'dark' || t === 'light' ? t : null
}
export type TrashItem = { note: Note; deletedAt: string }
type Data = { notes: Note[]; containers: Container[]; drafts: Draft[]; trash: TrashItem[] }
type Toast = { id: string; text: string; undo?: () => void; action?: { label: string; fn: () => void }; tone?: CodeTab }

const KEY = 'second-brain-demo-v1'
const tokens = (t: string) => new Set(t.toLowerCase().split(/[^a-zäöüß0-9]+/).filter((w) => w.length > 3))
/** Einfacher Vorschlag: Wortüberschneidung mit Ortsnamen, Tags und Titeln der Notizen dort */
function suggest(note: Note, d: Data): string | undefined {
  const mine = tokens(note.title + ' ' + note.paras.map((p) => p.segs.map((s) => s.t).join('')).join(' '))
  let best: string | undefined
  let score = 0
  for (const c of d.containers.filter((c) => c.para !== 'archives')) {
    const theirs = tokens([c.name, ...d.notes.filter((n) => n.containerId === c.id).flatMap((n) => [n.title, ...n.tags])].join(' '))
    let s = 0
    mine.forEach((w) => theirs.has(w) && s++)
    if (c.para === 'projects') s += 0.5 * Math.min(s, 1)
    if (s > score) {
      score = s
      best = c.id
    }
  }
  return score >= 1 ? best : undefined
}
const fresh = (): Data => structuredClone({ notes: seed.notes, containers: seed.containers, drafts: seed.drafts, trash: [] })
const load = (): Data => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { trash: [], ...JSON.parse(raw) }
  } catch {}
  return fresh()
}

function useStoreValue() {
  const [data, setData] = useState<Data>(load)
  const [route, setRoute] = useState<Route>({ view: 'home' })
  const [toasts, setToasts] = useState<Toast[]>([])
  const [identity, setIdentityState] = useState<Identity>(() => (localStorage.getItem(KEY + '-id') as Identity) || 'b')
  const [theme, setThemeState] = useState<Theme>(() => urlTheme() ?? ((localStorage.getItem(KEY + '-theme') as Theme) || 'light'))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    if (!urlTheme()) localStorage.setItem(KEY + '-theme', theme)
  }, [theme])
  const setTheme = (t: Theme) => {
    const root = document.documentElement
    root.classList.add('theme-fade')
    setThemeState(t)
    setTimeout(() => root.classList.remove('theme-fade'), 450)
  }
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [captureOpen, setCaptureOpen] = useState<false | { initial?: string }>(false)
  const [flights, setFlights] = useState<{ id: string; from: DOMRect; to: string; tone: string }[]>([])
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ projects: true })
  const [pulse, setPulse] = useState<{ target: string; n: number }>({ target: '', n: 0 })
  const dataRef = useRef(data)
  dataRef.current = data

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data))
  }, [data])
  useEffect(() => {
    document.documentElement.dataset.identity = identity
    localStorage.setItem(KEY + '-id', identity)
  }, [identity])

  const toast = useCallback((text: string, opts: { undo?: () => void; action?: { label: string; fn: () => void }; tone?: CodeTab } = {}) => {
    const id = uid('t')
    setToasts((t) => [...t.slice(-2), { id, text, ...opts }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5200)
  }, [])
  const dismissToast = (id: string) => setToasts((t) => t.filter((x) => x.id !== id))

  const updateNote = useCallback((id: string, fn: (n: Note) => Partial<Note>) => {
    setData((d) => ({ ...d, notes: d.notes.map((n) => (n.id === id ? { ...n, ...fn(n) } : n)) }))
  }, [])

  const snapshot = () => structuredClone(dataRef.current)
  const restore = (s: Data) => setData(s)

  const addNote = (note: Note) =>
    setData((d) => ({ ...d, notes: [note.suggestion || note.para !== 'inbox' ? note : { ...note, suggestion: suggest(note, d) }, ...d.notes] }))

  const moveNote = (id: string, containerId: string | null) => {
    const before = snapshot()
    const c = containerId ? dataRef.current.containers.find((x) => x.id === containerId) : undefined
    updateNote(id, () => (c ? { para: c.para, containerId: c.id } : { para: 'archives', containerId: undefined }))
    setTimeout(() => setPulse((p) => ({ target: c?.para === 'projects' ? c.id : c?.para ?? 'archives', n: p.n + 1 })), 520)
    return { before, container: c }
  }

  const addContainer = (para: Container['para'], name: string) => {
    const c: Container = { id: uid('c'), para, name }
    setData((d) => ({ ...d, containers: [...d.containers, c] }))
    return c
  }

  const [lastBlock, setLastBlock] = useState('')
  const insertIntoDraft = (draftId: string, noteId: string, text: string) => {
    const bid = uid('b')
    setLastBlock(bid)
    setTimeout(() => setLastBlock(''), 8000)
    setData((d) => ({
      ...d,
      drafts: d.drafts.map((dr) => (dr.id === draftId ? { ...dr, blocks: [...dr.blocks, { id: bid, text, noteId }] } : dr)),
      notes: d.notes.map((n) =>
        n.id === noteId && !n.usedIn.some((u) => u.draftId === draftId)
          ? { ...n, usedIn: [...n.usedIn, { draftId, at: new Date().toISOString().slice(0, 10) }] }
          : n,
      ),
    }))
  }

  const trashNote = (id: string) => {
    const before = snapshot()
    setData((d) => {
      const n = d.notes.find((x) => x.id === id)
      if (!n) return d
      return { ...d, notes: d.notes.filter((x) => x.id !== id), trash: [{ note: n, deletedAt: new Date().toISOString() }, ...d.trash] }
    })
    setTimeout(() => setPulse((p) => ({ target: 'trash', n: p.n + 1 })), 520)
    return before
  }
  const restoreNote = (id: string) => {
    setData((d) => {
      const t = d.trash.find((x) => x.note.id === id)
      if (!t) return d
      const stillThere = !t.note.containerId || d.containers.some((c) => c.id === t.note.containerId)
      const note = stillThere ? t.note : { ...t.note, para: 'inbox' as const, containerId: undefined }
      return { ...d, trash: d.trash.filter((x) => x.note.id !== id), notes: [note, ...d.notes] }
    })
  }
  const purgeNote = (id?: string) => setData((d) => ({ ...d, trash: id ? d.trash.filter((x) => x.note.id !== id) : [] }))

  const reset = () => {
    setData(fresh())
    setRoute({ view: 'home' })
  }

  const go = (r: Route) => {
    ;(document.activeElement as HTMLElement | null)?.blur?.()
    setRoute(r)
    if (r.view === 'container') {
      const c = dataRef.current.containers.find((x) => x.id === r.id)
      if (c) setOpenGroups((g) => ({ ...g, [c.para]: true }))
    }
    document.querySelector('.main-scroll')?.scrollTo({ top: 0 })
  }

  return {
    ...data,
    route,
    go,
    toasts,
    toast,
    dismissToast,
    updateNote,
    addNote,
    moveNote,
    addContainer,
    trashNote,
    restoreNote,
    purgeNote,
    openGroups,
    toggleGroup: (k: string, v?: boolean) => setOpenGroups((g) => ({ ...g, [k]: v ?? !g[k] })),
    insertIntoDraft,
    snapshot,
    restore,
    reset,
    identity,
    setIdentity: setIdentityState,
    theme,
    setTheme,
    paletteOpen,
    setPaletteOpen,
    captureOpen,
    setCaptureOpen,
    pulse,
    lastBlock,
    flights,
    fly: (from: DOMRect, to: string, tone = 'organize') => {
      const id = uid('f')
      setFlights((f) => [...f, { id, from, to, tone }])
      setTimeout(() => setFlights((f) => f.filter((x) => x.id !== id)), 900)
    },
    bump: (target: string) => setPulse((p) => ({ target, n: p.n + 1 })),
  }
}

type Store = ReturnType<typeof useStoreValue>
const Ctx = createContext<Store | null>(null)
export function StoreProvider({ children }: { children: ReactNode }) {
  const v = useStoreValue()
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)!

export const paraLabel: Record<ParaKey, string> = {
  inbox: 'Inbox',
  projects: 'Projects',
  areas: 'Areas',
  resources: 'Resources',
  archives: 'Archives',
}

export const fmtDate = (iso?: string, withYear = true) =>
  iso
    ? new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('de-DE', {
        day: 'numeric',
        month: 'long',
        ...(withYear ? { year: 'numeric' } : {}),
      })
    : ''

export const daysSince = (iso?: string) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 864e5) : Infinity)

export function useContainer(id?: string) {
  const { containers } = useStore()
  return useMemo(() => containers.find((c) => c.id === id), [containers, id])
}
