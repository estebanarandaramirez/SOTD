"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { FeedPost } from "@/types/database";

export function postKey(id: string) {
  return ["post", id] as const;
}

// A post appears in several independently-fetched lists at once (Feed,
// Discover, Profile, Artist). Without a shared cache, liking it in one
// list never shows up in another until that other list happens to
// refetch from scratch. This keeps one cache entry per post id for its
// mutable social fields, so every PostCard rendering the same post reads
// (and writes) the same place.
export function usePostCache(initialPost: FeedPost): FeedPost {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: postKey(initialPost.id),
    queryFn: () => initialPost,
    initialData: initialPost,
    staleTime: Infinity, // only ever changes via explicit patches below
  });

  // Each mount here corresponds to a fresh server-rendered list (lists
  // aren't cached across navigations yet), so treat it as the latest
  // known truth and let it win over whatever's already cached — e.g. a
  // like from a different user that an earlier-opened list never saw.
  useEffect(() => {
    queryClient.setQueryData(postKey(initialPost.id), initialPost);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPost.id]);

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
