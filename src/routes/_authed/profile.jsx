import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Award, Crosshair, Swords, Trophy, User } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { LoadingBlock } from "@/components/common/EmptyState";
import ProfileForm from "@/components/profile/ProfileForm";
import { useAuth } from "@/lib/AuthContext";
import { formatSlotDate } from "@/lib/brand";
import { fetchGames } from "@/lib/queries";

export const Route = createFileRoute("/_authed/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "My profile · High Tech Esports" }] }),
});

function ProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["my-profile", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const [profiles, registrations, achievements, games] = await Promise.all([
        base44.entities.PlayerProfile.filter({ user_id: user.id }, { limit: 1 }),
        base44.entities.Registration.filter({ captain_user_id: user.id }, { sort: "-created_date", limit: 20 }),
        base44.entities.Achievement.filter({ user_id: user.id }, { sort: "-created_date", limit: 20 }),
        fetchGames(),
      ]);
      const profile = profiles.items?.[0] || null;
      const names = [profile?.player_name, ...(profile?.accounts || []).map((row) => row.ign)].filter(Boolean);
      let stats = [];
      if (names.length) {
        const page = await base44.entities.PlayerStat.filter(
          { player_name: { $in: names }, published: true },
          { limit: 200 },
        );
        stats = page.items || [];
      }
      return {
        profile,
        games,
        registrations: registrations.items || [],
        achievements: achievements.items || [],
        stats,
      };
    },
  });

  if (!user || isLoading || !data) return <LoadingBlock label="Loading your profile" />;

  const { profile, games, registrations, achievements, stats } = data;
  const kills = stats.reduce((sum, row) => sum + Number(row.kills || 0), 0);
  const deaths = stats.reduce((sum, row) => sum + Number(row.deaths || 0), 0);
  const assists = stats.reduce((sum, row) => sum + Number(row.assists || 0), 0);
  const mvps = stats.filter((row) => row.is_mvp).length;
  const kd = deaths ? (kills / deaths).toFixed(2) : kills.toFixed(2);

  return (
    <div className="animate-rise space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-primary/25 bg-primary/10">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Profile" className="h-full w-full object-cover" />
          ) : (
            <User className="h-6 w-6 text-primary" />
          )}
        </div>
        <div>
          <h1 className="font-heading text-xl font-extrabold uppercase tracking-[0.06em] text-glow">
            {profile?.player_name || user.full_name || "Player"}
          </h1>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            {user.email} · {user.role === "admin" ? "Admin" : "Player"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[
          { label: "Matches", value: stats.length, icon: Swords },
          { label: "Kills", value: kills, icon: Crosshair },
          { label: "Assists", value: assists, icon: Crosshair },
          { label: "MVPs", value: mvps, icon: Award },
          { label: "K/D", value: kd, icon: Trophy },
        ].map(({ label, value, icon: Icon }) => (
          <Panel key={label} className="px-3 py-3 text-center">
            <Icon className="mx-auto h-3.5 w-3.5 text-primary/70" />
            <p className="mt-1 font-heading text-base font-bold text-foreground">{value}</p>
            <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
          </Panel>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionHeader title="Profile details" subtitle="Visible to admins and teammates" />
          <Panel className="p-4">
            <ProfileForm
              profile={profile}
              user={user}
              games={games}
              onSaved={() => queryClient.invalidateQueries({ queryKey: ["my-profile", user.id] })}
            />
          </Panel>
        </section>

        <div className="space-y-6">
          <section>
            <SectionHeader title="Tournament history" subtitle={`${registrations.length} entries`} />
            <Panel className="divide-y divide-white/5 p-2">
              {registrations.length === 0 && (
                <p className="px-3 py-5 text-sm text-muted-foreground">You have not registered a team yet.</p>
              )}
              {registrations.map((row) => (
                <Link
                  key={row.id}
                  to="/tournaments/$tournamentId"
                  params={{ tournamentId: row.tournament_id }}
                  className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-white/5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">
                      {row.tournament_name}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                      {row.team_name} · Slot #{row.slot_number || "–"} · {formatSlotDate(row.created_date)}
                    </p>
                  </div>
                  <StatusBadge status={row.status} />
                </Link>
              ))}
            </Panel>
          </section>

          <section>
            <SectionHeader title="Achievements" subtitle="Awarded by the admin team" />
            <Panel className="divide-y divide-white/5 p-2">
              {achievements.length === 0 && (
                <p className="px-3 py-5 text-sm text-muted-foreground">No achievements yet.</p>
              )}
              {achievements.map((row) => (
                <div key={row.id} className="flex items-start gap-3 px-2.5 py-2.5">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <div>
                    <p className="font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">{row.title}</p>
                    <p className="text-[11px] text-muted-foreground">{row.description}</p>
                  </div>
                </div>
              ))}
            </Panel>
          </section>
        </div>
      </div>
    </div>
  );
}