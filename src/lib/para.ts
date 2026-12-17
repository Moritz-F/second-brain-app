// Inhalte zur Methode, geteilt von Sidebar-Hinweis, Methodenseite und Inbox.
export const PARA = [
  {
    key: 'projects' as const,
    name: 'Projects',
    de: 'Projekte',
    short: 'Ziel und Frist',
    long: 'Alles, woran du gerade mit einem klaren Ziel und einer Frist arbeitest. Ist das Projekt fertig, wandert es ins Archiv.',
    q: 'Hilft es mir bei einem laufenden Projekt?',
    fill: 'Voller Kreis: am nächsten an der Handlung.',
    example: 'Reise planen, Bewerbung abschicken',
  },
  {
    key: 'areas' as const,
    name: 'Areas',
    de: 'Bereiche',
    short: 'Verantwortung ohne Enddatum',
    long: 'Lebensbereiche, um die du dich dauerhaft kümmerst. Sie haben einen Standard, den du halten willst, aber kein Ende.',
    q: 'Gehört es zu einem Verantwortungsbereich?',
    fill: 'Dreiviertel voll: wichtig, aber ohne Termin.',
    example: 'Gesundheit, Finanzen',
  },
  {
    key: 'resources' as const,
    name: 'Resources',
    de: 'Ressourcen',
    short: 'Themen, die dich interessieren',
    long: 'Wissen zu Themen, die dich interessieren oder später nützen könnten. Hier liegt Material, das noch auf seinen Einsatz wartet.',
    q: 'Ist es ein Thema, das mich interessiert?',
    fill: 'Halb voll: nützlich, wenn es gebraucht wird.',
    example: 'Typografie, Bergsport',
  },
  {
    key: 'archives' as const,
    name: 'Archives',
    de: 'Archiv',
    short: 'Abgeschlossen oder ruhend',
    long: 'Alles, was gerade nicht aktiv ist: fertige Projekte, abgelegte Bereiche, alte Themen. Nichts geht verloren, es stört nur nicht mehr.',
    q: 'Nichts davon, aber zu schade zum Löschen?',
    fill: 'Leerer Kreis: am weitesten von der Handlung.',
    example: 'Umzug 2025',
  },
]

export const CODE = [
  {
    key: 'capture' as const,
    name: 'Capture',
    verb: 'Festhalten',
    what: 'Halte fest, was dich anspricht, nicht alles. Ein Satz zum Warum hilft später.',
    where: 'Neue Notiz mit N, Schnellerfassen auf der Startseite oder Datei ins Fenster ziehen.',
  },
  {
    key: 'organize' as const,
    name: 'Organize',
    verb: 'Einordnen',
    what: 'Sortiere nach Handlung, nicht nach Thema. Die Frage ist: Wofür brauche ich das?',
    where: 'In der Inbox mit Fortes vier Fragen, oder im Organize-Bereich jeder Notiz.',
  },
  {
    key: 'distill' as const,
    name: 'Distill',
    verb: 'Verdichten',
    what: 'Schicht für Schicht auf das Wesentliche: fett, markiert, in eigenen Worten. Immer dann, wenn du die Notiz wieder brauchst.',
    where: 'Im Distill-Bereich einer Notiz. Die App erinnert dich, wenn du sie in einem Projekt öffnest.',
  },
  {
    key: 'express' as const,
    name: 'Express',
    verb: 'Verwenden',
    what: 'Aus gesammeltem Wissen wird etwas Eigenes. Verdichtete Notizen sind die Bausteine.',
    where: 'Im Express-Bereich einer Notiz: in einen Projektentwurf einfügen, mit Link zurück.',
  },
]
