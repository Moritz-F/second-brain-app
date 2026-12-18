# Second Brain – eine Notizen-App, die durch die Methode führt

Bestehende Notizen-Apps wie Notion oder Obsidian *können* die Second-Brain-Methode von Tiago Forte (PARA, CODE, Progressive Summarization) abbilden, aber nur mit Vorwissen und Eigeninitiative. Gerade das Verdichten und Weiterverwenden von Notizen bleibt deshalb oft liegen.

Diese App entstand aus meiner Bachelorarbeit im Medieningenieur-Studium an der FH Kiel (2025). Dort habe ich das Konzept nutzerzentriert entwickelt: Interviews, Personas, Wireframes, Usability-Tests und High-Fidelity-Mockups in Figma. Hier ist die Weiterentwicklung als lauffähige Web-App.

**[Live-Demo ansehen](https://moritz-f.github.io/second-brain-app/)** (läuft im Browser und lässt sich als App installieren)

![Startseite](docs/startseite.png)

## Die Idee

Die App bringt Nutzer*innen aktiv durch den CODE-Kreislauf, statt nur leere Ordner anzubieten:

- **Capture:** schnell erfassen, als Text, Link oder importierte Datei. Alles landet zuerst in der Inbox.
- **Organize:** Die Inbox stellt Fortes Entscheidungsfragen von oben nach unten (Projekt, Bereich, Ressource, Archiv) und schlägt einen Ort vor. Ein Klick oder `Enter` übernimmt ihn.
- **Distill:** Progressive Summarization in Ebenen. Erst fett setzen, dann das Beste vom Fetten markieren, zuletzt eine Kernaussage in eigenen Worten. Ein Dichte-Meter zeigt, ob man im sinnvollen Bereich liegt.
- **Express:** Kernaussagen und Markiertes direkt in einen Projektentwurf übernehmen, mit Rücklink zur Ursprungsnotiz.

Jede Notiz zeigt in einer CODE-Leiste, wie weit sie im Prozess ist.

| Inbox mit Entscheidungsfragen | Geführtes Verdichten |
|---|---|
| ![Inbox](docs/inbox.png) | ![Distill](docs/distill.png) |

Heller und dunkler Modus:

![Startseite im dunklen Modus](docs/startseite-dunkel.png)

## Ausprobieren

**Online:** [moritz-f.github.io/second-brain-app](https://moritz-f.github.io/second-brain-app/). In Chrome oder Edge lässt sich die Demo über das Installieren-Symbol in der Adressleiste als App einrichten. Änderungen kommen beim nächsten Öffnen automatisch an, eine Neuinstallation ist nicht nötig.

Die App bringt Demo-Notizen mit und speichert alles nur lokal im Browser (localStorage). Nichts wird an einen Server übertragen, es gibt kein Tracking und keine externen Dienste. **Einstellungen → Demo zurücksetzen** stellt den Ausgangszustand wieder her.

**Lokal:** Voraussetzung ist eine aktuelle LTS-Version von [Node.js](https://nodejs.org).

```bash
npm install
npm run dev
```

Dann http://localhost:5180 öffnen.

Tastatur: `N` neue Notiz, `Strg K` Suche, `1` bis `4` wechselt den CODE-Bereich, in der Inbox `1` bis `4` oder `Enter` zum Einordnen.

## Technik

- Vite, React 19, TypeScript
- [Motion](https://motion.dev) für Animationen
- Design-Tokens als CSS-Variablen (`src/styles/tokens.css`), heller und dunkler Modus
- Schriften lokal über Fontsource: Atkinson Hyperlegible Next, Newsreader, Atkinson Hyperlegible Mono
- Keine Server-Komponente, keine Konten, keine Daten verlassen den Browser
- Installierbare Web-App (Manifest und Service Worker, Netz zuerst, offline nutzbar), automatisch über GitHub Actions auf GitHub Pages veröffentlicht

| Datei | Inhalt |
|---|---|
| `src/store.tsx` | Zustand, Speichern, Navigation |
| `src/lib/text.ts` | Textmodell (Absätze aus fetten und markierten Segmenten), Import |
| `src/components/NoteView.tsx` | Notiz mit CODE-Leiste |
| `src/components/DistillPanel.tsx` | Verdichten in Ebenen, Dichte-Meter |
| `src/components/Views.tsx` | Startseite, Inbox, PARA- und Projektseiten |
| `src/data/seed.ts` | Demo-Inhalte |

## Case Study

Die ausführliche Case Study mit Research, Designprozess und Testergebnissen: *Link folgt*.

## Status

Klickbarer Prototyp für Portfolio und Konzeptprüfung, kein fertiges Produkt. Es gibt keine Synchronisation und keine Mobile-App.

---

Moritz Frommelt
