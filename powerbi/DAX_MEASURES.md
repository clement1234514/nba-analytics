# Power BI – DAX Measures

Alle Measures beziehen sich auf die View `v_team_season` (eine Zeile pro Team und Saison).

## 1. Win % (Siegquote)
```dax
Win % = DIVIDE(SUM(v_team_season[wins]), SUM(v_team_season[games]), 0)
```

## 2. 3P % (Dreierquote)
```dax
3P % = DIVIDE(SUM(v_team_season[fg3m]) * 1.0, SUM(v_team_season[fg3a]), 0)
```
*Hinweis: Die View speichert bereits gerundete Werte. Für maximale Genauigkeit kann man stattdessen die Rohwerte aus `team_game_stats` aggregieren.*

## 3. Dreier-Anteil (fg3a_share)
```dax
Dreier-Anteil % = DIVIDE(SUM(v_team_season[fg3a_share_numerator]), SUM(v_team_season[fga]), 0)
```
*Alternativ direkt aus der View (bereits voraggregiert):*
```dax
Dreier-Anteil % = AVERAGE(v_team_season[fg3a_share])
```

## 4. Turnovers pro Spiel
```dax
TOV pro Spiel = AVERAGE(v_team_season[tov_pg])
```

## 5. Rebounds pro Spiel
```dax
REB pro Spiel = AVERAGE(v_team_season[reb_pg])
```

## 6. Offensive Rating (Punkte pro 100 Ballbesitze)
```dax
Off Rating = AVERAGE(v_team_season[off_rating])
```

## 7. Defensive Rating (gegnerische Punkte pro 100 Ballbesitze)
```dax
Def Rating = AVERAGE(v_team_season[def_rating])
```

## 8. Net Rating (Off - Def)
```dax
Net Rating = [Off Rating] - [Def Rating]
```

## 9. Heimsiegquote (aus games-Tabelle, falls separat geladen)
```dax
Home Win % = 
VAR homeWins = CALCULATE(COUNTROWS(games), games[home_pts] > games[away_pts])
VAR homeGames = CALCULATE(COUNTROWS(games))
RETURN DIVIDE(homeWins, homeGames, 0)
```

## 10. Auswärtssiegquote
```dax
Away Win % = 
VAR awayWins = CALCULATE(COUNTROWS(games), games[home_pts] < games[away_pts])
VAR awayGames = CALCULATE(COUNTROWS(games))
RETURN DIVIDE(awayWins, awayGames, 0)
```

## Verwendung in Power BI
- Karten (Cards) für die wichtigsten KPIs: Win %, 3P %, Off Rating, Def Rating
- Säulendiagramme für Team-Ranking
- Streudiagramm für 3P % vs. Win %
- Zeitreihen für die Entwicklung über Saisons