import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Megaphone } from "lucide-react";
import useEntityPage from "@/hooks/useEntityPage";
import { fetchAllTournaments } from "@/lib/queries";
import Panel from "@/components/common/Panel";
import EmptyState from "@/components/common/EmptyState";
import QueryFeedback from "@/components/common/QueryFeedback";
import LoadMore from "@/components/common/LoadMore";
import AnnouncementForm from "@/components/admin/AnnouncementForm";
import AnnouncementAdminRow from "@/components/admin/AnnouncementAdminRow";

export const Route = createFileRoute("/_authed/admin/announcements")({
  component: AdminAnnouncements,
  head: () => ({ meta: [{ title: "Manage announcements · High Tech Esports" }] }),
});

function AdminAnnouncements() {
  const query = useEntityPage("Announcement");
  const tournaments = useQuery({ queryKey: ["admin-tournament-options"], queryFn: fetchAllTournaments });
  if (query.isPending || query.isError) return <QueryFeedback query={query} label="Loading announcements" />;
  if (tournaments.isPending || tournaments.isError) return <QueryFeedback query={tournaments} label="Loading tournaments" />;
  return <div className="space-y-4">
    <div className="flex justify-end"><AnnouncementForm tournaments={tournaments.data} /></div>
    {!query.items.length ? <EmptyState icon={Megaphone} title="No announcements yet" description="Create an update for your players." /> :
      <Panel className="divide-y divide-border p-2">{query.items.map((announcement) => <AnnouncementAdminRow key={announcement.id} announcement={announcement} tournaments={tournaments.data} />)}</Panel>}
    <LoadMore query={query} />
  </div>;
}