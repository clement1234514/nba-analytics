"""Schritt 3: Tabellen in PostgreSQL (Supabase) schreiben. Idempotent pro Saison."""
from __future__ import annotations

import os
from pathlib import Path

import pandas as pd
from sqlalchemy import create_engine, text

SCHEMA_FILE = Path(__file__).resolve().parent.parent / "sql" / "schema.sql"


def get_engine():
    try:
        from dotenv import load_dotenv

        load_dotenv()
    except ImportError:
        pass
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL ist nicht gesetzt (siehe .env.example)")
    return create_engine(url)


def load(tables: dict[str, pd.DataFrame]) -> None:
    engine = get_engine()
    seasons = tables["games"]["season"].unique().tolist()

    with engine.begin() as conn:  # eine Transaktion: alles oder nichts
        conn.execute(text(SCHEMA_FILE.read_text(encoding="utf-8")))

        # Alte Daten der geladenen Saisons entfernen (stats gehen per CASCADE mit)
        conn.execute(text("DELETE FROM games WHERE season = ANY(:seasons)"), {"seasons": seasons})

        for row in tables["teams"].to_dict("records"):
            conn.execute(
                text(
                    "INSERT INTO teams (team_id, abbreviation, team_name) "
                    "VALUES (:team_id, :abbreviation, :team_name) "
                    "ON CONFLICT (team_id) DO UPDATE SET "
                    "abbreviation = EXCLUDED.abbreviation, team_name = EXCLUDED.team_name"
                ),
                row,
            )

        tables["games"].to_sql("games", conn, if_exists="append", index=False, method="multi", chunksize=500)
        tables["team_game_stats"].to_sql(
            "team_game_stats", conn, if_exists="append", index=False, method="multi", chunksize=500
        )

    print(
        f"Geladen: {len(tables['teams'])} Teams, {len(tables['games'])} Spiele, "
        f"{len(tables['team_game_stats'])} Team-Zeilen ({', '.join(seasons)})"
    )
