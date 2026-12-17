import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect } from 'react'
import { useStore } from './store'
import { Sidebar } from './components/Sidebar'
import { NoteView } from './components/NoteView'
import { ContainerView, Favorites, Home, Inbox, ParaView, Trash } from './components/Views'
import { Method } from './components/Method'
import { CaptureModal, CommandPalette, DropOverlay, Flights, Toasts } from './components/Overlays'

export default function App() {
  const s = useStore()
  const r = s.route

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        s.setPaletteOpen(!s.paletteOpen)
      }
      if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'n' && !s.paletteOpen && !s.captureOpen) {
        e.preventDefault()
        s.setCaptureOpen({})
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [s])

  const key = r.view === 'note' ? `note-${r.id}-${r.from ?? ''}` : r.view === 'container' ? `c-${r.id}` : r.view === 'para' ? `p-${r.para}` : r.view

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Sidebar />
        <main className="main">
          <div className="main-card">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={key} className="main-scroll" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18, ease: [0.3, 0.7, 0.2, 1] }}>
                {r.view === 'home' && <Home />}
                {r.view === 'inbox' && <Inbox />}
                {r.view === 'favorites' && <Favorites />}
                {r.view === 'trash' && <Trash />}
                {r.view === 'method' && <Method focus={r.focus} />}
                {r.view === 'para' && <ParaView para={r.para} />}
                {r.view === 'container' && <ContainerView id={r.id} />}
                {r.view === 'note' && <NoteView id={r.id} initialTab={r.tab} from={r.from} initialLayer={r.layer} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
        <CommandPalette />
        <CaptureModal />
        <DropOverlay />
        <Flights />
        <Toasts />
      </div>
    </MotionConfig>
  )
}
