import { AlertCircle } from "lucide-react";
import Panel from "@/components/common/Panel";
import { LoadingBlock } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";

export default function QueryFeedback({ query, label = "Loading" }) {
  if (!query.isError) return <LoadingBlock label={label} />;
  return (
    <Panel className="space-y-3 p-5" role="alert">
      <p className="flex items-center gap-2 text-sm text-destructive"><AlertCircle className="h-4 w-4" />Could not load this section.</p>
      <p className="text-sm text-muted-foreground">{query.error?.message || "Please try again."}</p>
      <Button variant="outline" onClick={() => query.refetch()}>Try again</Button>
    </Panel>
  );
}