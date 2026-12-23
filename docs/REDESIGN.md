# Abnahme des Portfolios

Stand 23. Dezember 2026 · Lokale Astro-Produktionsvorschau · Git-Branch `codex/editorial-motion`

## Umsetzung

Die Gewichtung von 40 % Editorial Minimalism, 30 % Apple-inspirierter Präzision und 30 % Creative Developer Portfolio dient als gestalterische Orientierung. Sie zeigt sich im Satz der Texte, im Bewegungsverhalten und in den persönlichen Interaktionen.

- [x] **01 Gestaltung** · Cormorant Garamond und Manrope, Graphit, warmes Weiß, Rot und eine eigene dunkle Ansicht. Die Seiten nutzen lokale Schriften und Symbole.
- [x] **02 Einstieg** · Der Name und die feinen Linien reagieren auf Zeiger, Berührungen und Scrollen. Das FD-Monogramm öffnet den Status. Porträt und Werbetext entfallen.
- [x] **03 Navigation** · Native Sprungmarken, aktive Kapitelanzeige und kurze Beschriftungen auf schmalen Geräten. Ein Sprachwechsel führt zum gelesenen Abschnitt.
- [x] **04 Werdegang** · Beide Rollen bei DERTOUR Austria, der Aufstieg zum Specialist E-Commerce und die frühere Tätigkeit bei den Landkreis Passau Gesundheitseinrichtungen sind direkt sichtbar. Bei ChatGPT Ads stehen Sujetgestaltung und Budgetverteilung. Die Rückseiten vertiefen unter anderem Analyse, CRM und Gestaltung. Der kurze Klang spielt nur auf Wunsch.
- [x] **05 Studium** · Studium und Schule bleiben Teil der Chronologie. Das Buch zu „Kreative Synergien“ lässt sich wenden. Die Leseansicht zeigt die unveränderte Arbeit und verlinkt direkt auf das PDF. Das neue [Titelmotiv](TITELBILD.md) gehört zur Website.
- [x] **06 Kapitelwechsel** · Eine Linie öffnet sich über der Discokugel aus der Serie „Radio Rudina Set“. Beim Weiterscrollen wandert das Bild in den Sucher, beim Zurückscrollen läuft die Bewegung rückwärts.
- [x] **07 Persönliches** · Auslöser, Filmsimulationen, Galerie, Aufgießen, Trainingssätze, Plattenspieler mit acht Alben, bewegliche Spielkarten, vier Kartenspiele, Tea Trail und die Brieftaube am Kontaktbereich.
- [x] **08 Zugänglichkeit und Ladezeit** · Deutsche und englische Oberfläche, Tastaturbedienung, reduzierte Bewegung, Bilder in passenden Größen, strukturierte Daten und getrennt geladene Spiele.
- [x] **09 Abnahme** · Das Projekt baut acht Seiten. Die Tests unten dokumentieren den geprüften Umfang.

## Richtwerte und Messungen

Als Orientierung gelten etwa 90 Punkte für die Desktop-Leistung, 85 bis 90 oder mehr für Mobilgeräte und möglichst 95 oder mehr für die übrigen Kategorien. Das Ziel für den größten sichtbaren Inhalt (LCP) liegt bei höchstens 2,5 Sekunden und für unerwartete Layoutverschiebungen (CLS) bei höchstens 0,1. Bedienbarkeit, Bilder und die Wirkung der Animationen haben Vorrang vor einzelnen zusätzlichen Punkten.

### Startseite

Lighthouse 13.9.1 in Chrome 153 auf einem Mac mit Apple M1, jeweils drei getrennte Läufe im Wechsel. Gemessen wurde die deutsche Startseite unter `http://127.0.0.1:4328/?lang=de` mit der gebauten Fassung, ohne parallele Browsertests. Die Profile simulieren Netzwerk und CPU. Mobil waren 412 × 823 CSS-Pixel, 1,75-fache Pixeldichte, 150 ms RTT, 1,64 Mbit/s und vierfache CPU-Verlangsamung eingestellt. Am Desktop waren es 1350 × 940, einfache Pixeldichte, 40 ms RTT, 10,24 Mbit/s und normale CPU-Geschwindigkeit.

| Messgröße | Mobil | Desktop |
| --- | --- | --- |
| Leistung, drei Läufe | 100 / 98 / 100 | 96 / 100 / 100 |
| Barrierefreiheit, Best Practices, SEO | jeweils 100 in allen Läufen | jeweils 100 in allen Läufen |
| LCP, Median | 1,21 s | 0,33 s |
| LCP, Spanne | 1,21 bis 1,66 s | 0,33 bis 0,34 s |
| CLS | 0 in allen Läufen | 0 in allen Läufen |
| Blockierzeit, Spanne | 0 bis 99 ms | 0 bis 161 ms |
| Übertragene Daten je Start | ca. 194 KiB | ca. 322 KiB |

Eine frühere mobile Zwischenfassung dieses Redesigns erreichte im selben Laborprofil 86 Punkte, 3,10 Sekunden LCP, 325 ms Blockierzeit und 339 KiB. Zu den Änderungen gehören das Vorladen der beiden Schriftarten, eine kleinere Auswahl an Symbolen und das spätere Berechnen der Linienverformung. Die Zwischenmessung stammt aus der lokalen Entwicklung. Für die öffentlich erreichbare Seite liegt kein vergleichbarer Messlauf vor.

### Bedienung und Bewegung

- **Eingaben** · Je 14 Aktionen mit Maus oder Touch in Chrome, unter anderem Status, Werdegang, Buch, Kamera, Tee, Training, Vinyl und Karten. Der Median der von der Event Timing API gemeldeten Interaktionen betrug in beiden Ansichten 32 ms. Die Messschwelle betrug 16 ms. Mobil wurden 14, am Desktop 13 Interaktionen gemeldet. Mobil lag der höchste Wert bei 72 ms.
- **Kamera** · Ein einzelner Desktop-Messwert von 640 ms am Auslöser fiel auf. Vier weitere Auslösungen im selben Build mit Bildwechsel, zwei Filmsimulationen und schnellem erneutem Auslösen lagen bei 16 bis 32 ms. Die Ursache des einzelnen hohen Wertes ist offen. Die Eingabezeiten sind lokale Stichproben. Ein belastbarer INP-Wert braucht echte Besuche.
- **Animationen** · In Chrome bei 1440 × 900 und emulierten 390 × 844 mit doppelter Pixeldichte wurden je 90 Bildintervalle für Ruhe, Linien, Karriere, Fotoübergang und Plattenspieler erfasst. Der Browser lieferte im Mittel rund 60 Animationsaufrufe pro Sekunde. Das 95. Perzentil lag bei höchstens 16,8 ms. Das misst den Rhythmus von `requestAnimationFrame`, keine garantierte Bildrate auf echten Smartphones.
- **Tea Trail** · Zwei vollständige Testläufe des 3D-Spiels auf dem M1 erreichten 59,3 Bilder/s am Desktop und 58,8 Bilder/s mit Touch-Emulation. Vite weist auf die Größe des separaten Spielmoduls von rund 3,4 MiB hin. Die Startseite lädt das Vorschaubild. Erst nach dem Spielstart kommen die 3D-Engine und das Modell hinzu.

## Funktionsprüfung

| Prüfung | Erfolgreiche Tests |
| --- | ---: |
| Design, Touch, Tastatur, beide Sprachen, Kapitelwechsel, Galerie und Leser in Chromium und WebKit | 52 |
| Spiellogik der Kartenspiele | 24 |
| Karten und weitere Browserabläufe | 31 |
| Tea Trail mit Bedienung, Physik und Fortschritt | 29 |
| Tea Trail in der Produktionsvorschau | 2 |
| Tea Trail mit Zeitmessung über eine Runde | 2 |
| **Gesamt** | **140** |

Die Prüfung mit axe-core 4.14.1 fand in den 32 geprüften Ausgangsansichten der acht Seiten keine Verstöße. Geprüft wurden Deutsch und Englisch bei 390 × 844 und 1440 × 900, einmal hell und einmal dunkel pro Breite, mit reduzierter Bewegung. Interne Linkziele, Bildpfade, IDs, Referenzen für Hilfstechnologien und JSON-LD wurden in der statischen Ausgabe geprüft. Die Layout- und Bedienprüfungen deckten auch Hoch- und Querformat, schmale Displays und Detailansichten ab.

Die Ergebnisse gelten für die lokale Vorschau auf diesem Mac. Playwright-WebKit und die mobilen Ansichten sind Annäherungen an Safari und Smartphones. Die reale Netzwerklatenz nach einer Veröffentlichung, physische Geräte und eine vollständige manuelle Prüfung mit Screenreader sind nicht abgedeckt.

## Lokal nachvollziehen

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4328
```

Die folgenden Befehle verwenden die Vorschau oder starten für die Spielphysik den Entwicklungsserver. Sie setzen installierte Playwright-Browser voraus.

```sh
DESIGN_REVIEW_URL=http://127.0.0.1:4328 npm run test:design
npm run test:cards
CARD_GAMES_URL=http://127.0.0.1:4328 npm run test:cards:browser
TEA_TRAIL_URL=http://127.0.0.1:4340 TEA_TRAIL_PERF=1 npm run test:tea-trail -- browser.spec.ts physics.spec.ts progression.spec.ts performance.spec.ts
TEA_TRAIL_URL=http://127.0.0.1:4328 TEA_TRAIL_PRODUCTION=1 npm run test:tea-trail -- production.spec.ts
```
