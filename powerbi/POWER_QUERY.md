# Power BI – Power Query (PostgreSQL-Verbindung)

## Verbindung herstellen

1. Power BI Desktop öffnen → **Daten abrufen** → **Datenbank** → **PostgreSQL-Datenbank**
2. Server: `db.DEIN_PROJEKT.supabase.co`
3. Port: `5432`
4. Datenbank: `postgres`
5. Authentifizierungsmethode: **Basic**
6. Benutzername: `postgres`
7. Kennwort: aus deiner `.env` (DATABASE_URL)

## SQL-Abfrage (empfohlen)

Statt den Navigator zu nutzen, direkt SQL eingeben für maximale Kontrolle:

```sql
-- Hauptabfrage für alle Dashboard-Seiten
SELECT * FROM v_team_season ORDER BY season, win_pct DESC;
```

Für die **Heim-vs.-Auswärts-Seite** benötigt man zusätzlich die Rohdaten aus `games`:

```sql
SELECT * FROM games ORDER BY game_date;
```

## Transformation in Power Query

Nach dem Laden:

| Spalte | Aktion |
|--------|--------|
| `season` | Als Text belassen (z. B. "2024-25") |
| `win_pct`, `fg3_pct`, `fg3a_share` | Datentyp: Dezimalzahl, Format: Prozent |
| `tov_pg`, `reb_pg`, `pts_pg`, `off_rating`, `def_rating` | Datentyp: Dezimalzahl, 1 Dezimalstelle |
| `team_id` | Als Ganze Zahl (für Beziehungen, falls benötigt) |

## Optional: Beziehung zu `teams`-Tabelle

Falls du eine separate `teams`-Dimension möchtest:

```sql
SELECT * FROM teams ORDER BY team_id;
```

Beziehung: `teams[team_id]` → `v_team_season[team_id]` (1:n, aktiv).

## Hinweise zu Supabase

- Supabase verwendet PostgreSQL; der Standard-Power-BI-PostgreSQL-Connector funktioniert ohne Zusatztreiber.
- Falls die Verbindung blockiert ist: In Supabase unter **Settings → Database** prüfen, ob die IP deines Rechners in der Firewall zugelassen ist.
- Für Power BI Service (Cloud) wäre ein On-Premises-Daten-Gateway nötig – deshalb bleibt die .pbix lokal und nur Screenshots landen auf GitHub Pages.