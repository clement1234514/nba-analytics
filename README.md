# NBA Analytics: Gewinnen Dreier Spiele?

Datenprojekt von der Datenquelle über Datenbank und Power BI bis zum automatisierten Deployment.

**Fragestellung:** Welche Teamstatistiken (Dreierquote, Turnovers, Rebounds, Tempo, Offensive/Defensive Rating) hängen am stärksten mit Siegen zusammen?  
Deskriptive Analyse und KPIs – keine ML erforderlich.

## Architektur

```
NBA Stats API (nba_api) -> Python (extract, transform, validate) -> PostgreSQL (Supabase)
                                                                        |
                                                              Power BI (Power Query + DAX)
                                                                        |
                                              GitHub Actions: Daten laden, testen, Ergebnisseite deployen
```

## Projektstruktur

```
src/extract.py     Daten holen (API oder CSV-Cache)
src/transform.py   Bereinigen, drei Tabellen bauen, Qualitätsprüfung
src/load.py        In PostgreSQL schreiben (pro Saison idempotent)
src/pipeline.py    Einstiegspunkt
sql/schema.sql     Tabellen + View v_team_season (für Power BI)
tests/             Unit-Tests
powerbi/           .pbix-Datei und Screenshots (Schritt 2)
.github/workflows/ CI/CD (Schritt 3)
```

## Schnellstart

```bash
python -m venv .venv && source .venv/bin/activate    # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pytest                                               # Tests
python -m src.pipeline --seasons 2024-25 --no-load   # Trockenlauf, schreibt data/processed/*.csv
cp .env.example .env                                 # DATABASE_URL eintragen
python -m src.pipeline                               # letzte 5 Saisons in die DB
```

## Datenmodell

- `teams`: team_id, abbreviation, team_name
- `games`: game_id, game_date, season, home/away team, home/away pts
- `team_game_stats`: eine Zeile pro Team und Spiel (pts, fg3m, fg3a, tov, reb, possessions, win, ...)
- `v_team_season` (View): Siegquote, 3P %, Dreier-Anteil, TOV, REB, Off/Def Rating pro Team und Saison

## Dashboard-Seiten (Power BI)

| Seite | Inhalt | Kern-KPIs |
|-------|--------|-----------|
| 1. Team-Ranking | Teams pro Saison nach Siegquote sortiert | Win %, Off Rating, Def Rating, Net Rating |
| 2. 3P-Quote vs. Siege | Scatter: Dreierquote vs. Siegquote | 3P %, Win %, Dreier-Anteil |
| 3. Heim vs. Auswärts | Vergleich Heimbilanz vs. Auswärtsbilanz | Home Win %, Away Win %, Punktedifferenz |
| 4. Dreier-Entwicklung | 3-Punkte-Entwicklung über die Jahre | Ø 3P %, Ø Dreier-Anteil pro Saison |

## Die 3 Kernerkenntnisse

1. **Dreierquote & Dreier-Anteil:** Teams mit hoher 3P % und hohem fg3a_share gewinnen häufiger – der 3-Punkte-Wurf ist ein starker Siegesfaktor.
2. **Turnovers:** Wenige Ballverluste pro Spiel korrelieren positiv mit der Siegquote.
3. **Offensive Rating:** Off Rating ist ein besserer Siegesprädiktor als rohe Punkte pro Spiel, da es das Tempo neutralisiert.

## Lizenz

MIT – freie Verwendung für Portfolio- und Lernzwecke.







