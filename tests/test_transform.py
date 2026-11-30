import pandas as pd
import pytest

from src.transform import season_label, transform, validate


def make_raw() -> pd.DataFrame:
    base = dict(SEASON_ID="22024", GAME_DATE="2024-10-22", FTM=10, FTA=12, OREB=8, DREB=30,
                REB=38, AST=24, STL=7, BLK=4, TOV=13, PF=18, FGM=40, FGA=88, FG3M=12, FG3A=34)
    rows = [
        dict(base, TEAM_ID=1, TEAM_ABBREVIATION="BOS", TEAM_NAME="Boston Celtics",
             GAME_ID="0022400001", MATCHUP="BOS vs. NYK", WL="W", PTS=110, PLUS_MINUS=5),
        dict(base, TEAM_ID=2, TEAM_ABBREVIATION="NYK", TEAM_NAME="New York Knicks",
             GAME_ID="0022400001", MATCHUP="NYK @ BOS", WL="L", PTS=105, PLUS_MINUS=-5),
        dict(base, TEAM_ID=1, TEAM_ABBREVIATION="BOS", TEAM_NAME="Boston Celtics",
             GAME_ID="0022400002", MATCHUP="BOS @ NYK", WL="L", PTS=99, PLUS_MINUS=-3,
             GAME_DATE="2024-10-25"),
        dict(base, TEAM_ID=2, TEAM_ABBREVIATION="NYK", TEAM_NAME="New York Knicks",
             GAME_ID="0022400002", MATCHUP="NYK vs. BOS", WL="W", PTS=102, PLUS_MINUS=3,
             GAME_DATE="2024-10-25"),
    ]
    return pd.DataFrame(rows)


def test_season_label():
    assert season_label("22024") == "2024-25"
    assert season_label("21999") == "1999-00"


def test_transform_shapes_and_flags():
    t = transform(make_raw())
    assert len(t["teams"]) == 2
    assert len(t["games"]) == 2
    assert len(t["team_game_stats"]) == 4
    g1 = t["games"].set_index("game_id").loc["0022400001"]
    assert g1["home_team_id"] == 1 and g1["away_team_id"] == 2
    assert g1["home_pts"] == 110 and g1["away_pts"] == 105
    assert t["team_game_stats"].query("team_id == 1 and game_id == '0022400001'")["is_home"].iloc[0]


def test_opp_pts_and_possessions():
    s = transform(make_raw())["team_game_stats"]
    row = s[(s["team_id"] == 1) & (s["game_id"] == "0022400001")].iloc[0]
    assert row["opp_pts"] == 105
    assert row["possessions"] == pytest.approx(88 - 8 + 13 + 0.44 * 12, abs=0.1)


def test_playoffs_and_unplayed_rows_are_dropped():
    raw = make_raw()
    extra = raw.iloc[[0]].copy()
    extra["SEASON_ID"] = "42024"
    unplayed = raw.iloc[[1]].copy()
    unplayed["GAME_ID"] = "0022400003"
    unplayed["PTS"] = None
    unplayed["WL"] = None
    t = transform(pd.concat([raw, extra, unplayed], ignore_index=True))
    assert len(t["team_game_stats"]) == 4


def test_validate_ok_and_detects_errors():
    t = transform(make_raw())
    assert validate(t) == []

    bad = {k: v.copy() for k, v in t.items()}
    bad["team_game_stats"].loc[0, "fg3m"] = 99
    assert any("Dreier" in p for p in validate(bad))

    bad2 = {k: v.copy() for k, v in t.items()}
    bad2["team_game_stats"] = bad2["team_game_stats"].iloc[:3]
    assert any("zwei" in p for p in validate(bad2))
