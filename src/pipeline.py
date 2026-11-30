"""Einstiegspunkt: Extract -> Transform -> Validate -> (Load).

Beispiele:
    python -m src.pipeline                       # letzte 5 Saisons, API, DB laden
    python -m src.pipeline --seasons 2023-24     # eine Saison
    python -m src.pipeline --source csv --no-load  # Trockenlauf aus Cache, nur CSV schreiben
"""
from __future__ import annotations

import argparse
import sys
from datetime import date
from pathlib import Path

from src.extract import extract
from src.transform import transform, validate

PROCESSED_DIR = Path(__file__).resolve().parent.parent / "data" / "processed"


def default_seasons(n: int = 5) -> list[str]:
    today = date.today()
    start = today.year if today.month >= 10 else today.year - 1  # NBA-Saison startet im Oktober
    return [f"{y}-{str(y + 1)[-2:]}" for y in range(start - n + 1, start + 1)]


def main() -> int:
    parser = argparse.ArgumentParser(description="NBA Analytics Pipeline")
    parser.add_argument("--seasons", nargs="+", default=None, help="z.B. 2023-24 2024-25")
    parser.add_argument("--source", choices=["api", "csv"], default="api")
    parser.add_argument("--no-load", action="store_true", help="nicht in die DB schreiben")
    args = parser.parse_args()

    seasons = args.seasons or default_seasons()
    raw = extract(seasons, source=args.source)
    tables = transform(raw)

    problems = validate(tables)
    if problems:
        print("Datenqualität FEHLGESCHLAGEN:")
        for p in problems:
            print(f" - {p}")
        return 1
    print("Datenqualität OK")

    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    for name, df in tables.items():
        df.to_csv(PROCESSED_DIR / f"{name}.csv", index=False)

    if not args.no_load:
        from src.load import load

        load(tables)
    return 0


if __name__ == "__main__":
    sys.exit(main())
