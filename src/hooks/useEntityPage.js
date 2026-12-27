import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function useEntityPage(entity, filter = {}, sort = "-created_date", limit = 25) {
  const pages = useInfiniteQuery({
    queryKey: [entity, "pages", filter, sort],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) => base44.entities[entity].filter(filter, { sort, limit, cursor: pageParam }),
    getNextPageParam: (last) => last.has_more ? last.next_cursor : undefined,
  });
  const count = useQuery({
    queryKey: [entity, "count", filter],
    queryFn: () => base44.entities[entity].count(filter),
  });
  return { ...pages, items: pages.data?.pages.flatMap((page) => page.items) || [], total: count.data };
}