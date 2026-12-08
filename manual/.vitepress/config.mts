import { defineConfig } from 'vitepress';

const repo = 'https://github.com/mfreimueller/ParsonXam';

// The manual is published inside the student app's GitHub Pages site, under /<repository>/handbuch/.
// The workflow sets MANUAL_BASE; locally (npm run dev) it is served at the root.
const base = (process.env.MANUAL_BASE ?? '/') as `/${string}/` | '/';

export default defineConfig({
  lang: 'de-AT',
  title: 'ParsonXam Handbuch',
  description: 'Handbuch für Lehrkräfte: Wiederholungen mit Parsons-Puzzles erstellen, durchführen und auswerten.',
  base,
  cleanUrls: true,
  head: [['link', { rel: 'icon', href: `${base}icon.svg` }]],
  themeConfig: {
    logo: '/icon.svg',
    nav: [
      { text: 'Überblick', link: '/ueberblick' },
      { text: 'GitHub', link: repo }
    ],
    sidebar: [
      {
        text: 'Erste Schritte',
        items: [
          { text: 'Überblick', link: '/ueberblick' },
          { text: 'Anmelden', link: '/anmelden' },
          { text: 'Klassen und Kolleg:innen', link: '/klassen' }
        ]
      },
      {
        text: 'Wiederholungen erstellen',
        items: [
          { text: 'Prüfung anlegen und veröffentlichen', link: '/pruefungen' },
          { text: 'Zeilen-Puzzles', link: '/zeilen-puzzles' },
          { text: 'Code-Vorlagen', link: '/code-vorlagen' },
          { text: 'Import aus JSON und mit KI', link: '/import' }
        ]
      },
      {
        text: 'Im Unterricht',
        items: [
          { text: 'Ablauf für Schüler:innen', link: '/schueler' },
          { text: 'Ergebnisse und Export', link: '/ergebnisse' },
          { text: 'Häufige Fragen', link: '/fragen' }
        ]
      },
      {
        text: 'Für die Technik',
        items: [{ text: 'Einrichten und betreiben', link: '/einrichten' }]
      }
    ],
    socialLinks: [{ icon: 'github', link: repo }],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Suchen', buttonAriaLabel: 'Suchen' },
          modal: {
            displayDetails: 'Details anzeigen',
            resetButtonTitle: 'Suche zurücksetzen',
            backButtonTitle: 'Suche schließen',
            noResultsText: 'Keine Ergebnisse für',
            footer: { selectText: 'auswählen', navigateText: 'navigieren', closeText: 'schließen' }
          }
        }
      }
    },
    outline: { label: 'Auf dieser Seite' },
    docFooter: { prev: 'Zurück', next: 'Weiter' },
    darkModeSwitchLabel: 'Design',
    sidebarMenuLabel: 'Menü',
    returnToTopLabel: 'Nach oben'
  }
});
