import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Lock, ScrollText, ShieldCheck, Trophy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Panel from "@/components/common/Panel";
import SectionHeader from "@/components/common/SectionHeader";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState, { LoadingBlock } from "@/components/common/EmptyState";
import StandingsTable from "@/components/standings/StandingsTable";
import MatchList from "@/components/tournaments/MatchList";
import RegistrationDialog from "@/components/tournaments/RegistrationDialog";
import RegistrationStatusCard from "@/components/tournaments/RegistrationStatusCard";
import TournamentInfoGrid from "@/components/tournaments/TournamentInfoGrid";
import TournamentRoster from "@/components/tournaments/TournamentRoster";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { formatINR } from "@/lib/brand";
import { cancelRegistration, getTournamentRoster, submitPayment } from "@/lib/fn-players";
import { configForGame, fetchConfigs, fetchGames, fetchTournamentResults, gameFormat } from "@/lib/queries";
import { buildStandings } from "@/lib/scoring";
import { effectiveTournamentStatus } from "@/lib/tournamentStatus";

export const Route = createFileRoute("/_authed/tournaments/$tournamentId")({
  component: TournamentDetailPage,
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function TournamentDetailPage() {
  const { tournamentId } = Route.useParams();
  const { user } = useAuth();
  const rosterFn = useServerFn(getTournamentRoster);
  const cancelFn = useServerFn(cancelRegistration);
  const payFn = useServerFn(submitPayment);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["tournament", tournamentId],
    queryFn: async () => {
      const tournament = await base44.entities.Tournament.get(tournamentId);
      const [matches, results, configs, games, roster, registrations] = await Promise.all([
        base44.entities.Match.filter({ tournament_id: tournamentId }, { sort: "match_number", limit: 50 }).then(asArray),
        fetchTournamentResults(tournamentId),
        fetchConfigs(),
        fetchGames(),
        rosterFn({ data: { tournamentId } }),
        base44.entities.Registration.filter(
          { tournament_id: tournamentId, created_by_id: user.id },
          { sort: "-created_date", limit: 1 },
        ).then(asArray),
      ]);
      const myRegistration = registrations[0] || null;
      const payment = myRegistration
        ? asArray(
            await base44.entities.Payment.filter(
              { registration_id: myRegistration.id },
              { sort: "-created_date", limit: 1 },
            ),
          )[0] || null
        : null;
      return { tournament, matches, results, configs, games, roster, myRegistration, payment };
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelFn({ data: { registrationId: data.myRegistration.id } }),
    onSuccess: () => {
      toast.success("Registration cancelled.");
      refetch();
    },
    onError: (error) => toast.error(error?.message || "Could not cancel the registration."),
  });

  const payMutation = useMutation({
    mutationFn: (utr) => payFn({ data: { registrationId: data.myRegistration.id, utr } }),
    onSuccess: () => {
      toast.success("UTR submitted for verification.");
      refetch();
    },
    onError: (error) => toast.error(error?.message || "Could not submit the payment."),
  });

  if (isLoading || !data) return <LoadingBlock label="Loading tournament" />;

  const { tournament, matches, results, configs, games, roster, myRegistration, payment } = data;
  const config = tournament.scoring_config_id
    ? configs.find((row) => row.id === tournament.scoring_config_id)
    : configForGame(configs, tournament.game_slug);
  const type = gameFormat(games, tournament.game_slug);
  const published = results.filter((row) => row.published);
  const standings = buildStandings({
    results: published,
    config,
    type,
    tieBreakers: config?.tie_breakers,
  });
  const publishedMatches = matches.filter((match) => match.results_published);
  const slotsLeft = Math.max(0, Number(tournament.total_slots || 0) - Number(tournament.slots_booked || 0));
  const liveRegistration =
    myRegistration && ["pending", "approved"].includes(myRegistration.status) ? myRegistration : null;
  const canRegister =
    tournament.registration_open &&
    tournament.status !== "completed" &&
    tournament.status !== "cancelled" &&
    !liveRegistration;

  return (
    <div className="animate-rise space-y-6">
      <Panel className="overflow-hidden p-0">
        <div className="relative h-40 sm:h-56">
          {tournament.banner_url ? (
            <Image src={tournament.banner_url} alt={tournament.name} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-primary/30 via-secondary to-background tech-grid" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220_46%_6%)] via-[hsl(220_46%_6%_/_0.4)] to-transparent" />
          <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge status={effectiveTournamentStatus(tournament)} />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/80">
                  {tournament.game_name}
                </span>
              </div>
              <h1 className="mt-2 font-heading text-xl font-extrabold uppercase leading-tight tracking-[0.04em] text-foreground text-glow sm:text-3xl">
                {tournament.name}
              </h1>
            </div>
            <span className="rounded-full border border-primary/30 bg-black/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
              {slotsLeft > 0 ? `${slotsLeft} slots left` : "Lobby full"}
            </span>
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel className="p-4 sm:p-5">
            <TournamentInfoGrid tournament={tournament} />
            {tournament.description && (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{tournament.description}</p>
            )}
          </Panel>

          <section>
            <SectionHeader title="Overall standings" subtitle="Auto-calculated from verified results" />
            <Panel className="p-3">
              <StandingsTable rows={standings} type={type} emptyText="Standings appear once the admin publishes the first match result." />
            </Panel>
          </section>

          {publishedMatches.length > 0 && (
            <section>
              <SectionHeader title="Match-by-match" subtitle="Published results per match" />
              <div className="space-y-3">
                {publishedMatches.map((match) => (
                  <Panel key={match.id} className="p-3">
                    <p className="mb-2 flex items-center gap-2 font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-foreground">
                      Match {match.match_number}
                      <span className="font-mono text-[10px] font-normal uppercase tracking-[0.14em] text-muted-foreground">
                        {match.map || "Map TBA"}
                      </span>
                    </p>
                    <StandingsTable
                      rows={buildStandings({
                        results: results.filter((row) => row.match_id === match.id && row.published),
                        config,
                        type,
                        tieBreakers: config?.tie_breakers,
                      })}
                      type={type}
                    />
                  </Panel>
                ))}
              </div>
            </section>
          )}

          <section>
            <SectionHeader title="Match schedule" subtitle="Room credentials open inside each match" />
            <MatchList matches={matches} />
          </section>

          <section>
            <SectionHeader title="Registered teams" subtitle={`${roster.length} rosters locked`} />
            <Panel className="px-4 py-2">
              <TournamentRoster roster={roster} />
            </Panel>
          </section>

          {tournament.rules && (
            <section>
              <SectionHeader title="Rules" subtitle="Read before you lock a slot" />
              <Panel className="p-4">
                <p className="flex items-start gap-2 whitespace-pre-line text-[12px] leading-relaxed text-muted-foreground">
                  <ScrollText className="mt-0.5 h-4 w-4 shrink-0 text-primary/70" />
                  {tournament.rules}
                </p>
              </Panel>
            </section>
          )}
        </div>

        <div className="space-y-4">
          <Panel glow className="p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">Your entry</p>
            {liveRegistration ? (
              <div className="mt-3">
                <RegistrationStatusCard
                  registration={liveRegistration}
                  payment={payment}
                  busy={cancelMutation.isPending || payMutation.isPending}
                  onCancel={() => {
                    if (window.confirm("Cancel this registration and release your slot?")) cancelMutation.mutate();
                  }}
                  onPay={(utr) => payMutation.mutate(utr)}
                />
              </div>
            ) : myRegistration ? (
              <div className="mt-3 space-y-3">
                <RegistrationStatusCard
                  registration={myRegistration}
                  payment={payment}
                  busy={false}
                  onRestart={canRegister ? () => setDialogOpen(true) : undefined}
                />
                {!canRegister && (
                  <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
                    <Lock className="h-3.5 w-3.5 text-primary/70" />
                    {tournament.status === "completed"
                      ? "This tournament has finished."
                      : tournament.registration_open
                        ? "All slots are booked."
                        : "Registration is closed for this event."}
                  </p>
                )}
              </div>
            ) : canRegister ? (
              <div className="mt-3 space-y-3">
                <p className="text-[12px] leading-relaxed text-muted-foreground">
                  Lock slot {Number(tournament.slots_booked || 0) + 1} of {tournament.total_slots} for{" "}
                  {Number(tournament.entry_fee) > 0 ? formatINR(tournament.entry_fee) : "free"}.
                </p>
                <Button
                  type="button"
                  onClick={() => setDialogOpen(true)}
                  className="h-11 w-full font-heading text-[11px] font-bold uppercase tracking-[0.16em]"
                >
                  Book slot
                </Button>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
                  <Lock className="h-3.5 w-3.5 text-primary/70" />
                  {tournament.status === "completed"
                    ? "This tournament has finished."
                    : tournament.registration_open
                      ? "All slots are booked."
                      : "Registration is closed for this event."}
                </p>
              </div>
            )}
          </Panel>

          <Panel className="p-4">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              <Trophy className="h-3.5 w-3.5 text-amber-300" /> Prize distribution
            </p>
            <div className="mt-3 space-y-2 text-[12px]">
              {[
                { place: "1st", share: 0.5 },
                { place: "2nd", share: 0.3 },
                { place: "3rd", share: 0.2 },
              ].map((row) => (
                <div key={row.place} className="flex items-center justify-between border-b border-white/5 pb-1.5 last:border-0">
                  <span className="font-mono uppercase tracking-[0.14em] text-muted-foreground">{row.place} place</span>
                  <span className="font-heading font-bold text-foreground">
                    {formatINR(Math.round(Number(tournament.prize_pool || 0) * row.share))}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
              <ShieldCheck className="h-3 w-3" /> Paid within 48h of finals
            </p>
          </Panel>
        </div>
      </div>

      {!roster.length && standings.length === 0 && (
        <EmptyState icon={Trophy} title="Fresh lobby" description="This event is brand new. Slots are open." />
      )}

      <RegistrationDialog
        tournament={tournament}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onRegistered={() => refetch()}
      />
    </div>
  );
}