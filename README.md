# Persönliche Website

Das persönliche Portfolio von Fabian Deragisch in Deutsch und Englisch. Die Seite verbindet den beruflichen Werdegang und die Bachelorarbeit mit Fotografie, Tee, Training, Musik und Spielen.

[Umsetzung, Prüfergebnisse und Grenzen der Messungen](docs/REDESIGN.md) · [Titelmotiv der Bachelorarbeit](docs/TITELBILD.md)

## Lokal starten

```sh
npm ci
npm run dev
```

Die Produktionsvorschau lässt sich nach `npm run build` mit `npm run preview -- --host 127.0.0.1 --port 4328` öffnen. Die Inhalte der Laufbahn und die Erkenntnisse zur Bachelorarbeit stehen in `src/data/profile.ts`, die englischen Übersetzungen in `src/scripts/i18n.ts`.

## Datenschutz im Repository

Dieses Repository enthält ausschließlich Inhalte, die für eine öffentliche Website freigegeben werden können. Vollständige Adresse, Geburtsdatum, Familienstand, private Telefonnummer und unbearbeitete Lebenslaufdateien werden nicht im Projekt gespeichert.

Vor einem Push entfernt `npm run sanitize:images` EXIF-, XMP- und IPTC-Metadaten aus den JPG-Quelldateien, ohne die komprimierten Bilddaten neu zu berechnen.

Pushes auf `main` werden über GitHub Actions automatisch als GitHub Pages veröffentlicht.

## Darstellung prüfen

`npx playwright install chromium webkit` installiert die Testbrowser. `npm run test:design` prüft die Navigation, den Werdegang, den Kapitelwechsel, die Galerie, die Bachelorarbeit und die persönlichen Interaktionen in Chromium und WebKit. Dazu gehören die Tastaturbedienung, Touch-Gesten, beide Sprachen und reduzierte Bewegung. Über `DESIGN_REVIEW_URL` lässt sich eine laufende Produktionsvorschau prüfen.

`npm run test:cards` prüft die Spielregeln von Durak, Arschloch, Neunerln und Poker. `npm run test:cards:browser` prüft die Bedienung am virtuellen Spieltisch und weitere Abläufe auf der Website.

## Tea Trail

Das 3D-Minispiel unter `/tea-trail/` hat drei zunehmend schwierigere Level mit 15, 20 und 25 Sekunden. Im sanften Modus gibt es je 20 Sekunden mehr. Nummerierte Wegmarken, bewegliche Hindernisse und mindestens 80/85/90 % Tee bestimmen den Aufstieg. Die letzten acht Versuche bleiben nur in der Browsersitzung gespeichert, ohne Cookies oder Konto. Die Startseite lädt das zur Bildschirmgröße passende Vorschaubild erst in der Nähe des Spielabschnitts. Spielwelt, Rendering und Physik starten erst nach einem Klick auf der Spielseite.

`npm run test:tea-trail` prüft Physik, Desktop- und Touchbedienung sowie Sensor- und Speicher-Fallbacks. `npm run tea-trail:assets` erzeugt das komprimierte Atelier neu. Aufbau, Messwerte, alle geänderten Dateien und bekannte Grenzen stehen in [docs/TEA_TRAIL.md](docs/TEA_TRAIL.md).
