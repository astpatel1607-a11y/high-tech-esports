import { Button } from "@/components/ui/button";

export default function LoadMore({ query }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      {query.total !== undefined && <p className="text-xs text-muted-foreground">Showing {query.items.length} of {query.total}</p>}
      {query.hasNextPage && <Button variant="outline" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>{query.isFetchingNextPage ? "Loading..." : "Load more"}</Button>}
    </div>
  );
}