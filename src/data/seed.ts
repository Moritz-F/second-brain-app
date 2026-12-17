import type { Para, Seg } from '../lib/text'

export type ParaKey = 'inbox' | 'projects' | 'areas' | 'resources' | 'archives'
export type SourceKind = 'web' | 'voice' | 'pdf' | 'text' | 'file'

export type Container = { id: string; para: Exclude<ParaKey, 'inbox'>; name: string; goal?: string; deadline?: string }
export type Draft = { id: string; projectId: string; title: string; blocks: { id: string; text: string; noteId?: string }[] }
export type Note = {
  id: string
  title: string
  source: { kind: SourceKind; label: string; detail?: string }
  createdAt: string
  para: ParaKey
  containerId?: string
  suggestion?: string // containerId
  tags: string[]
  why: string
  reasons: string[]
  level: 1 | 2 | 3 | 4
  summary: string
  lastDistilledAt?: string
  usedIn: { draftId: string; at: string }[]
  attachments: string[]
  favorite: boolean
  nudgeDismissed: boolean
  paras: Para[]
}

let n = 0
const P = (...segs: (string | Seg)[]): Para => ({
  id: `sp${n++}`,
  segs: segs.map((s) => (typeof s === 'string' ? { t: s } : s)),
})
const B = (t: string): Seg => ({ t, b: true })
const M = (t: string): Seg => ({ t, b: true, m: true })

export const containers: Container[] = [
  { id: 'c-nepal', para: 'projects', name: 'Reise Nepal 2027', goal: 'Route, Permits und Ausrüstung stehen', deadline: '2027-03-15' },
  { id: 'c-portfolio', para: 'projects', name: 'Portfolio-Relaunch', goal: 'Drei Case Studies online', deadline: '2027-01-31' },
  { id: 'c-master', para: 'projects', name: 'Masterbewerbung', goal: 'Bewerbung an zwei Hochschulen abgeschickt', deadline: '2027-02-28' },
  { id: 'c-health', para: 'areas', name: 'Gesundheit' },
  { id: 'c-finance', para: 'areas', name: 'Finanzen' },
  { id: 'c-learning', para: 'areas', name: 'Weiterbildung' },
  { id: 'c-typo', para: 'resources', name: 'Typografie' },
  { id: 'c-mountain', para: 'resources', name: 'Bergsport' },
  { id: 'c-ux', para: 'resources', name: 'UX-Methoden' },
  { id: 'c-move', para: 'archives', name: 'Umzug Leipzig 2025' },
]

const base = { why: '', reasons: [] as string[], summary: '', usedIn: [], attachments: [], favorite: false, nudgeDismissed: false }

export const notes: Note[] = [
  {
    ...base,
    id: 'n-everest',
    title: 'Mount Everest: Zwischen Abenteuer und Umweltkrise',
    source: { kind: 'web', label: 'geo.de', detail: 'Artikel' },
    createdAt: '2024-12-01',
    para: 'projects',
    containerId: 'c-nepal',
    tags: ['himalaya', 'tourismus'],
    why: 'Für die Routenwahl: Wie voll ist es am Everest wirklich, und was heißt das für uns?',
    reasons: ['Nützlich', 'Überraschend'],
    level: 2,
    lastDistilledAt: '2026-12-03',
    favorite: true,
    paras: [
      P('Der Mount Everest ist mit 8.848 Metern der höchste Berg der Welt und zieht Bergsteiger aus aller Welt an. Seit der Erstbesteigung im Jahr 1953 durch Edmund Hillary und Tenzing Norgay ist der Everest zu einem Symbol für menschlichen Ehrgeiz und Abenteuerlust geworden.'),
      P(B('Neben den persönlichen Herausforderungen bringt der steigende Tourismus auch weitreichende ökologische Probleme mit sich.'), ' Jedes Jahr strömen Hunderte Abenteurer in die Region, was zu ', B('einer Zunahme von Müll entlang der Routen'), ' führt. Alte Sauerstoffflaschen, Verpackungen und andere Hinterlassenschaften belasten die empfindliche Umwelt des Himalayas.'),
      P('Die Sicherheitsrisiken sind ebenfalls gestiegen. ', B('Durch die hohe Zahl an Kletterern kommt es oft zu Staus an kritischen Passagen'), ', insbesondere in der Todeszone oberhalb von 8.000 Metern. Diese Staus verlängern die Zeit in extremer Höhe.'),
      P('In den letzten Jahren haben lokale Behörden, Umweltschützer und NGOs begonnen, Initiativen zur Reinigung des Berges zu fördern. ', B('Teams aus Sherpas und Freiwilligen'), ' sammeln Müll, der über Jahre liegen geblieben ist.'),
      P('Wer heute eine Reise in die Region plant, kann viel beitragen: Anbieter mit Müll-Rückführung wählen, auf Einwegverpackungen verzichten und die Nebensaison nutzen. Viele Trekkingrouten abseits des Gipfels sind weniger überlaufen und landschaftlich mindestens ebenso eindrucksvoll.'),
    ],
  },
  {
    ...base,
    id: 'n-annapurna',
    title: 'Annapurna-Runde in vierzehn Tagen',
    source: { kind: 'web', label: 'trekking-forum.de', detail: 'Erfahrungsbericht' },
    createdAt: '2026-11-18',
    para: 'projects',
    containerId: 'c-nepal',
    tags: ['himalaya', 'route'],
    level: 3,
    lastDistilledAt: '2026-11-20',
    paras: [
      P('Die Annapurna-Runde führt in rund vierzehn Tagen einmal um das Massiv. ', M('Der Thorong-La-Pass auf 5.416 Metern ist der Schlüsselpunkt'), B(', alles davor dient der Akklimatisierung.')),
      P('Übernachtet wird in Teehäusern, ein Zelt ist nicht nötig. ', B('Ab Manang lohnt ein zusätzlicher Ruhetag'), ', am besten mit einer Tageswanderung zum Ice Lake.'),
      P('Seit dem Straßenbau auf der Westseite gehen viele nach dem Pass mit dem Jeep zurück. ', M('Wer Zeit hat, läuft über Poon Hill'), B(' und bekommt den schönsten Blick der ganzen Runde.')),
    ],
  },
  {
    ...base,
    id: 'n-permits',
    title: 'Permits und Visum für Nepal',
    source: { kind: 'web', label: 'auswaertiges-amt.de' },
    createdAt: '2026-10-02',
    para: 'projects',
    containerId: 'c-nepal',
    tags: ['organisation'],
    level: 4,
    lastDistilledAt: '2026-11-28',
    summary: 'Visum gibt es bei Ankunft in Kathmandu. Für Annapurna brauchen wir ACAP-Permit und TIMS-Karte, beides vorher in Kathmandu besorgen und Passbilder mitnehmen.',
    usedIn: [{ draftId: 'd-pack', at: '2026-11-29' }],
    paras: [
      P(B('Das Visum für Nepal gibt es bei Ankunft am Flughafen Kathmandu.'), ' Für 30 Tage zahlt man derzeit 50 US-Dollar, bar oder per Karte.'),
      P('Für Trekkingregionen braucht man zusätzlich Genehmigungen. ', M('Für die Annapurna-Region sind das das ACAP-Permit und die TIMS-Karte.'), ' Beides gibt es beim Nepal Tourism Board in Kathmandu oder in Pokhara.'),
      P(M('Passbilder und Kopien des Reisepasses mitnehmen'), B(', die Ämter verlangen sie für jedes Dokument.')),
    ],
  },
  {
    ...base,
    id: 'n-casestudy',
    title: 'Fallstudien, die Recruiter wirklich lesen',
    source: { kind: 'web', label: 'uxdesign.cc', detail: 'Essay' },
    createdAt: '2026-11-25',
    para: 'projects',
    containerId: 'c-portfolio',
    tags: ['portfolio', 'karriere'],
    level: 2,
    lastDistilledAt: '2026-11-26',
    reasons: ['Nützlich'],
    paras: [
      P('Recruiter verbringen im Schnitt weniger als zwei Minuten mit einer Case Study. ', B('Wer in den ersten Sekunden nicht zeigt, welches Problem gelöst wurde, verliert sie.')),
      P(B('Ein starkes Vorher-Nachher sagt mehr als zehn Prozessfotos.'), ' Post-its und Workshop-Bilder belegen Fleiß, aber nicht Urteilsvermögen.'),
      P('Am meisten überzeugt Reflexion: ', B('Was hast du nach dem Projekt anders gemacht, und warum?'), ' Diese Frage trennt Junior- von Senior-Profilen.'),
    ],
  },
  {
    ...base,
    id: 'n-twovoices',
    title: 'Zwei Stimmen: Serif für Inhalt, Sans für Werkzeug',
    source: { kind: 'text', label: 'Eigene Notiz' },
    createdAt: '2026-12-10',
    para: 'projects',
    containerId: 'c-portfolio',
    tags: ['typografie'],
    level: 1,
    paras: [
      P('Die App trennt zwei Rollen typografisch. Newsreader trägt alles, was ich selbst gedacht oder gesammelt habe. Atkinson Hyperlegible Next trägt die Bedienung.'),
      P('Das ist mehr als Stil: Man sieht sofort, was Inhalt ist und was Werkzeug. Für die Case Study ein gutes, erklärbares Argument.'),
    ],
  },
  {
    ...base,
    id: 'n-motivation',
    title: 'Motivationsschreiben in drei Teilen',
    source: { kind: 'pdf', label: 'Leitfaden Studienberatung', detail: 'PDF, 8 Seiten' },
    createdAt: '2026-11-12',
    para: 'projects',
    containerId: 'c-master',
    tags: ['bewerbung'],
    level: 2,
    lastDistilledAt: '2026-11-14',
    paras: [
      P(B('Erstens: Warum dieses Fach, und warum jetzt?'), ' Ein konkreter Anlass wirkt stärker als allgemeine Begeisterung.'),
      P(B('Zweitens: Was bringst du mit?'), ' Projekte und Ergebnisse statt Eigenschaften.'),
      P(B('Drittens: Was willst du hier lernen?'), ' Bezug auf Module, Lehrende oder Labore der Hochschule zeigt, dass man sich informiert hat.'),
    ],
  },
  {
    ...base,
    id: 'n-zone2',
    title: 'Zone-2-Training für Ausdauer',
    source: { kind: 'voice', label: 'Sprachmemo', detail: '1 Minute' },
    createdAt: '2026-09-30',
    para: 'areas',
    containerId: 'c-health',
    tags: ['training'],
    level: 1,
    paras: [P('Lockeres Training, bei dem man sich noch unterhalten kann. Drei Einheiten pro Woche à 45 Minuten bauen die Grundlagenausdauer auf, gerade vor einer Trekkingreise sinnvoll.')],
  },
  {
    ...base,
    id: 'n-tax',
    title: 'Belege für die Steuererklärung sammeln',
    source: { kind: 'text', label: 'Eigene Notiz' },
    createdAt: '2026-08-14',
    para: 'areas',
    containerId: 'c-finance',
    tags: ['steuern'],
    level: 1,
    paras: [P('Arbeitsmittel, Fachbücher und Weiterbildungen im Ordner „Belege 2026“ ablegen. Rechnungen direkt nach dem Kauf fotografieren.')],
  },
  {
    ...base,
    id: 'n-measure',
    title: 'Zeilenlänge und Lesbarkeit',
    source: { kind: 'pdf', label: 'Bringhurst, Elements of Typographic Style', detail: 'Kap. 2' },
    createdAt: '2026-06-02',
    para: 'resources',
    containerId: 'c-typo',
    tags: ['typografie', 'lesbarkeit'],
    level: 3,
    lastDistilledAt: '2026-06-10',
    paras: [
      P(M('45 bis 75 Zeichen pro Zeile gelten als angenehm'), B(', 66 als Ideal für einspaltigen Text.')),
      P('Längere Zeilen brauchen mehr Zeilenabstand, damit das Auge den Anfang der nächsten Zeile findet. ', B('Serifenschriften vertragen etwas längere Zeilen als serifenlose.')),
    ],
  },
  {
    ...base,
    id: 'n-five',
    title: 'Usability-Tests mit fünf Personen',
    source: { kind: 'web', label: 'nngroup.com' },
    createdAt: '2026-04-21',
    para: 'resources',
    containerId: 'c-ux',
    tags: ['usability', 'forschung'],
    level: 2,
    lastDistilledAt: '2026-04-22',
    paras: [
      P(B('Fünf Testpersonen finden rund 85 Prozent der Usability-Probleme'), ', sofern sie zur gleichen Zielgruppe gehören.'),
      P('Besser als ein großer Test sind mehrere kleine Runden. ', B('Nach jeder Runde verbessern, dann wieder testen.')),
    ],
  },
  {
    ...base,
    id: 'n-layers',
    title: 'Zwiebelprinzip beim Bergwandern',
    source: { kind: 'web', label: 'alpenverein.de' },
    createdAt: '2026-05-08',
    para: 'resources',
    containerId: 'c-mountain',
    tags: ['ausrüstung'],
    level: 1,
    paras: [P('Funktionsunterwäsche, Fleece als Wärmeschicht und eine winddichte Hardshell. Lieber drei dünne Schichten als eine dicke Jacke.')],
  },
  {
    ...base,
    id: 'n-move',
    title: 'Checkliste Umzug',
    source: { kind: 'text', label: 'Eigene Notiz' },
    createdAt: '2025-02-03',
    para: 'archives',
    containerId: 'c-move',
    tags: ['umzug'],
    level: 1,
    paras: [P('Nachsendeauftrag stellen, Ummeldung binnen zwei Wochen, Zählerstände fotografieren, Internetvertrag rechtzeitig umziehen.')],
  },
  // ---------- Inbox ----------
  {
    ...base,
    id: 'n-acclim',
    title: 'Akklimatisierung: hoch steigen, tief schlafen',
    source: { kind: 'web', label: 'bergsteigen.com', detail: 'Ratgeber' },
    createdAt: '2026-12-14',
    para: 'inbox',
    suggestion: 'c-nepal',
    tags: [],
    level: 1,
    paras: [
      P('Ab etwa 2.500 Metern sollte die Schlafhöhe pro Tag um nicht mehr als 300 bis 500 Meter steigen. Tagsüber darf man höher gehen, wichtig ist, tiefer zu schlafen.'),
      P('Kopfschmerzen, Übelkeit und Schlafprobleme sind erste Warnzeichen der Höhenkrankheit. Wer sie bemerkt, legt einen Ruhetag ein oder steigt ab.'),
    ],
  },
  {
    ...base,
    id: 'n-voice',
    title: 'Sprachmemo: Idee für das Case-Study-Intro',
    source: { kind: 'voice', label: 'Sprachmemo', detail: '48 Sekunden' },
    createdAt: '2026-12-13',
    para: 'inbox',
    suggestion: 'c-portfolio',
    tags: [],
    level: 1,
    paras: [P('Vielleicht mit dem Satz aus dem Test einsteigen: Eine Teilnehmerin hat gesagt, sie weiß nie, ob sie richtig markiert. Daraus ist der Dichte-Meter entstanden.')],
  },
  {
    ...base,
    id: 'n-typopdf',
    title: 'Typografie-Grundlagen, Kapitel 3',
    source: { kind: 'pdf', label: 'Typografie-Grundlagen.pdf', detail: 'PDF, 12 Seiten' },
    createdAt: '2026-12-11',
    para: 'inbox',
    suggestion: 'c-typo',
    tags: [],
    level: 1,
    paras: [P('Kapitel 3 behandelt Satzspiegel und Grundlinienraster. Ein konsistentes Raster sorgt dafür, dass Zeilen auf gegenüberliegenden Seiten auf derselben Höhe stehen.')],
  },
]

export const drafts: Draft[] = [
  {
    id: 'd-route',
    projectId: 'c-nepal',
    title: 'Routenvergleich',
    blocks: [
      { id: 'b1', text: 'Kriterien: Höhe, Andrang, Dauer, Teehäuser unterwegs.' },
      { id: 'b2', text: 'Favorit bisher: Annapurna-Runde mit Abstecher über Poon Hill.' },
    ],
  },
  {
    id: 'd-pack',
    projectId: 'c-nepal',
    title: 'Packliste und Regeln vor Ort',
    blocks: [{ id: 'b3', text: 'ACAP-Permit und TIMS-Karte in Kathmandu holen, Passbilder einpacken.', noteId: 'n-permits' }],
  },
  {
    id: 'd-cs',
    projectId: 'c-portfolio',
    title: 'Case Study Second Brain',
    blocks: [{ id: 'b4', text: 'Einstieg: Was nach der Bachelorarbeit anders wurde, und warum.' }],
  },
  { id: 'd-letter', projectId: 'c-master', title: 'Motivationsschreiben Entwurf 1', blocks: [] },
]
