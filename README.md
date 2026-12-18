# Second Brain – eine Notizen-App, die durch die Methode führt

Bestehende Notizen-Apps wie Notion oder Obsidian *können* die Second-Brain-Methode von Tiago Forte (PARA, CODE, Progressive Summarization) abbilden, aber nur mit Vorwissen und Eigeninitiative. Gerade das Verdichten und Weiterverwenden von Notizen bleibt deshalb oft liegen.

Diese App entstand aus meiner Bachelorarbeit im Medieningenieur-Studium an der FH Kiel (2025). Dort habe ich das Konzept nutzerzentriert entwickelt: Interviews, Personas, Wireframes, Usability-Tests und High-Fidelity-Mockups in Figma. Hier ist die Weiterentwicklung als lauffähige Web-App.

**[Live-Demo ansehen](https://moritz-f.github.io/second-brain-app/)** (läuft direkt im Browser, ohne Installation)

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

Einfach den Link öffnen: **[moritz-f.github.io/second-brain-app](https://moritz-f.github.io/second-brain-app/)**. Die App läuft vollständig im Browser, mehr braucht es nicht.

Die App bringt Demo-Notizen mit und speichert alles nur lokal im Browser (localStorage). Nichts wird an einen Server übertragen, es gibt kein Tracking und keine externen Dienste. **Einstellungen → Demo zurücksetzen** stellt den Ausgangszustand wieder her.

### Optional: als App installieren

Wer möchte, kann die Demo als App mit eigenem Icon und eigenem Fenster einrichten. Neue Versionen kommen beim nächsten Öffnen automatisch an, eine Neuinstallation ist nie nötig.

| Browser | So geht's |
|---|---|
| Chrome, Edge | Installieren-Symbol rechts in der Adressleiste |
| Safari auf dem Mac | Menü Ablage → Zum Dock hinzufügen |
| Safari auf iPhone und iPad | Teilen → Zum Home-Bildschirm |
| Firefox unter Windows | Web-App-Symbol in der Adressleiste (ab Firefox 143, nicht in der Microsoft-Store-Version) |
| Firefox auf Mac und Linux | Installieren wird noch nicht unterstützt, die Demo läuft dort einfach im Tab |

### Für Entwickler: lokal starten

Voraussetzung ist eine aktuelle LTS-Version von [Node.js](https://nodejs.org).

```bash
npm install
npm run dev
```

Dann http://localhost:5180 öffnen.

### Tastatur

`N` neue Notiz, `Strg K` Suche, `1` bis `4` wechselt den CODE-Bereich, in der Inbox `1` bis `4` oder `Enter` zum Einordnen.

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
