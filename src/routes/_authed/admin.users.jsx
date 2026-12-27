import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import QueryFeedback from "@/components/common/QueryFeedback";
import UserRow from "@/components/admin/UserRow";
import { Input } from "@/components/ui/input";
import { fetchGames } from "@/lib/queries";

export const Route = createFileRoute("/_authed/admin/users")({
  component: AdminUsers,
  head: () => ({ meta: [{ title: "Manage players · High Tech Esports" }] }),
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function AdminUsers() {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => { const timer = setTimeout(() => setTerm(search.trim()), 300); return () => clearTimeout(timer); }, [search]);
  const query = useQuery({
    queryKey: ["admin-users", term],
    queryFn: async () => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const filter = term ? { $or: [{ full_name: { $regex: `(?i)${escaped}` } }, { email: { $regex: `(?i)${escaped}` } }] } : {};
      const [users, games] = await Promise.all([base44.entities.User.filter(filter), fetchGames()]);
      return { users: asArray(users), games };
    },
  });

  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading players" />;
  const data = query.data;
  const rows = data.users;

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
          <UserRow key={member.id} member={member} games={data.games} />
        ))}
      </Panel>

      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
        {data.users.length} matching accounts · admins can see and change all data and manage users
      </p>
    </div>
  );
}