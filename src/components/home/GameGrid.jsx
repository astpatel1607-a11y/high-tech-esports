import GameCard from "@/components/games/GameCard";
import SectionHeader from "@/components/common/SectionHeader";

export default function GameGrid({ games = [], counts = {} }) {
  return (
    <section>
      <SectionHeader title="Choose your arena" subtitle="Three titles. One competitive ladder." actionTo="/tournaments" actionLabel="All tournaments" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((game) => (
          <GameCard key={game.id || game.slug} game={game} tournamentCount={counts[game.slug] || 0} />
        ))}
      </div>
    </section>
  );
}