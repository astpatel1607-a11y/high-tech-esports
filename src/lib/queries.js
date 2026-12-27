import { base44 } from "@/api/base44Client";
import { buildStandings } from "@/lib/scoring";

const asArray = async (request) => {
  const page = await request;
  return Array.isArray(page) ? page : page?.items || [];
};

export const fetchGames = () => asArray(base44.entities.Game.list({ sort: "sort_order", limit: 200 }));

export const fetchTournaments = () =>
  asArray(base44.entities.Tournament.filter({ published: true }, { sort: "start_time", limit: 100 }));

export const fetchAllTournaments = () =>
  asArray(base44.entities.Tournament.list({ sort: "-created_date", limit: 100 }));

export const fetchConfigs = () => asArray(base44.entities.ScoringConfig.list({ limit: 50 }));

export const fetchPublishedResults = () =>
  asArray(base44.entities.MatchResult.filter({ published: true }, { limit: 500 }));

export const fetchTournamentResults = (tournamentId) =>
  asArray(base44.entities.MatchResult.filter({ tournament_id: tournamentId }, { sort: "match_number", limit: 500 }));

export const fetchPublishedStats = () =>
  asArray(base44.entities.PlayerStat.filter({ published: true }, { limit: 500 }));

export const fetchTeams = () => asArray(base44.entities.Team.list({ sort: "-created_date", limit: 200 }));

export const fetchAnnouncements = () =>
  asArray(base44.entities.Announcement.filter({ published: true }, { sort: "-created_date", limit: 10 }));

export const fetchMatches = () => asArray(base44.entities.Match.list({ sort: "scheduled_time", limit: 200 }));

export function configForGame(configs, gameSlug) {
  return (
    configs.find((config) => config.game_slug === gameSlug && config.is_default) ||
    configs.find((config) => config.game_slug === gameSlug) ||
    null
  );
}

export function gameFormat(games, gameSlug) {
  const game = games.find((row) => row.slug === gameSlug);
  return game?.format === "tactical_fps" ? "tactical_fps" : "battle_royale";
}

export function standingsForGame({ results, games, configs, gameSlug }) {
  const config = configForGame(configs, gameSlug);
  const type = gameFormat(games, gameSlug);
  return buildStandings({
    results: results.filter((row) => row.game_slug === gameSlug),
    config,
    type,
    tieBreakers: config?.tie_breakers,
  });
}

export function overallTeamTable({ results, games, configs }) {
  const totals = new Map();
  const slugs = [...new Set(results.map((row) => row.game_slug).filter(Boolean))];

  for (const slug of slugs) {
    for (const row of standingsForGame({ results, games, configs, gameSlug: slug })) {
      const current =
        totals.get(row.team_id) || {
          id: row.team_id,
          name: row.team_name,
          tag: "",
          game: slug,
          points: 0,
          kills: 0,
          wins: 0,
          matches: 0,
        };
      current.points += row.total_points;
      current.kills += row.kills;
      current.wins += row.wins;
      current.matches += row.matches;
      totals.set(row.team_id, current);
    }
  }

  return [...totals.values()].sort((a, b) => b.points - a.points).slice(0, 8);
}