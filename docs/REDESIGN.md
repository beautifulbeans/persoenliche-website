# Abnahme des Portfolios

Stand 23. Dezember 2026 · Lokale Astro-Produktionsvorschau · Git-Branch `codex/editorial-motion`

## Umsetzung

Die Gewichtung von 40 % Editorial Minimalism, 30 % Apple-inspirierter Präzision und 30 % Creative Developer Portfolio dient als gestalterische Orientierung. Sie zeigt sich im Satz der Texte, im Bewegungsverhalten und in den persönlichen Interaktionen.

- [x] **01 Gestaltung** · Cormorant Garamond und Manrope, Graphit, warmes Weiß, Rot und eine eigene dunkle Ansicht. Die Seiten nutzen lokale Schriften und Symbole.
- [x] **02 Einstieg** · Der Name und die feinen Linien reagieren auf Zeiger, Berührungen und Scrollen. Das FD-Monogramm öffnet den Status. Porträt und Werbetext entfallen.
- [x] **03 Navigation** · Auf dem Handy stehen Beruf, Studium und Privat im Einstieg. Sobald die Linie über den Links den oberen Rand der sichtbaren Seite erreicht, übernimmt das Kapitelmenü im Header. Die Bachelorarbeit lässt sich direkt auswählen. Das FD-Menü und der Briefumschlag bleiben erreichbar. Die Sprache wechselt man mobil im Footer, am Desktop auch im Header.
- [x] **04 Werdegang** · Beide Rollen bei DERTOUR Austria und die frühere Tätigkeit bei den Landkreis Passau Gesundheitseinrichtungen sind direkt sichtbar. Die Aufgaben sind nummeriert. Bei ChatGPT Ads stehen Sujetgestaltung und Budgetverteilung. Lange Rückseiten öffnen am Textanfang. Der 11 × 12 Pixel kleine Pfeil neben der aktuellen Position hat eine 44 × 44 Pixel große Tippfläche. Er spielt den früheren Klang aus `3e38f00` ab. Die Tonfolge, die Wellenform und die Lautstärke sind unverändert.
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
| Leistung, drei Läufe | 100 / 100 / 100 | 100 / 100 / 100 |
| Barrierefreiheit, Best Practices, SEO | jeweils 100 in allen Läufen | jeweils 100 in allen Läufen |
| LCP, Median | 1,21 s | 0,33 s |
| LCP, Spanne | 1,21 bis 1,45 s | gerundet durchgehend 0,33 s |
| CLS | 0 in allen Läufen | 0 in allen Läufen |
| Blockierzeit, Spanne | 0 bis 39 ms | 0 ms |
| Übertragene Daten je Start | ca. 197 KiB | ca. 325 KiB |

Nach der Anpassung des ersten Soundstarts folgte ein Kontrolllauf pro Profil. Beide ergaben erneut 100 Punkte in allen vier Kategorien und CLS 0. Der LCP lag bei 1,21 s mobil und 0,33 s am Desktop.

Eine frühere mobile Zwischenfassung dieses Redesigns erreichte im selben Laborprofil 86 Punkte, 3,10 Sekunden LCP, 325 ms Blockierzeit und 339 KiB. Zu den Änderungen gehören das Vorladen der beiden Schriftarten, eine kleinere Auswahl an Symbolen und das spätere Berechnen der Linienverformung. Die Zwischenmessung stammt aus der lokalen Entwicklung. Für die öffentlich erreichbare Seite liegt kein vergleichbarer Messlauf vor.

### Bedienung und Bewegung

- **Navigation und Scrollen** · In Chrome bei 1440 × 900 und emulierten 390 × 844 mit doppelter Pixeldichte wurden je 90 Bildintervalle beim Scrollen in beide Richtungen und im Werdegang gemessen. Der Browser lieferte 59,3 bis 60 Animationsaufrufe pro Sekunde. Das 95. Perzentil lag bei höchstens 16,8 ms. Gemessen wurde der Rhythmus von `requestAnimationFrame`. Der Kontaktlink blieb beim Scrollen horizontal an derselben Stelle.
- **Eingaben** · Beim Test von Status, Navigation, Klang, Karten und Kontakt lag der Median der Event Timing API bei 32 ms mobil und 16 ms am Desktop. Die Messschwelle betrug 16 ms. Ein erster Tipp auf den Level-up-Pfeil brauchte in Chrome vor der letzten Anpassung 232 bis 248 ms. Das Anlegen des AudioContext blockierte den Hauptthread. Bei Browsern mit `scheduler.yield()` kann die Animation jetzt vor diesem Schritt starten. Die Nachprüfung mit Bildaufzeichnung zeigte 40 ms bis zur sichtbaren Rückmeldung beim ersten mobilen Tipp. Der Browser gab während der Audioinitialisierung weiter Bilder aus. Die Tonausgabe selbst kann beim ersten Mal später einsetzen. In der Stichprobe dauerte die Initialisierung in Chrome bis zu 269 ms. In WebKit lief der Klang ebenfalls an. Die Stichproben ersetzen keine INP-Felddaten.
- **Tea Trail** · Zwei vollständige Testläufe des 3D-Spiels auf dem M1 erreichten 60,0 Bilder/s am Desktop und 58,9 Bilder/s mit Touch-Emulation. Vite weist auf die Größe des separaten Spielmoduls von rund 3,4 MiB hin. Die Startseite lädt das Vorschaubild. Erst nach dem Spielstart kommen die 3D-Engine und das Modell hinzu.

## Funktionsprüfung

| Prüfung | Erfolgreiche Tests |
| --- | ---: |
| Design, Touch, Tastatur, beide Sprachen, Kapitelwechsel, Galerie und Leser in Chrome und WebKit | 52 |
| Mobile Navigation, Karten auf kleinen Displays und Level-up-Klang in Chrome und WebKit | 10 |
| Spiellogik der Kartenspiele | 24 |
| Karten und weitere Browserabläufe | 31 |
| Tea Trail mit Bedienung, Physik und Fortschritt | 29 |
| Tea Trail in der Produktionsvorschau | 2 |
| Tea Trail mit Zeitmessung über eine Runde | 2 |
| **Gesamt** | **150** |

Die 150 Tests zählen jeden Testfall je Browser einmal. Nach Korrekturen wurden die jeweils betroffenen Tests wiederholt. Die Layoutprüfung der acht Seiten deckte Deutsch und Englisch mit je acht Fenstergrößen ab. Die Startseite wurde zusätzlich bei 14 Größen von 320 × 568 bis 1440 × 900 in Chrome und WebKit geprüft, einschließlich Handy-Querformat. Die Prüfung umfasst die Sprungmarken, die freie Fläche zwischen Welle und Kapiteln, beide Menüzustände und den Wechsel über die mobile Breitenbegrenzung.

Bei der ersten Prüfung mit axe-core 4.14.1 fiel eine doppelte Kontaktbeschriftung auf. Nach der Korrektur gab es in den geprüften Ansichten keine weiteren Meldungen. Dazu gehörten der mobile Einstieg, das geöffnete Menü, eine Kartenrückseite und die breite Ansicht jeweils in Deutsch und Englisch. Die statische Prüfung umfasste 344 Quell- und Zielpaare, Bildpfade, IDs, Referenzen für Hilfstechnologien und JSON-LD.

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
