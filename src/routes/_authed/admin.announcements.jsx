import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Megaphone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import Panel from "@/components/common/Panel";
import EmptyState, { LoadingBlock } from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import AnnouncementForm from "@/components/admin/AnnouncementForm";
import { Button } from "@/components/ui/button";
import { formatSlotDate } from "@/lib/brand";
import { deleteAnnouncement } from "@/lib/fn-admin-content";

export const Route = createFileRoute("/_authed/admin/announcements")({
  component: AdminAnnouncements,
});

const asArray = (page) => (Array.isArray(page) ? page : page?.items || []);

function AdminAnnouncements() {
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteAnnouncement);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-announcements"],
    queryFn: async () => {
      const [announcements, tournaments] = await Promise.all([
        base44.entities.Announcement.list({ sort: "-created_date", limit: 100 }),
        base44.entities.Tournament.list({ sort: "-created_date", limit: 100 }),
      ]);
      return { announcements: asArray(announcements), tournaments: asArray(tournaments) };
    },
  });

  async function removeRow(id) {
    try {
      await remove({ data: { announcementId: id } });
      toast.success("Announcement deleted.");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error(error?.message || "Could not delete this announcement.");
    }
  }

  if (isLoading || !data) return <LoadingBlock label="Loading announcements" />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {data.announcements.length} announcements
        </p>
        <AnnouncementForm tournaments={data.tournaments} />
      </div>

      {data.announcements.length === 0 ? (
        <EmptyState icon={Megaphone} title="No announcements yet" description="Publish one and it appears on the home feed immediately." />
      ) : (
        <Panel className="divide-y divide-white/5 p-2">
          {data.announcements.map((row) => (
            <div key={row.id} className="flex flex-wrap items-start justify-between gap-3 px-3 py-3">
              <div className="min-w-0">
                <p className="font-heading text-[11px] font-bold uppercase tracking-[0.05em] text-foreground">{row.title}</p>
                <p className="mt-0.5 line-clamp-2 max-w-2xl text-[11px] text-muted-foreground">{row.body}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
                  {row.type} · {row.author_name || "Admin"} · {formatSlotDate(row.created_date)}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <StatusBadge status={row.published ? "approved" : "pending"} />
                <AnnouncementForm announcement={row} tournaments={data.tournaments} />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => removeRow(row.id)}
                  className="h-7 border-red-500/30 bg-red-500/10 px-2 text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}