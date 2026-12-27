import SectionHeader from "@/components/common/SectionHeader";
import TournamentCard from "@/components/tournaments/TournamentCard";

export default function TournamentRail({
  title,
  subtitle,
  tournaments = [],
  actionTo = "/tournaments",
  actionLabel = "View all",
  emptyText,
}) {
  if (!tournaments.length) {
    if (!emptyText) return null;
    return (
      <section>
        <SectionHeader title={title} subtitle={subtitle} actionTo={actionTo} actionLabel={actionLabel} />
        <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-6 text-center text-sm text-muted-foreground">
          {emptyText}
        </div>
      </section>
    );
  }

  return (
    <section>
      <SectionHeader title={title} subtitle={subtitle} actionTo={actionTo} actionLabel={actionLabel} />
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
        {tournaments.map((tournament) => (
          <div key={tournament.id} className="w-[270px] shrink-0 snap-start sm:w-auto">
            <TournamentCard tournament={tournament} />
          </div>
        ))}
      </div>
    </section>
  );
}