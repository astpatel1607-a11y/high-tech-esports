import { useState } from "react";
import NewMatchForm from "@/components/admin/NewMatchForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function EditMatchDialog({ match }) {
  const [open, setOpen] = useState(false);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild><Button variant="outline" size="sm">Edit match</Button></DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>Edit match {match.match_number}</DialogTitle></DialogHeader>
      {open && <NewMatchForm tournamentId={match.tournament_id} match={match} onSaved={() => setOpen(false)} />}
    </DialogContent>
  </Dialog>;
}