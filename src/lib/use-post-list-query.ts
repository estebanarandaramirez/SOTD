"use client";

import { useEffect } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import type { FeedPost } from "@/types/database";
import { seedPostsCache } from "./post-cache";

const PAGE_SIZE = 10;

interface UsePostListQueryArgs {
  queryKey: readonly unknown[];
  initialPosts: FeedPost[];
  loadMore: (offset: number) => Promise<FeedPost[]>;
}

// Backs a paginated list (Feed, Discover, Profile, Artist) with a real
// cache instead of a local useState array that gets rebuilt from scratch
// on every mount. Revisiting a list whose query is still cached renders
// every previously-loaded page instantly — no refetch, no lost scroll
// position — while a genuinely fresh mount (new filter, cache expired)
// still gets the server-rendered first page immediately via initialData.
export function usePostListQuery({ queryKey, initialPosts, loadMore }: UsePostListQueryArgs) {
  const queryClient = useQueryClient();

  // `initialPosts` is a new array only when the server actually re-ran
  // this page's query (force-dynamic — always fresh), so it's the one
  // reliable "this is current truth" signal available here. Reconcile
  // it into the per-post cache every time it changes, even though the
  // infinite query's own cached pages (if any) are left alone.
  useEffect(() => {
    seedPostsCache(queryClient, initialPosts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPosts]);

  return useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam }) => {
      const posts = await loadMore(pageParam);
      seedPostsCache(queryClient, posts);
      return posts;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGE_SIZE) return undefined;
      return allPages.reduce((n, page) => n + page.length, 0);
    },
    initialData: () => ({ pages: [initialPosts], pageParams: [0] }),
  });
}
