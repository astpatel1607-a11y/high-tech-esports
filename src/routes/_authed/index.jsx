import { createFileRoute } from "@tanstack/react-router";
import { Trophy, Users, Radio, Swords } from "lucide-react";
import AnnouncementsPanel from "@/components/home/AnnouncementsPanel";
import GameGrid from "@/components/home/GameGrid";
import HomeHero from "@/components/home/HomeHero";
import StatStrip from "@/components/home/StatStrip";
import TopPlayersPanel from "@/components/home/TopPlayersPanel";
import TopTeamsPanel from "@/components/home/TopTeamsPanel";
import TournamentRail from "@/components/home/TournamentRail";
import { useAuth } from "@/lib/AuthContext";
import {
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_GAMES,
  SAMPLE_PLAYERS,
  SAMPLE_TEAMS,
  SAMPLE_TOURNAMENTS,
} from "@/lib/sampleData";

export const Route = createFileRoute("/_authed/")({
  component: HomePage,
  head: () => ({ meta: [{ title: "Dashboard · High Tech Esports" }] }),
});

function HomePage() {
  const { user } = useAuth();
  const firstName = (user?.full_name || "Player").split(" ")[0];

  const live = SAMPLE_TOURNAMENTS.filter((t) => t.status === "live");
  const upcoming = SAMPLE_TOURNAMENTS.filter((t) => t.status === "upcoming");
  const completed = SAMPLE_TOURNAMENTS.filter((t) => t.status === "completed");
  const counts = SAMPLE_GAMES.reduce((acc, game) => {
    acc[game.slug] = SAMPLE_TOURNAMENTS.filter(
      (t) => t.game_slug === game.slug && t.status !== "completed",
    ).length;
    return acc;
  }, {});

  const stats = [
    { label: "Live matches", value: live.length, hint: "Playing right now", icon: Radio },
    { label: "Open slots", value: upcoming.reduce((sum, t) => sum + (t.total_slots - t.slots_booked), 0), hint: "Across upcoming events", icon: Swords },
    { label: "Registered teams", value: SAMPLE_TEAMS.length, hint: "Verified rosters", icon: Users },
    { label: "Prize pool", value: `₹${(SAMPLE_TOURNAMENTS.reduce((sum, t) => sum + t.prize_pool, 0) / 1000).toFixed(0)}K`, hint: "Total on the line", icon: Trophy },
  ];

  return (
    <div className="animate-rise space-y-8">
      <HomeHero firstName={firstName} liveCount={live.length} />
      <StatStrip items={stats} />
      <GameGrid games={SAMPLE_GAMES} counts={counts} />
      <TournamentRail title="Live right now" subtitle="Matches in progress" tournaments={live} />
      <TournamentRail title="Upcoming tournaments" subtitle="Lock your slot before it fills" tournaments={upcoming} />
      <div className="grid gap-6 lg:grid-cols-2">
        <TopTeamsPanel teams={SAMPLE_TEAMS} />
        <TopPlayersPanel players={SAMPLE_PLAYERS} />
      </div>
      <AnnouncementsPanel items={SAMPLE_ANNOUNCEMENTS} />
      <TournamentRail title="Recently completed" subtitle="Final standings published" tournaments={completed} />
    </div>
  );
}