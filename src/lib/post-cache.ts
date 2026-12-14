"use client";

import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { FeedPost } from "@/types/database";

export function postKey(id: string) {
  return ["post", id] as const;
}

// Writes a freshly-fetched list's posts into the shared per-post cache.
// Called by usePostListQuery whenever it gets real server data (first
// load or a background refetch), since that's the only point anyone
// reliably knows a snapshot is current.
export function seedPostsCache(queryClient: QueryClient, posts: FeedPost[]) {
  for (const post of posts) {
    queryClient.setQueryData(postKey(post.id), post);
  }
}

// A post appears in several independently-fetched lists at once (Feed,
// Discover, Profile, Artist). Without a shared cache, liking it in one
// list never shows up in another until that other list happens to
// refetch from scratch. This keeps one cache entry per post id for its
// mutable social fields, so every PostCard rendering the same post reads
// (and writes) the same place.
//
// `initialData` here only seeds the cache the first time a post is ever
// seen this session — once a list has been fetched once, its posts stay
// reconciled into this same cache by usePostListQuery, which is the
// thing that actually knows when a fresh server snapshot has arrived
// (list queries can now be served from cache too, so a PostCard mounting
// is no longer proof that its prop is fresh — unlike before this cache
// existed, mounting is not a reliable signal to overwrite on its own).
export function usePostCache(initialPost: FeedPost): FeedPost {
  const { data } = useQuery({
    queryKey: postKey(initialPost.id),
    queryFn: () => initialPost,
    initialData: initialPost,
    staleTime: Infinity, // only ever changes via explicit patches/reconciliation
  });

  return data;
}

export function usePatchPost() {
  const queryClient = useQueryClient();
  return (id: string, patch: Partial<FeedPost> | ((post: FeedPost) => Partial<FeedPost>)) => {
    queryClient.setQueryData<FeedPost>(postKey(id), (prev) => {
      if (!prev) return prev;
      return { ...prev, ...(typeof patch === "function" ? patch(prev) : patch) };
    });
  };
}
