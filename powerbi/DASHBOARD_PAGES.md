# Power BI – Dashboard-Seiten (4 Seiten)

Datenquelle: PostgreSQL-View `v_team_season` (und optional `games` für Heim/Auswärts).

---

## Seite 1: Team-Ranking

**Zweck:** Welche Teams sind am erfolgreichsten, und welche Statistiken unterscheiden sie?

**Visuals:**
- **Tabelle/Matrix:** Teams sortiert nach Win % (absteigend), Spalten: Team, Saison, Spiele, Siege, Win %, 3P %, Dreier-Anteil %, TOV pro Spiel, REB pro Spiel, Off Rating, Def Rating, Net Rating
- **Säulendiagramm:** Top 10 Teams nach Win % mit Farbe nach Off Rating (Blaustufe)
- **Karte (KPI):** Ligadurchschnitt Win %, Ø 3P %, Ø Off Rating

**Slicer:** Saison (mehrfachauswahl), Team (optional)

---

## Seite 2: 3P-Quote vs. Siege (Scatter)

**Zweck:** Hängt die Siegquote direkt mit der Dreierquote zusammen?

**Visuals:**
- **Streudiagramm:** X-Achse = 3P %, Y-Achse = Win %, Blase = Dreier-Anteil % (Größe), Farbe = Team, Tooltip = Teamname, Saison, Spiele
- **Trendlinie:** Linearer Trend anzeigen (Analytics-Panel)
- **Karte (KPI):** Korrelationskoeffizient (optional als Textbox)
- **Säulendiagramm (nebenstehend):** Ø Win % nach 3P %-Klassen (z.B. <30%, 30-35%, >35%)

**Slicer:** Saison

---

## Seite 3: Heim- vs. Auswärtsbilanz

**Zweck:** Spielen Teams zu Hause anders (mehr Dreier, weniger Turnovers)?

**Visuals:**
- **Gruppiertes Säulendiagramm:** Home Win % vs. Away Win % pro Team
- **Matrix:** Team | Home Win % | Away Win % | Differenz (Heim minus Auswärts)
- **Karte (KPI):** Ø Heimvorteil (Punktedifferenz Heim minus Auswärts)
- **Streudiagramm:** TOV pro Spiel (Heim) vs. TOV pro Spiel (Auswärts) – sind Turnovers zu Hause niedriger?

**Slicer:** Saison

*Hinweis: Erfordert entweder eine erweiterte View mit Heim/Auswärts-Spalten oder zwei Kopien von `v_team_season` mit `is_home`-Filter in Power Query.*

---

## Seite 4: Entwicklung des Dreier-Anteils über die Jahre

**Zweck:** Wie hat sich die Bedeutung des 3-Punkte-Wurfs in der NBA verändert?

**Visuals:**
- **Linien- und Säulendiagramm (Kombi):** X-Achse = Saison, Linie = Ø 3P % (linken Achse), Säulen = Ø Dreier-Anteil % (rechte Achse)
- **Flächenchart:** Ø Dreier-Anteil % pro Saison (Stacked nicht nötig)
- **Karte (KPI):** Aktueller Ø Dreier-Anteil (letzte Saison) vs. vor 10 Jahren
- **Tabelle:** Top 5 Saisons mit höchstem Ø 3P %

**Slicer:** Keiner (oder Saison-Bereich)

---

## Power Query – Verbindung zu PostgreSQL

1. **Daten abrufen** → **Datenbank** → **PostgreSQL-Datenbank**
2. Server: `db.DEIN_PROJEKT.supabase.co`, Port: `5432`, Datenbank: `postgres`
3. Authentifizierung: Basic, Benutzer `postgres`, Passwort aus `.env`
4. SQL-Anweisung (statt Navigator):
   ```sql
   SELECT * FROM v_team_season ORDER BY season, win_pct DESC;
   ```
5. Optional zweite Abfrage für `games` (für Heim/Auswärts):
   ```sql
   SELECT * FROM games ORDER BY game_date;
   ```
6. **Spalten typisieren:** `season` als Text, alle numerischen als Dezimal/Ganzzahl, `win_pct`, `fg3_pct`, `fg3a_share` als Dezimalzahl.

## Datenmodell (Beziehungen)

- `v_team_season` ist die zentrale Faktentabelle (eine Zeile pro Team/Saison).
- `teams` (aus `v_team_season` oder separater Tabelle) als Dimension für Teamname/Kürzel.
- Keine komplexe Sternschematik nötig – die View liefert bereits alles aggregiert.

## Tipps für Power BI Desktop

- **Win % als Prozent:** Formatieren als Prozent mit 1 Dezimalstelle.
- **Off/Def Rating:** Eine Dezimalstelle.
- **Farben:** NBA-Farben (Rot #C8102E, Blau #17408B, Weiß) für konsistentes Branding.
- **Veröffentlichen:** Erfordert Power BI Pro-Lizenz. Alternative: Screenshots in die GitHub Pages-Seite einbinden (siehe CI/CD-Workflow).