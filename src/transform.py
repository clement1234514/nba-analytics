"""Schritt 2: Rohdaten bereinigen und in drei Tabellen aufteilen + Qualitätsprüfung."""
from __future__ import annotations

import pandas as pd

STAT_COLS = [
    "pts", "fgm", "fga", "fg3m", "fg3a", "ftm", "fta",
    "oreb", "dreb", "reb", "ast", "stl", "blk", "tov", "pf", "plus_minus",
]


def season_label(season_id: str) -> str:
    """'22024' -> '2024-25'."""
    year = int(str(season_id)[1:])
    return f"{year}-{str(year + 1)[-2:]}"


def transform(raw: pd.DataFrame) -> dict[str, pd.DataFrame]:
    df = raw.copy()
    df.columns = [c.lower() for c in df.columns]
    df["game_id"] = df["game_id"].astype(str).str.zfill(10)

    # Nur Regular Season (SEASON_ID beginnt mit 2) und gespielte Spiele
    df = df[df["season_id"].astype(str).str.startswith("2")]
    df = df.dropna(subset=["pts", "wl"])
    df = df.drop_duplicates(subset=["game_id", "team_id"])

    df["game_date"] = pd.to_datetime(df["game_date"]).dt.date
    df["season"] = df["season_id"].astype(str).map(season_label)
    df["is_home"] = ~df["matchup"].str.contains("@", regex=False)
    df["win"] = df["wl"].eq("W")
    df[STAT_COLS] = df[STAT_COLS].astype(int)
    df["opp_pts"] = df["pts"] - df["plus_minus"]
    # Übliche Näherung für Ballbesitze
    df["possessions"] = (df["fga"] - df["oreb"] + df["tov"] + 0.44 * df["fta"]).round(1)

    teams = (
        df[["team_id", "team_abbreviation", "team_name"]]
        .drop_duplicates("team_id")
        .rename(columns={"team_abbreviation": "abbreviation"})
        .sort_values("team_id")
        .reset_index(drop=True)
    )

    home = df[df["is_home"]][["game_id", "game_date", "season", "team_id", "pts"]]
    away = df[~df["is_home"]][["game_id", "team_id", "pts"]]
    games = home.merge(away, on="game_id", suffixes=("_home", "_away")).rename(
        columns={
            "team_id_home": "home_team_id",
            "team_id_away": "away_team_id",
            "pts_home": "home_pts",
            "pts_away": "away_pts",
        }
    )[["game_id", "game_date", "season", "home_team_id", "away_team_id", "home_pts", "away_pts"]]

    stats = df[
        ["game_id", "team_id", "is_home", "win", "pts", "opp_pts"]
        + [c for c in STAT_COLS if c not in ("pts",)]
        + ["possessions"]
    ]
    # Nur Spiele behalten, die in der games-Tabelle vollständig (Heim + Auswärts) sind
    stats = stats[stats["game_id"].isin(games["game_id"])].reset_index(drop=True)

    return {"teams": teams, "games": games.reset_index(drop=True), "team_game_stats": stats}


def validate(tables: dict[str, pd.DataFrame]) -> list[str]:
    """Gibt eine Liste von Problemen zurück; leere Liste = alles in Ordnung."""
    problems: list[str] = []
    teams, games, stats = tables["teams"], tables["games"], tables["team_game_stats"]

    if games.empty or stats.empty:
        problems.append("Keine Daten vorhanden")
        return problems
    if stats.isna().any().any():
        problems.append("NULL-Werte in team_game_stats")
    if (stats.groupby("game_id").size() != 2).any():
        problems.append("Spiele ohne genau zwei Team-Zeilen")
    if (stats["fg3m"] > stats["fg3a"]).any():
        problems.append("Mehr getroffene als versuchte Dreier")
    if (stats["fgm"] > stats["fga"]).any():
        problems.append("Mehr getroffene als versuchte Würfe")
    if not stats["pts"].between(50, 200).all():
        problems.append("Unplausible Punktzahl (außerhalb 50-200)")
    if not set(stats["team_id"]).issubset(set(teams["team_id"])):
        problems.append("Team in Stats ohne Eintrag in teams")
    if games["game_id"].duplicated().any():
        problems.append("Doppelte game_id in games")
    return problems
