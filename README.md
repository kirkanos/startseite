# Startseite

Ein selbstgehostetes Link-Dashboard: Websites mit Screenshot-Vorschau und Kategorien
sammeln, über ein Webinterface pflegen, mit Passwortschutz und „Angemeldet bleiben".
Läuft als einzelner Docker-Container; alle Daten liegen in einem **Host-Verzeichnis**.

Geschrieben in **Go** — ein einzelnes statisches Binary, **kein Node, kein cgo**,
keine nativen Kompilier-Abhängigkeiten.

## Funktionen

- 🔒 **Passwortschutz** für das gesamte Dashboard (ein Master-Passwort)
- 🍪 **„Angemeldet bleiben"** — HMAC-signiertes Session-Cookie, 30 Tage
- 🖼️ **Echte Screenshot-Vorschau** jeder Seite (Chromium via chromedp)
- 🗂️ **Kategorien** mit Farben — anlegen, umbenennen, umfärben, löschen
- ↕️ **Drag & Drop** — Links sortieren und per Ziehen in andere Kategorien verschieben
- 🎛️ **Ansicht bearbeiten** — ein Modus (Knopf „Ansicht bearbeiten"), in dem sich
  das ganze Dashboard-Layout einrichten lässt:
  - **Kategorien anordnen** — Sektionen am Griff in der Übersicht verschieben
    (alternativ die Zeilen unter „Kategorien verwalten")
  - **Mehrere Kategorien pro Zeile** — die Breite jeder Sektion an ihrer rechten
    Kante ziehen; sie rastet in ein **12-Spalten-Raster** (3/12 bis 12/12).
    Was zusammen in 12 Spalten passt, steht nebeneinander
  - **Karten** — Spaltenzahl (automatisch oder 2–6) und Kartenbreite. Bei fester
    Spaltenzahl bekommt jede Sektion ihren Anteil, damit die Karten überall
    gleich breit bleiben
  - **Kartenform** — „Mit Vorschau" (Screenshot), „Kompakt" (einzeilig) oder
    „Kachel" (Titel oben, großes Symbol darunter — der Dashy-Look)
  - **Design** — „Wie das System", „Hell", „Dunkel" plus **22 Farbpaletten von
    Dashy** (Nord, Nord Frost, Dracula, Tokyo Night, Catppuccin, Gruvbox,
    Rosé Pine, Solarized hell/dunkel, Midnight, Zinc, Parchment, Aurora,
    Cyberpunk, Matrix, High Contrast, Callisto, Thebe, Crayola, Bee, Tiger,
    Raspberry Jam, Hacker Girl). Das Design gilt auch auf der öffentlichen
    Seite. Erzeugt mit `tools/gen-themes.py`, siehe unten
  - Alles liegt **in der Datenbank**, gilt also auf jedem Rechner gleich
- 🗂️ **Kategorien als Panel** — jede Kategorie ist ein eigener Kasten mit
  Kopfzeile und einer Kontur in ihrer Farbe; über den Pfeil links lässt sie sich
  **einklappen**. Der Zustand liegt in der Datenbank und gilt auf allen Geräten
- 🎨 **Symbole für Links und Kategorien** — statt des Favicons ein Symbol aus
  **selfh.st**, **dashboard-icons**, **simple-icons**, **Material Design Icons**,
  **Font Awesome**, ein **Emoji** oder eine eigene Bild-URL. Auswahl über einen
  Wähler mit Suche über rund 16.000 Symbole. Gewählte Symbole werden **einmal
  geholt und lokal abgelegt** (`data/icons/`) — das Dashboard lädt danach nichts
  mehr von fremden Servern und funktioniert auch ohne Internet
- ✏️ **Links bearbeiten** — URL, Titel, Kategorie, Symbol; Screenshot optional neu erzeugen
- 🌐 **Öffentliche Links** — einzeln als „öffentlich" markierbar; ohne Login sichtbar
- 🔞 **NSFW-Kategorien** — Kategorien lassen sich unter „Kategorien verwalten" als
  NSFW markieren. Sie sind im Dashboard standardmäßig ausgeblendet (Knopf „NSFW
  einblenden" in der Kategoriezeile), ihre Vorschauen bleiben unscharf bis zum
  Überfahren der Karte — und ohne Login sind sie **nie** sichtbar, auch dann nicht,
  wenn einzelne Links darin als öffentlich markiert sind
- 🚪 **Login optional** — die Einstiegsseite `/` zeigt ohne Login die öffentlichen Links, nach dem Login das volle Dashboard
- 🌍 **Deutsch / Englisch** — Umschalter „DE | EN" in der Kopfzeile; die Wahl wird im Cookie gemerkt
- 🔎 Suche und Kategorie-Filter (clientseitig, ohne Reload). Tastatur: `/`
  springt in die Suche, Enter öffnet den markierten ersten Treffer, Esc leert sie
- 💾 Daten (SQLite + Thumbnails) in einem **Host-Directory**, kein Docker-Volume

## Technik

| Bereich    | Wahl                                                          |
| ---------- | ------------------------------------------------------------ |
| Sprache    | Go (net/http, html/template — Standardbibliothek)            |
| Datenbank  | SQLite über `modernc.org/sqlite` (pure Go, kein cgo)         |
| Auth       | Master-Passwort (bcrypt) + HMAC-signiertes Cookie            |
| Thumbnails | `chromedp` (Chrome DevTools Protocol) → JPEG in `data/thumbnails/` |
| Deployment | Docker (Multi-Stage), Runtime auf `chromedp/headless-shell`  |

## Datenablage

```
data/
├── app.db            # SQLite-Datenbank (Links, Kategorien inkl. Layout & NSFW, Ansicht)
├── app.db-wal        # WAL-Journal
├── thumbnails/       # generierte Screenshot-Vorschauen (*.jpg)
└── icons/            # geholte Symbole; index/ enthält die Namenslisten für die Suche
```

## Symbole

Die Kennungen folgen denen von Dashy:

| Kennung            | Sammlung                          |
| ------------------ | --------------------------------- |
| `sh-jellyfin`      | [selfh.st](https://selfh.st/icons/) |
| `hl-jellyfin`      | dashboard-icons (Homarr Labs)     |
| `si-grafana`       | simple-icons (in Markenfarbe)     |
| `mdi-home`         | Material Design Icons             |
| `fa-solid-rocket`  | Font Awesome (auch `fas fa-rocket`) |
| `🚀`               | Emoji                             |
| `https://…/x.png`  | eigene Bild-URL                   |
| *(leer)*           | das automatisch geholte Favicon   |

Beim Speichern holt der Server das Symbol einmal und legt es unter
`data/icons/` ab; ausgeliefert wird danach nur noch lokal. Die Namenslisten für
die Suche kommen ebenfalls einmalig vom CDN und werden eine Woche lang
wiederverwendet. Nur der Auswahldialog selbst zeigt seine Vorschaubilder direkt
von der Quelle — 120 Symbole durch den eigenen Server zu schleusen wäre zu
langsam. Emoji brauchen gar kein Netz, ihre Liste (`static/emoji.json`) steckt im Binary.

Die Schrift (Atkinson Hyperlegible Next, SIL OFL 1.1) liegt ebenfalls in
`static/` und wird lokal ausgeliefert — auch dafür braucht die Seite kein Netz.

Alles, was ins Binary eingebettet wird, liegt in `static/` oder `templates/` —
die Auslieferung auf den Zielhost (`.woodpecker/pipeline.yaml`) kopiert genau
diese beiden Verzeichnisse plus die Go-Quellen. Ein weiteres Asset-Verzeichnis
würde dort fehlen und den Build brechen.

## Themes nachziehen

`static/themes.css` ist erzeugt. Um die Paletten gegen eine neuere Dashy-Version
aufzufrischen, dessen `src/styles/` besorgen und:

```
python3 tools/gen-themes.py <pfad-zu-dashy/src/styles> > static/themes.css
```

Übertragen werden nur Themes, die reine Farbpaletten sind. Themes mit eigenem
Struktur-CSS (glass, brutalist, neomorphic, material, minimal, glow) bleiben
außen vor — das sind eigene Layout-Konzepte, keine Farbsätze.

## Schnellstart (Docker, hinter Traefik)

Die `docker-compose.yml` ist für den Betrieb hinter einem **Traefik**-Reverse-Proxy
ausgelegt (externes Netzwerk `traefik-network`, TLS via `certresolver=default`).

1. **`.env` aus der Vorlage anlegen:**

   ```bash
   cp .env.sample .env
   ```

2. **Secret und Passwort-Hash erzeugen** und in die `.env` eintragen:

   ```bash
   openssl rand -hex 32                              # -> SESSION_SECRET
   docker compose run --rm web -hash "meinPasswort"  # -> APP_PASSWORD_HASH
   ```

   `SERVICE`, `HOST` und `PORT` in der `.env` an die eigene Umgebung anpassen.

3. **Starten:**

   ```bash
   docker compose up -d --build
   ```

   Erreichbar unter `https://$HOST`. Die Daten (SQLite + Thumbnails) landen im
   Host-Ordner `./data`.

### Nur lokal testen (ohne Traefik)

```bash
docker build -t startseite .
docker run --rm -p 8080:3000 \
  -e APP_PASSWORD_HASH="$(docker run --rm startseite -hash test)" \
  -e SESSION_SECRET=dev -v "$PWD/data:/data" startseite
# -> http://localhost:8080
```

## Lokale Entwicklung (ohne Docker)

Voraussetzung: Go 1.23+ und ein installiertes Chrome/Chromium.

```bash
go run . -hash "test"                 # Hash ausgeben, unten einsetzen
export APP_PASSWORD_HASH='...' SESSION_SECRET='dev' DATA_DIR=./data PORT=8090
# macOS: falls Chrome nicht gefunden wird:
# export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
go run .
```

Dann <http://localhost:8090> öffnen.

## Deployment (Woodpecker CI + sops)

Die Secrets liegen **verschlüsselt** als [`.env.enc`](.env.enc) im Repo (sops + age);
die Klartext-`.env` ist per `.gitignore` ausgeschlossen.

`.env` verschlüsseln (age-Key aus `$SOPS_AGE_KEY_FILE`):

```bash
sops --encrypt --age "$(cat "$SOPS_AGE_KEY_FILE" | ggrep -oP 'public key: \K(.*)')" \
  --input-type dotenv --output-type dotenv --output .env.enc .env
```

Die Pipeline [`.woodpecker/pipeline.yaml`](.woodpecker/pipeline.yaml) läuft bei Push
auf `main` und

1. entschlüsselt `.env.enc` → `.env` (sops, age-Key aus Secret `sops_age_key`),
2. lädt den Build-Kontext (Go-Quellen, `templates/`, `static/`, Compose, `.env`)
   per `scp` nach `/services/$SERVICE/` auf `ssh_host_local` und installiert die
   systemd-Unit aus `template.service`,
3. startet den Dienst neu — der Container wird **auf dem Zielhost** gebaut
   (`docker compose up --build --pull always` via systemd).

Benötigte Woodpecker-Secrets: `sops_age_key` (privater age-Key) und `ssh_host_local`
(Ziel `user@host` für SSH auf Port 822).

## Konfiguration (Umgebungsvariablen)

| Variable            | Bedeutung                                                        |
| ------------------- | --------------------------------------------------------------- |
| `SERVICE`           | Dienstname (Container, Traefik-Router, Deploy-Verzeichnis)      |
| `HOST`              | öffentliche Domain für Traefik (z. B. `start.kirkanos.net`)     |
| `APP_PASSWORD_HASH` | bcrypt-Hash des Master-Passworts (Pflicht)                     |
| `SESSION_SECRET`    | Secret zum Signieren des Session-Cookies (Pflicht)            |
| `DATA_DIR`          | Datenverzeichnis; im Container `/data`, lokal z. B. `./data`   |
| `PORT`              | HTTP-Port (Standard 3000; = Traefik-Ziel-Port)                 |
| `CHROME_PATH`       | Pfad zum Browser-Binary (im Container gesetzt; lokal optional) |

## Hinweise

- **Kein CSRF-Sonderfall:** Die Formulare funktionieren unter jeder Adresse
  (localhost, LAN-IP, Hostname) ohne Konfiguration. Der Schutz kommt vom
  `SameSite=lax`-Session-Cookie — bei Cross-Site-POSTs schickt der Browser das
  Cookie nicht mit, und alle ändernden Aktionen sind POST.
- Hinter einem HTTPS-Reverse-Proxy setzt der Proxy den Header `X-Forwarded-Proto:
  https`; dann werden die Cookies automatisch als `Secure` markiert.
- Passwort ändern = neuen Hash erzeugen, `APP_PASSWORD_HASH` aktualisieren, Container neu starten.
- **NSFW ist kein Zugriffsschutz für Fremde am selben Rechner:** Der Filter greift
  serverseitig für Besucher ohne Login (Links *und* Thumbnails). Wer angemeldet ist,
  kann die Kategorien jederzeit einblenden — der Zustand liegt wie die übrige
  Ansicht in der Datenbank und gilt damit auf allen Geräten.

## Lizenz

Lizenziert unter der [Apache License 2.0](LICENSE).

© 2026 [kirkanos](https://www.kirkanos.net)
