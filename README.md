# NBA Analytics: Gewinnen Dreier Spiele?

Datenprojekt von der Datenquelle über Power BI bis zur automatisierten Veröffentlichung.

**Fragestellung:** Welche Teamstatistiken (Dreierquote, Turnovers, Rebounds, Tempo, Offensive/Defensive Rating) hängen am stärksten mit Siegen zusammen?
Deskriptive Analyse und KPIs – keine ML erforderlich.

## 🌐 Live-Demo

Die statische Webseite ist auf Vercel deployed:

👉 https://nba-analytics-site.vercel.app/

## Architektur

```text
NBA Stats API (nba_api)
        │
        ▼
Python (extract → transform → validate)
        │
        ▼
CSV-Dateien (lokal, data/processed/)
        │
        ▼
Power BI Desktop (CSV-Import, DAX, 4 Dashboard-Seiten)

GitHub Actions: Tests ausführen, site/ bauen
        │
        ▼
Vercel (statische Webseite deployen)
```

## Projektstruktur

```text
nba-analytics/
├── .github/
│   └── workflows/
│       └── ci.yml               # CI/CD: Tests ausführen, site/ für Vercel bereitstellen
├── src/
│   ├── __init__.py
│   ├── extract.py               # NBA-API-Abruf + CSV-Cache
│   ├── transform.py             # Bereinigung, 3 Tabellen, Validierung
│   ├── load.py                  # Datenbank-Load (bereitgestellt, aktuell nicht genutzt)
│   └── pipeline.py              # CLI-Einstiegspunkt (schreibt data/processed/*.csv)
├── sql/
│   └── schema.sql               # Tabellen + View v_team_season (für spätere Supabase-Nutzung)
├── tests/
│   └── test_transform.py        # 5 Unit-Tests (Datenqualität & Transformation)
├── data/
│   ├── raw/                     # NBA-API CSV-Cache (gitignored)
│   └── processed/               # Bereinigte CSVs (gitignored)
├── powerbi/
│   ├── nba-analytics.pbix       # Power-BI-Desktop-Datei (lokal erstellt)
│   ├── DAX_MEASURES.md          # DAX-Measures (Win %, 3P %, Ratings)
│   ├── DASHBOARD_PAGES.md       # 4 Dashboard-Seiten (Layout & Visuals)
│   └── POWER_QUERY.md           # Hinweise zum CSV-Import in Power BI
├── pdf_datei/
│   └── nba-analytics.pdf        # Export aller 4 Power-BI-Seiten als PDF
├── site/
│   ├── index.html               # Statische Webseite für Vercel
│   ├── style.css                # Styles der Webseite
│   └── script.js                # Interaktivität der Webseite
├── docs/                        # Screenshots (optional)
├── .env.example                 # Vorlage (wird aktuell nicht für Supabase benötigt)
├── .gitignore
├── requirements.txt             # Python-Abhängigkeiten
└── README.md                    # Diese Datei
```

## Schnellstart

### 1. Umgebung einrichten

```powershell
# Windows PowerShell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Tests laufen lassen

```bash
pytest tests/ -v
```

Erwartet: `5 passed`

### 3. Daten von der NBA-API laden (lokal, ohne Datenbank)

Lädt die Saison 2024-25 von der NBA-API und schreibt bereinigte CSVs nach `data/processed/`:

```bash
python -m src.pipeline --seasons 2024-25 --no-load
```

Für die letzten 5 Saisons einfach ohne `--seasons` ausführen:

```bash
python -m src.pipeline --no-load
```

### 4. Power BI Desktop anbinden

Power BI liest direkt aus den CSV-Dateien in `data/processed/`:

1. **Daten abrufen → Text/CSV**
2. `teams.csv`, `games.csv` und `team_game_stats.csv` aus `data/processed/` auswählen
3. Datentypen anpassen (z. B. `possessions` als Dezimalzahl, nicht als Text)
4. Beziehungen erstellen:
   - `teams[team_id]` → `team_game_stats[team_id]`
   - `games[game_id]` → `team_game_stats[game_id]`
5. DAX-Measures erstellen (siehe `powerbi/DAX_MEASURES.md`)
6. 4 Dashboard-Seiten bauen (siehe `powerbi/DASHBOARD_PAGES.md`)

### 5. PDF-Export & Webseite

- Die 4 Power-BI-Seiten wurden als PDF exportiert: `pdf_datei/nba-analytics.pdf`
- Die statische Webseite liegt in `site/` und ist auf Vercel deployed

### 6. Deployment auf Vercel (eigenes Projekt)

1. Code auf GitHub pushen
2. Bei [vercel.com](https://vercel.com) anmelden und das GitHub-Repository verbinden
3. **Root Directory** auf `site` setzen
4. Vercel deployed automatisch bei jedem Push auf `master`

> **Hinweis:** Vercel liefert nur den Inhalt von `site/` aus. Dateien außerhalb (z. B. `powerbi/`, `pdf_datei/`) sind auf der Live-Seite nicht erreichbar. Alles, was die Webseite verlinkt oder anzeigt (PDF, Screenshots), muss daher in `site/` liegen.

## Datenmodell

CSV-Dateien in `data/processed/`:

### `teams.csv`

| Spalte | Beschreibung |
|---|---|
| `team_id` | NBA-Team-ID |
| `abbreviation` | Team-Kürzel (z. B. BOS) |
| `team_name` | Vollständiger Teamname |

### `games.csv`

| Spalte | Beschreibung |
|---|---|
| `game_id` | Spiel-ID |
| `game_date` | Spieltermin |
| `season` | Saison, z. B. „2024-25“ |
| `home_team_id` | Heim-Team |
| `away_team_id` | Auswärts-Team |
| `home_pts` | Heim-Punkte |
| `away_pts` | Auswärts-Punkte |

### `team_game_stats.csv`

| Spalte | Beschreibung |
|---|---|
| `game_id` | Spiel |
| `team_id` | Team |
| `is_home` | Heimspiel? |
| `win` | Sieg? |
| `pts` | Eigene Punkte |
| `opp_pts` | Gegnerische Punkte |
| `fgm` / `fga` | Feldwürfe getroffen / versucht |
| `fg3m` / `fg3a` | Dreier getroffen / versucht |
| `ftm` / `fta` | Freiwürfe getroffen / versucht |
| `oreb` / `dreb` / `reb` | Offensiv-/Defensiv-/Gesamt-Rebounds |
| `ast` | Assists |
| `stl` | Steals |
| `blk` | Blocks |
| `tov` | Turnovers |
| `pf` | Personal Fouls |
| `plus_minus` | Plus/Minus |
| `possessions` | Geschätzte Ballbesitze |

## Dashboard-Seiten (Power BI)

| Seite | Inhalt | Kern-KPIs |
|---|---|---|
| 1. Team-Ranking | Teams pro Saison nach Siegquote sortiert | Win %, Off Rating, Def Rating, Net Rating |
| 2. 3P-Quote vs. Siege | Scatter: Dreierquote vs. Siegquote | 3P %, Win %, Dreier-Anteil |
| 3. Heim vs. Auswärts | Vergleich Heimbilanz vs. Auswärtsbilanz | Home Win %, Away Win %, Punktedifferenz |
| 4. Dreier-Entwicklung | 3-Punkte-Entwicklung über die Jahre | Ø 3P %, Ø Dreier-Anteil pro Saison |

## Die 3 Kernerkenntnisse

1. **Dreierquote & Dreier-Anteil:** Teams mit hoher 3P % und hohem Dreier-Anteil gewinnen häufiger – der 3-Punkte-Wurf ist ein starker Siegesfaktor.
2. **Turnovers:** Wenige Ballverluste pro Spiel korrelieren positiv mit der Siegquote.
3. **Offensive Rating:** Das Off Rating ist ein besserer Siegesprädiktor als rohe Punkte pro Spiel, da es das Tempo neutralisiert.
