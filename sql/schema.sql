-- NBA Analytics: Schema (PostgreSQL / Supabase)
-- Wird von src/load.py bei jedem Lauf ausgeführt (idempotent).

CREATE TABLE IF NOT EXISTS teams (
    team_id       BIGINT PRIMARY KEY,
    abbreviation  TEXT NOT NULL,
    team_name     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS games (
    game_id       TEXT PRIMARY KEY,
    game_date     DATE NOT NULL,
    season        TEXT NOT NULL,           -- z.B. '2024-25'
    home_team_id  BIGINT NOT NULL REFERENCES teams(team_id),
    away_team_id  BIGINT NOT NULL REFERENCES teams(team_id),
    home_pts      INT NOT NULL,
    away_pts      INT NOT NULL
);

CREATE TABLE IF NOT EXISTS team_game_stats (
    game_id      TEXT   NOT NULL REFERENCES games(game_id) ON DELETE CASCADE,
    team_id      BIGINT NOT NULL REFERENCES teams(team_id),
    is_home      BOOLEAN NOT NULL,
    win          BOOLEAN NOT NULL,
    pts          INT NOT NULL,
    opp_pts      INT NOT NULL,
    fgm          INT NOT NULL,
    fga          INT NOT NULL,
    fg3m         INT NOT NULL,
    fg3a         INT NOT NULL,
    ftm          INT NOT NULL,
    fta          INT NOT NULL,
    oreb         INT NOT NULL,
    dreb         INT NOT NULL,
    reb          INT NOT NULL,
    ast          INT NOT NULL,
    stl          INT NOT NULL,
    blk          INT NOT NULL,
    tov          INT NOT NULL,
    pf           INT NOT NULL,
    plus_minus   INT NOT NULL,
    possessions  NUMERIC(6,1) NOT NULL,
    PRIMARY KEY (game_id, team_id)
);

CREATE INDEX IF NOT EXISTS idx_games_season ON games(season);
CREATE INDEX IF NOT EXISTS idx_stats_team   ON team_game_stats(team_id);

-- View für Power BI: eine Zeile pro Team und Saison
CREATE OR REPLACE VIEW v_team_season AS
SELECT
    g.season,
    t.team_id,
    t.abbreviation,
    t.team_name,
    COUNT(*)                                                             AS games,
    SUM(CASE WHEN s.win THEN 1 ELSE 0 END)                               AS wins,
    ROUND(CAST(AVG(CASE WHEN s.win THEN 1.0 ELSE 0.0 END) AS numeric), 3) AS win_pct,
    ROUND(CAST(1.0 * SUM(s.fg3m) / NULLIF(SUM(s.fg3a), 0) AS numeric), 3) AS fg3_pct,
    ROUND(CAST(1.0 * SUM(s.fg3a) / NULLIF(SUM(s.fga), 0) AS numeric), 3)  AS fg3a_share,
    ROUND(CAST(AVG(s.tov) AS numeric), 1)                                AS tov_pg,
    ROUND(CAST(AVG(s.reb) AS numeric), 1)                                AS reb_pg,
    ROUND(CAST(AVG(s.pts) AS numeric), 1)                                AS pts_pg,
    ROUND(CAST(100.0 * SUM(s.pts)     / SUM(s.possessions) AS numeric), 1) AS off_rating,
    ROUND(CAST(100.0 * SUM(s.opp_pts) / SUM(s.possessions) AS numeric), 1) AS def_rating
FROM team_game_stats s
JOIN games g ON g.game_id = s.game_id
JOIN teams t ON t.team_id = s.team_id
GROUP BY g.season, t.team_id, t.abbreviation, t.team_name;
