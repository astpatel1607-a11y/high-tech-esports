import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Radio, Swords, Trophy, Users } from "lucide-react";
import AnnouncementsPanel from "@/components/home/AnnouncementsPanel";
import GameGrid from "@/components/home/GameGrid";
import HomeHero from "@/components/home/HomeHero";
import StatStrip from "@/components/home/StatStrip";
import TopPlayersPanel from "@/components/home/TopPlayersPanel";
import TopTeamsPanel from "@/components/home/TopTeamsPanel";
import TournamentRail from "@/components/home/TournamentRail";
import { LoadingBlock } from "@/components/common/EmptyState";
import { useAuth } from "@/lib/AuthContext";
import { formatINR } from "@/lib/brand";
import { buildPlayerLeaderboard } from "@/lib/scoring";
import {
  fetchAnnouncements,
  fetchConfigs,
  fetchGames,
  fetchPublishedResults,
  fetchPublishedStats,
  fetchTournaments,
  overallTeamTable,
} from "@/lib/queries";

export const Route = createFileRoute("/_authed/")({
  component: HomePage,
  head: () => ({ meta: [{ title: "Dashboard · High Tech Esports" }] }),
});

function HomePage() {
  const { user } = useAuth();
  const firstName = (user?.full_name || "Player").split(" ")[0];

  const { data, isLoading } = useQuery({
    queryKey: ["home-feed"],
    queryFn: async () => {
      const [games, tournaments, announcements, results, stats, configs] = await Promise.all([
        fetchGames(),
        fetchTournaments(),
        fetchAnnouncements(),
        fetchPublishedResults(),
        fetchPublishedStats(),
        fetchConfigs(),
      ]);
      return { games, tournaments, announcements, results, stats, configs };
    },
  });

  if (isLoading || !data) {
    return <LoadingBlock label="Loading your arena" />;
  }

  const { games, tournaments, announcements, results, stats, configs } = data;
  const live = tournaments.filter((row) => row.status === "live");
  const featured = tournaments.filter((row) => row.featured && row.status !== "completed");
  const upcoming = tournaments.filter((row) => row.status === "upcoming" && !row.featured);
  const completed = tournaments.filter((row) => row.status === "completed");
  const openSlots = upcoming.reduce(
    (sum, row) => sum + Math.max(0, Number(row.total_slots || 0) - Number(row.slots_booked || 0)),
    0,
  );
  const counts = games.reduce((acc, game) => {
    acc[game.slug] = tournaments.filter((row) => row.game_slug === game.slug && row.status !== "completed").length;
    return acc;
  }, {});
  const prizeTotal = tournaments.reduce((sum, row) => sum + Number(row.prize_pool || 0), 0);
  const teamTable = overallTeamTable({ results, games, configs }).map((row) => ({
    ...row,
    tag: row.tag || row.name?.slice(0, 4).toUpperCase(),
  }));
  const playerTable = buildPlayerLeaderboard(stats)
    .slice(0, 5)
    .map((row) => ({
      id: `${row.player_name}-${row.team_id}`,
      name: row.player_name,
      team: row.team_name,
      kills: row.kills,
      mvps: row.mvps,
      game: games.find((game) => game.slug === row.game_slug)?.name || row.game_slug,
    }));

  return (
    <div className="animate-rise space-y-8">
      <HomeHero firstName={firstName} liveCount={live.length} />
      <StatStrip
        items={[
          { label: "Live matches", value: live.length, hint: "Playing right now", icon: Radio },
          { label: "Open slots", value: openSlots, hint: "Across upcoming events", icon: Swords },
          { label: "Active tournaments", value: tournaments.filter((row) => row.status !== "completed").length, hint: "Published events", icon: Users },
          { label: "Prize pool", value: formatINR(prizeTotal), hint: "Total on the line", icon: Trophy },
        ]}
      />
      <GameGrid games={games} counts={counts} />
      <TournamentRail title="Live right now" subtitle="Matches in progress" tournaments={live} />
      <TournamentRail title="Featured tournaments" subtitle="Hand-picked by the admin team" tournaments={featured} />
      <TournamentRail
        title="Upcoming tournaments"
        subtitle="Lock your slot before it fills"
        tournaments={upcoming}
        emptyText="No upcoming tournaments are open right now."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <TopTeamsPanel teams={teamTable} />
        <TopPlayersPanel players={playerTable} />
      </div>
      <AnnouncementsPanel items={announcements} />
      <TournamentRail title="Recently completed" subtitle="Final standings published" tournaments={completed} />
    </div>
  );
}