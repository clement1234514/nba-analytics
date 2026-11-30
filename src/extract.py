"""Schritt 1: Rohdaten holen (NBA Stats API) oder aus lokalem CSV-Cache lesen."""
from __future__ import annotations

import time
from pathlib import Path

import pandas as pd

RAW_DIR = Path(__file__).resolve().parent.parent / "data" / "raw"


def _raw_path(season: str) -> Path:
    return RAW_DIR / f"games_{season}.csv"


def fetch_season_from_api(season: str, pause: float = 1.5) -> pd.DataFrame:
    """Teamweise Spiel-Logs einer Regular Season (eine Zeile pro Team und Spiel)."""
    from nba_api.stats.endpoints import leaguegamelog  # lazy import

    log = leaguegamelog.LeagueGameLog(
        season=season,
        season_type_all_star="Regular Season",
        player_or_team_abbreviation="T",
        timeout=60,
    )
    df = log.get_data_frames()[0]
    time.sleep(pause)  # höflich zur API bleiben
    return df


def extract(seasons: list[str], source: str = "api") -> pd.DataFrame:
    """source='api' lädt neu und cached als CSV, source='csv' liest nur den Cache."""
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    frames = []
    for season in seasons:
        path = _raw_path(season)
        if source == "csv":
            if not path.exists():
                raise FileNotFoundError(f"Kein Cache für {season}: {path}")
            df = pd.read_csv(path, dtype={"GAME_ID": str})
        else:
            print(f"Lade Saison {season} von der NBA-API ...")
            df = fetch_season_from_api(season)
            df.to_csv(path, index=False)
        frames.append(df)
    return pd.concat(frames, ignore_index=True)
