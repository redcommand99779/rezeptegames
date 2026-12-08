# Rezepte-Spiele

Minispiele zur Rezeptseite (`redcommand99779/websiterezepte`). Statisch, nur HTML/CSS/vanilla JS, gehostet auf GitHub Pages unter `https://redcommand99779.github.io/rezeptegames/`.

- `index.html`: Startseite mit Münzstand und Spielkarten
- `spiele/`: `memory`, `2048`, `snake`, `vier` (Vier gewinnt gegen den Computer, Minimax-Idee aus AppHub), `wort` (Wort-Rätsel mit Küchenwörtern), `fangen` (Zutaten fangen), `schieben` (Schiebepuzzle), je `.html` + `.js`, alle am Handy bedienbar (Tippen, Wischen, Steuerkreuz, Schüssel mit dem Finger). Neues Spiel: HTML aus einer bestehenden Spielseite kopieren, Karte in `index.html`, am Rundenende `coinsGutschreiben(...)` und `spielRunde("name")` aufrufen.
- `coins.js`: Münzstand. Liegt im Browser (`localStorage`, Schlüssel `rezeptecoins`). Beide Seiten liegen unter derselben Hauptadresse (`redcommand99779.github.io`) und können ihn gemeinsam lesen. Der Wert ist nicht fälschungssicher, es ist ein Spiel.
- Abzeichen: Titel nach insgesamt gesammelten Coins (`rezeptecoinsGesamt` in `localStorage`, Liste `ABZEICHEN` in `coins.js`, identisch mit `websiterezepte/app.js`), auf der Startseite neben dem Münzstand.
- `stats.js`: GoatCounter-Zählung, dasselbe Konto (`theredcommand`) wie die Rezeptseite. Aufrufe heißen dort `rezeptegames/<Seite>`, Spielrunden `runde/<Spiel>` (die Spiele rufen am Rundenende `spielRunde("name")` auf).
- `bilder/hintergrund.jpg` (Logo als abgedunkelter Hintergrund der Startseite, `<body class="startseite">`), `bilder/vorschau.jpg` (1200×630 für geteilte Links), `favicon.png`/`apple-touch-icon.png` (Ausschnitt aus dem Logo). Das Logo hat der Nutzer selbst erstellt.
- `schriften/typodermic/`: Nasalization mit Lizenz-PDF (selbst gehostet, wie auf der Rezeptseite)

## Coins pro Runde

| Spiel | Coins |
|---|---|
| Memory | 5 fürs Durchspielen, bis +10 für wenige Züge |
| 2048 | 1 pro 100 Punkte, höchstens 25 (Auszahlung beim Ende oder bei "Neue Runde") |
| Snake | 1 pro Apfel, höchstens 30 |
| Vier gewinnt | Sieg 5 / 12 / 20 (leicht / mittel / schwer), Remis 3 |
| Wort-Rätsel | 4 + 3 pro nicht gebrauchtem Versuch (bis 22), verloren 0 |
| Zutaten fangen | 1 pro Zutat, höchstens 30 |
| Schiebepuzzle | 20 minus 1 je 10 Züge, mindestens 5 |

## Lokal testen

Beide Seiten brauchen einen Webserver. Im Rezeptseiten-Ordner definiert `.claude/launch.json` die Konfiguration `rezeptegames` (`python -m http.server 8124 --directory ..\rezeptegames`). Lokal haben beide Seiten verschiedene Ports und teilen den Münzstand nicht, erst online.
