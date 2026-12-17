// Notiztext als Absätze aus Segmenten. b = fett (Ebene 2), m = markiert (Ebene 3, nur innerhalb von fett).
export type Seg = { t: string; b?: boolean; m?: boolean }
export type Para = { id: string; segs: Seg[] }

let idc = 0
export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${(idc++).toString(36)}`

export const paraText = (p: Para) => p.segs.map((s) => s.t).join('')

type Ch = { c: string; b: boolean; m: boolean }
const explode = (p: Para): Ch[] =>
  p.segs.flatMap((s) => [...s.t].map((c) => ({ c, b: !!s.b, m: !!s.m && !!s.b })))
const implode = (chs: Ch[]): Seg[] => {
  const out: Seg[] = []
  for (const ch of chs) {
    const last = out[out.length - 1]
    if (last && !!last.b === ch.b && !!last.m === ch.m) last.t += ch.c
    else out.push({ t: ch.c, ...(ch.b ? { b: true } : {}), ...(ch.m ? { m: true } : {}) })
  }
  return out
}

export type Span = { pid: string; start: number; end: number }

/** Wie ist die Auswahl formatiert? */
export function inspect(paras: Para[], spans: Span[]) {
  let total = 0, bold = 0, marked = 0
  for (const s of spans) {
    const p = paras.find((x) => x.id === s.pid)
    if (!p) continue
    const chs = explode(p).slice(s.start, s.end)
    for (const ch of chs) {
      if (!ch.c.trim()) continue
      total++
      if (ch.b) bold++
      if (ch.m) marked++
    }
  }
  return { total, bold, marked, allBold: total > 0 && bold === total, allMarked: bold > 0 && marked === bold }
}

export function applySpans(paras: Para[], spans: Span[], op: 'bold' | 'unbold' | 'mark' | 'unmark'): Para[] {
  return paras.map((p) => {
    const mine = spans.filter((s) => s.pid === p.id)
    if (!mine.length) return p
    const chs = explode(p)
    for (const s of mine) {
      // Auswahl an Wortgrenzen ausrichten, damit kein halbes Wort fett wird
      let a = s.start, e = s.end
      while (a > 0 && /\S/.test(chs[a - 1]?.c ?? '') && /\S/.test(chs[a]?.c ?? '')) a--
      while (e < chs.length && /\S/.test(chs[e - 1]?.c ?? '') && /\S/.test(chs[e]?.c ?? '')) e++
      // führende/folgende Leerzeichen nicht formatieren
      while (a < e && !chs[a].c.trim()) a++
      while (e > a && !chs[e - 1].c.trim()) e--
      for (let i = a; i < e; i++) {
        const ch = chs[i]
        if (op === 'bold') ch.b = true
        if (op === 'unbold') { ch.b = false; ch.m = false }
        if (op === 'mark' && ch.b) ch.m = true
        if (op === 'unmark') ch.m = false
      }
    }
    return { ...p, segs: implode(chs) }
  })
}

export function stats(paras: Para[]) {
  let total = 0, bold = 0, marked = 0
  for (const p of paras)
    for (const s of p.segs) {
      const n = s.t.replace(/\s/g, '').length
      total += n
      if (s.b) bold += n
      if (s.m) marked += n
    }
  const words = paras.reduce((a, p) => a + paraText(p).split(/\s+/).filter(Boolean).length, 0)
  return {
    words,
    boldPct: total ? Math.round((bold / total) * 100) : 0,
    markPct: total ? Math.round((marked / total) * 100) : 0,
    hasBold: bold > 0,
    hasMark: marked > 0,
  }
}

/** Einfacher Markdown-/Textimport: # Titel, Leerzeilen trennen Absätze, **fett**, ==markiert== */
export function parseImport(raw: string, fallbackTitle: string) {
  const text = raw.replace(/\r\n/g, '\n').trim()
  let title = fallbackTitle
  const lines = text.split('\n')
  const h = lines.findIndex((l) => /^#\s+/.test(l))
  if (h >= 0) {
    title = lines[h].replace(/^#\s+/, '').trim()
    lines.splice(h, 1)
  }
  const blocks = lines.join('\n').split(/\n\s*\n/).map((b) => b.replace(/\n/g, ' ').replace(/^#+\s+/, '').trim()).filter(Boolean)
  if (h < 0 && blocks.length > 1 && blocks[0].length < 90 && !/[.!?]$/.test(blocks[0])) title = blocks.shift()!
  const paras: Para[] = blocks.map((b) => {
    const segs: Seg[] = []
    const re = /(\*\*[^*]+\*\*|==[^=]+==)/g
    let last = 0, m: RegExpExecArray | null
    while ((m = re.exec(b))) {
      if (m.index > last) segs.push({ t: b.slice(last, m.index) })
      const inner = m[0].slice(2, -2)
      segs.push(m[0].startsWith('**') ? { t: inner, b: true } : { t: inner, b: true, m: true })
      last = m.index + m[0].length
    }
    if (last < b.length) segs.push({ t: b.slice(last) })
    return { id: uid('p'), segs }
  })
  return { title: title.slice(0, 140), paras }
}

export const plainToParas = (txt: string): Para[] =>
  txt.split(/\n\s*\n|\n/).map((b) => b.trim()).filter(Boolean).map((t) => ({ id: uid('p'), segs: [{ t }] }))

/** Freies Bearbeiten: neuer Klartext, Formatierung bleibt erhalten, wo der Text gleich geblieben ist */
export function remapEdit(p: Para, next: string): Para {
  const old = explode(p)
  const oldS = old.map((c) => c.c).join('')
  if (oldS === next) return p
  let pre = 0
  while (pre < old.length && pre < next.length && oldS[pre] === next[pre]) pre++
  let suf = 0
  while (suf < old.length - pre && suf < next.length - pre && oldS[old.length - 1 - suf] === next[next.length - 1 - suf]) suf++
  const before = old[pre - 1]
  const after = old[old.length - suf]
  const inherit = !!before?.b && (!after || !!after.b)
  const mid: Ch[] = [...next.slice(pre, next.length - suf)].map((c) => ({ c, b: inherit, m: inherit && !!before?.m && !!after?.m }))
  return { ...p, segs: implode([...old.slice(0, pre), ...mid, ...old.slice(old.length - suf)]) }
}

export function splitPara(p: Para, at: number): [Para, Para] {
  const chs = explode(p)
  return [
    { ...p, segs: implode(chs.slice(0, at)) },
    { id: uid('p'), segs: implode(chs.slice(at)) },
  ]
}

export function mergeParas(a: Para, b: Para): Para {
  return { ...a, segs: implode([...explode(a), ...explode(b)]) }
}
