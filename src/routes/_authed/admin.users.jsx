import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import { LoadingBlock } from "@/components/common/EmptyState";
import UserRow from "@/components/admin/UserRow";
import { Input } from "@/components/ui/input";
import { fetchGames } from "@/lib/queries";

export const Route = createFileRoute("/_authed/admin/users")({
  component: AdminUsers,
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function AdminUsers() {
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const [users, games] = await Promise.all([base44.entities.User.list(), fetchGames()]);
      return { users: asArray(users), games };
    },
  });

  if (isLoading || !data) return <LoadingBlock label="Loading players" />;

  const term = search.trim().toLowerCase();
  const rows = data.users.filter((member) => {
    if (!term) return true;
    return `${member.full_name || ""} ${member.email || ""}`.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email"
          className="h-9 pl-8 text-xs"
        />
      </div>

      <Panel className="divide-y divide-white/5 p-2">
        {rows.length === 0 && <p className="px-3 py-5 text-sm text-muted-foreground">No players match that search.</p>}
        {rows.map((member) => (
          <UserRow key={member.id} member={member} gameSlugs={data.games.map((game) => game.slug)} />
        ))}
      </Panel>

      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
        {data.users.length} accounts · admins can manage every record in the platform
      </p>
    </div>
  );
}