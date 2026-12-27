// Pure scoring + standings engine. Used by the admin result workflow and by every
// standings view, so points are always derived from the raw verified result.

export const DEFAULT_BR_PLACEMENT = [12, 9, 8, 7, 6, 5, 4, 3, 2, 1];

export function resolvePlacementTable(config) {
  const table = Array.isArray(config?.placement_points)
    ? config.placement_points.map(Number).filter((n) => Number.isFinite(n))
    : [];
  return table.length ? table : DEFAULT_BR_PLACEMENT;
}

export function pointsForResult(result, config, type) {
  if (type === "tactical_fps") {
    const winPoints = result.series_won ? Number(config?.win_points ?? 3) : 0;
    const mapPoints = Number(result.map_wins || 0) * Number(config?.map_win_points ?? 1);
    return { placement_points: 0, kill_points: 0, total_points: winPoints + mapPoints };
  }
  const table = resolvePlacementTable(config);
  const index = Number(result.placement || 0) - 1;
  const placement = index >= 0 ? Number(table[index] ?? 0) : 0;
  const kills = Number(result.kills || 0) * Number(config?.kill_points ?? 1);
  return { placement_points: placement, kill_points: kills, total_points: placement + kills };
}

export function buildStandings({ results = [], config, type, tieBreakers }) {
  const rows = new Map();

  for (const result of results) {
    const key = result.team_id || result.team_name;
    const row =
      rows.get(key) ||
      {
        team_id: result.team_id,
        team_name: result.team_name,
        matches: 0,
        wins: 0,
        kills: 0,
        map_wins: 0,
        placement_points: 0,
        kill_points: 0,
        total_points: 0,
      };
    const points = pointsForResult(result, config, type);
    const won = Boolean(result.series_won) || Boolean(result.booyah) || Number(result.placement) === 1;

    row.matches += 1;
    row.wins += won ? 1 : 0;
    row.kills += Number(result.kills || 0);
    row.map_wins += Number(result.map_wins || 0);
    row.placement_points += points.placement_points;
    row.kill_points += points.kill_points;
    row.total_points += points.total_points;
    rows.set(key, row);
  }

  const breakers = Array.isArray(tieBreakers) && tieBreakers.length ? tieBreakers : ["kills", "wins"];

  return [...rows.values()]
    .sort((a, b) => {
      if (b.total_points !== a.total_points) return b.total_points - a.total_points;
      for (const key of breakers) {
        const diff = Number(b[key] || 0) - Number(a[key] || 0);
        if (diff !== 0) return diff;
      }
      return String(a.team_name || "").localeCompare(String(b.team_name || ""));
    })
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export function buildPlayerLeaderboard(stats = []) {
  const rows = new Map();

  for (const stat of stats) {
    const key = `${stat.player_name}::${stat.team_id || stat.team_name}`;
    const row =
      rows.get(key) ||
      {
        player_name: stat.player_name,
        team_id: stat.team_id,
        team_name: stat.team_name,
        game_slug: stat.game_slug,
        matches: 0,
        kills: 0,
        deaths: 0,
        assists: 0,
        mvps: 0,
      };
    row.matches += 1;
    row.kills += Number(stat.kills || 0);
    row.deaths += Number(stat.deaths || 0);
    row.assists += Number(stat.assists || 0);
    row.mvps += stat.is_mvp ? 1 : 0;
    rows.set(key, row);
  }

  return [...rows.values()]
    .map((row) => ({
      ...row,
      kd: Number((row.kills / Math.max(1, row.deaths)).toFixed(2)),
    }))
    .sort((a, b) => b.kills - a.kills || b.mvps - a.mvps || b.assists - a.assists)
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export function buildTeamSummary(results = [], config, type) {
  const standings = buildStandings({ results, config, type });
  const totals = standings.reduce(
    (acc, row) => ({
      matches: acc.matches + row.matches,
      wins: acc.wins + row.wins,
      kills: acc.kills + row.kills,
      total_points: acc.total_points + row.total_points,
    }),
    { matches: 0, wins: 0, kills: 0, total_points: 0 },
  );
  return totals;
}

export function topFrag(stats = []) {
  return [...stats].sort(
    (a, b) => Number(b.kills || 0) - Number(a.kills || 0) || Number(b.assists || 0) - Number(a.assists || 0),
  )[0];
}