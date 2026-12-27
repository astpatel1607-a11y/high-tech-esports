import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import AnnouncementForm from "@/components/admin/AnnouncementForm";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { deleteAnnouncement } from "@/lib/fn-admin-content";

export default function AnnouncementAdminRow({ announcement, tournaments }) {
  const remove = useServerFn(deleteAnnouncement);
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function deleteRow() {
    if (!window.confirm(`Delete ${announcement.title}?`)) return;
    setBusy(true);
    try { await remove({ data: { announcementId: announcement.id } }); await client.invalidateQueries(); toast.success("Announcement deleted."); }
    catch (error) { toast.error(error.message); }
    finally { setBusy(false); }
  }
  return <div className="flex flex-wrap items-start justify-between gap-3 p-3">
    <div className="min-w-0 flex-1"><h2 className="font-heading text-sm font-bold">{announcement.title}</h2><p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">{announcement.body}</p></div>
    <div className="flex flex-wrap items-center gap-2"><StatusBadge status={announcement.published ? "published" : "draft"} /><AnnouncementForm announcement={announcement} tournaments={tournaments} /><Button variant="outline" size="sm" disabled={busy} onClick={deleteRow}>Delete</Button></div>
  </div>;
}