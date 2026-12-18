import { AnimatePresence, motion } from 'motion/react'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { PARA } from '../lib/para'
import { useStore, type Identity, type Route } from '../store'
import { IBook, IChevron, IHome, IInbox, IPlus, ISearch, ISettings, IStar, ITrash, ParaDot } from './Icons'

const isActive = (r: Route, key: string) => {
  if (r.view === 'para') return key === r.para
  if (r.view === 'container') return key === r.id
  return r.view === key
}

function Count({ n, pulseKey }: { n: number; pulseKey: string }) {
  const { pulse } = useStore()
  const hit = pulse.target === pulseKey
  return (
    <motion.span
      key={hit ? `${pulseKey}-${pulse.n}` : pulseKey}
      className="count"
      initial={hit ? { scale: 1.8, color: 'var(--organize-600)' } : false}
      animate={{ scale: 1, color: 'var(--text-tertiary)' }}
      transition={{ type: 'spring', stiffness: 400, damping: 12 }}
    >
      {n}
    </motion.span>
  )
}

// Hover-Hintergrund gleitet von Eintrag zu Eintrag
const HoverCtx = createContext<{ hover: string | null; setHover: (k: string | null) => void }>({ hover: null, setHover: () => {} })

function NavItem({
  k,
  label,
  icon,
  onClick,
  count,
  indent,
  onEnter,
  onLeave,
  expanded,
}: {
  expanded?: boolean
  k: string
  label: string
  icon?: React.ReactNode
  onClick: () => void
  count?: React.ReactNode
  indent?: boolean
  onEnter?: (el: HTMLElement) => void
  onLeave?: () => void
}) {
  const { route } = useStore()
  const { hover, setHover } = useContext(HoverCtx)
  const active = isActive(route, k)
  return (
    <button
      className={`nav ${active ? 'active' : ''} ${indent ? 'indent' : ''}`}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      data-nav={k}
      aria-expanded={expanded}
      onMouseEnter={(e) => {
        setHover(k)
        onEnter?.(e.currentTarget)
      }}
      onMouseLeave={() => onLeave?.()}
      onFocus={() => setHover(k)}
    >
      {hover === k && !active && <motion.span layoutId="nav-hover" className="nav-hover" transition={{ type: 'spring', stiffness: 700, damping: 45 }} />}
      {active && <motion.span layoutId="nav-active" className="nav-bg" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
      {active && <motion.span layoutId="nav-tick" className="nav-tick" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
      {icon && <span className="nav-icon">{icon}</span>}
      <span className="nav-label">{label}</span>
      {count}
    </button>
  )
}

const identities: { id: Identity; name: string; text: string }[] = [
  { id: 'basis', name: 'Basis', text: 'Redesign v4 ohne eigenes Merkmal' },
  { id: 'a', name: 'A Textmarker', text: 'Gezogener Strich für aktive Zustände' },
  { id: 'b', name: 'B Ebenen-Spur', text: 'Spur neben dem Text zeigt die Verdichtung' },
  { id: 'c', name: 'C Seitenrand', text: 'Panel als Randspalte wie im Buch' },
]

/** Erklär-Karte zu einem PARA-Bereich, erscheint beim Verweilen */
function ParaTip({ tip }: { tip: { key: string; top: number } | null }) {
  const info = PARA.find((p) => p.key === tip?.key)
  return (
    <AnimatePresence>
      {tip && info && (
        <motion.div
          key="tip"
          className="para-tip"
          style={{ top: tip.top }}
          initial={{ opacity: 0, x: -8, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1, top: tip.top }}
          exit={{ opacity: 0, x: -6, transition: { duration: 0.12 } }}
          transition={{ type: 'spring', stiffness: 500, damping: 36 }}
          role="tooltip"
        >
          <div className="tip-head">
            <ParaDot para={info.key} size={18} />
            <span>
              <b lang="en">{info.name}</b> <small>{info.de}</small>
            </span>
          </div>
          <p>{info.long}</p>
          <div className="tip-scale" aria-hidden>
            {PARA.map((p) => (
              <span key={p.key} className={p.key === info.key ? 'on' : ''}>
                <ParaDot para={p.key} size={14} />
              </span>
            ))}
            <i />
          </div>
          <div className="tip-axis">
            <span>nah an der Handlung</span>
            <span>fern</span>
          </div>
          <p className="tip-fill">{info.fill}</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Sidebar() {
  const s = useStore()
  const { notes, containers, go, setPaletteOpen, setCaptureOpen } = s
  const [settings, setSettings] = useState(false)
  const [hover, setHover] = useState<string | null>(null)
  const [tip, setTip] = useState<{ key: string; top: number } | null>(null)
  const tipTimer = useRef<number>(0)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setSettings(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  const inboxN = notes.filter((n) => n.para === 'inbox').length
  const countFor = (cid: string) => notes.filter((n) => n.containerId === cid).length
  const paraN = (p: string) => notes.filter((n) => n.para === p).length

  const showTip = (key: string, el: HTMLElement) => {
    clearTimeout(tipTimer.current)
    const top = el.getBoundingClientRect().top - 8
    tipTimer.current = window.setTimeout(() => setTip({ key, top }), tip ? 60 : 550)
  }
  const hideTip = () => {
    clearTimeout(tipTimer.current)
    tipTimer.current = window.setTimeout(() => setTip(null), 120)
  }

  return (
    <HoverCtx.Provider value={{ hover, setHover }}>
      <aside className="sidebar" onMouseLeave={() => setHover(null)}>
        <div className="brand">
          <span className="brand-mark" aria-hidden>
            <svg viewBox="0 0 32 32" width="28" height="28">
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <circle cx="16" cy="16" r="7.5" fill="none" stroke="var(--bg-surface)" strokeWidth="2.2" />
              <path d="M8.5 16a7.5 7.5 0 0 1 15 0z" fill="var(--bg-surface)" />
            </svg>
          </span>
          Second Brain
        </div>

        <button className="search-trigger" onClick={() => setPaletteOpen(true)}>
          <ISearch size={16} />
          <span>Suchen</span>
          <kbd>Strg K</kbd>
        </button>

        <motion.button className="btn-primary new-note" onClick={() => setCaptureOpen({})} whileHover={{ y: -1 }} whileTap={{ scale: 0.97, y: 0 }}>
          <span className="np-icon">
            <IPlus size={17} />
          </span>
          <span>Neue Notiz</span>
          <kbd>N</kbd>
        </motion.button>

        <nav className="nav-group" aria-label="Hauptnavigation">
          <NavItem k="home" label="Startseite" icon={<IHome />} onClick={() => go({ view: 'home' })} />
          <NavItem
            k="inbox"
            label="Inbox"
            icon={<IInbox />}
            onClick={() => go({ view: 'inbox' })}
            count={
              <AnimatePresence>
                {inboxN > 0 && (
                  <motion.span
                    key={`ib-${inboxN}`}
                    className="badge-capture"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                  >
                    {inboxN}
                  </motion.span>
                )}
              </AnimatePresence>
            }
          />
          <NavItem k="favorites" label="Favoriten" icon={<IStar />} onClick={() => go({ view: 'favorites' })} />
          <NavItem k="method" label="So funktioniert’s" icon={<IBook />} onClick={() => go({ view: 'method' })} />
        </nav>

        <div className="para-head">
          <button className="para-head-btn" onClick={() => go({ view: 'method', focus: 'para' })} title="Was ist PARA?">
            <span>PARA</span>
            <span className="para-legend" aria-hidden>
              <ParaDot para="projects" size={9} />
              <ParaDot para="areas" size={9} />
              <ParaDot para="resources" size={9} />
              <ParaDot para="archives" size={9} />
            </span>
            <small>nach Nähe zur Handlung</small>
          </button>
        </div>
        <nav className="nav-group para" aria-label="PARA">
          {PARA.map(({ key: p, name }) => {
            const open = !!s.openGroups[p]
            const list = containers.filter((c) => c.para === p)
            return (
              <div key={p} className={`para-group ${open ? 'open' : ''}`}>
                <div className="para-row">
                  <NavItem
                    k={p}
                    label={name}
                    icon={<ParaDot para={p} />}
                    expanded={open}
                    onClick={() => {
                      clearTimeout(tipTimer.current)
                      setTip(null)
                      s.toggleGroup(p)
                      go({ view: 'para', para: p })
                    }}
                    count={
                      <>
                        <Count n={paraN(p)} pulseKey={p} />
                        <motion.span className="chev" aria-hidden animate={{ rotate: open ? 90 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
                          <IChevron size={13} />
                        </motion.span>
                      </>
                    }
                    onEnter={(el) => showTip(p, el)}
                    onLeave={hideTip}
                  />
                </div>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div className="para-children" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24, ease: [0.3, 0.7, 0.2, 1] }}>
                      {list.map((c, i) => (
                        <motion.div key={c.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                          <NavItem k={c.id} indent label={c.name} onClick={() => go({ view: 'container', id: c.id })} count={<Count n={countFor(c.id)} pulseKey={c.id} />} />
                        </motion.div>
                      ))}
                      {!list.length && <p className="para-empty">Noch leer</p>}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </nav>
        <ParaTip tip={tip} />

        <div className="sidebar-foot">
          <NavItem
            k="trash"
            label="Papierkorb"
            icon={<TrashIcon n={s.trash.length} />}
            onClick={() => go({ view: 'trash' })}
            count={s.trash.length ? <Count n={s.trash.length} pulseKey="trash" /> : undefined}
          />
          <div className="settings-wrap">
            <NavItem k="settings" label="Einstellungen" icon={<ISettings />} onClick={() => setSettings((v) => !v)} />
            <AnimatePresence>
              {settings && (
                <>
                  <div className="scrim-clear" onClick={() => setSettings(false)} />
                  <motion.div
                    className="popover settings-pop"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                  >
                    <p className="pop-title">Darstellung</p>
                    <div className="theme-seg" role="radiogroup" aria-label="Darstellung">
                      {(['light', 'dark'] as const).map((t) => (
                        <button key={t} role="radio" aria-checked={s.theme === t} className={s.theme === t ? 'on' : ''} onClick={() => s.setTheme(t)}>
                          {s.theme === t && <motion.span layoutId="theme-pill" className="theme-pill" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
                          <span>{t === 'light' ? 'Hell' : 'Dunkel'}</span>
                        </button>
                      ))}
                    </div>
                    <p className="pop-title second">Visuelle Identität</p>
                    <p className="pop-sub">Noch offen. Hier lassen sich die drei Richtungen am echten Produkt vergleichen.</p>
                    <div className="id-list" role="radiogroup" aria-label="Visuelle Identität">
                      {identities.map((i) => (
                        <button key={i.id} role="radio" aria-checked={s.identity === i.id} className={`id-opt ${s.identity === i.id ? 'on' : ''}`} onClick={() => s.setIdentity(i.id)}>
                          <span className="radio" />
                          <span>
                            <b>{i.name}</b>
                            <small>{i.text}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                    <button
                      className="btn-quiet danger"
                      onClick={() => {
                        s.reset()
                        setSettings(false)
                        s.toast('Demo-Daten wiederhergestellt.')
                      }}
                    >
                      Demo zurücksetzen
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
        {import.meta.env.PROD && (
          <details className="demo-note">
            <summary>
              <span className="demo-badge">Konzept-Demo</span>
              <span className="demo-link">Datenschutz</span>
            </summary>
            <p>
              Deine Notizen werden nur in diesem Browser gespeichert (localStorage) und nirgendwohin übertragen. Es gibt kein
              Tracking, keine Cookies und keine externen Schriften oder Dienste. Die Seite wird über GitHub Pages ausgeliefert,
              dabei verarbeitet GitHub technisch bedingt deine IP-Adresse.
            </p>
          </details>
        )}
      </aside>
    </HoverCtx.Provider>
  )
}

/** Papierkorb-Symbol: Deckel kippt, wenn etwas hineinfällt */
function TrashIcon({ n }: { n: number }) {
  const { pulse } = useStore()
  const hit = pulse.target === 'trash'
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="trash-ic">
      <motion.g
        key={hit ? pulse.n : 'lid'}
        style={{ originX: '20px', originY: '7px' }}
        initial={hit ? { rotate: -28, y: -2 } : false}
        animate={{ rotate: 0, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 8 }}
        className="trash-lid"
      >
        <path d="M4 7h16" />
        <path d="M9 7V4h6v3" />
      </motion.g>
      <path d="M6 7l1 13h10l1-13" />
      {n > 0 && <path d="M10 11v6M14 11v6" />}
    </svg>
  )
}

export { ITrash }
