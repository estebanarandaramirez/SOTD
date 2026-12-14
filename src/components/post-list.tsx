"use client";

import { PostCard } from "./post-card";
import { usePostListQuery } from "@/lib/use-post-list-query";
import type { FeedPost } from "@/types/database";

interface PostListProps {
  queryKey: readonly unknown[];
  initialPosts: FeedPost[];
  currentUserId?: string;
  variant: "banner" | "compact";
  loadMore: (offset: number) => Promise<FeedPost[]>;
}

export function PostList({ queryKey, initialPosts, currentUserId, variant, loadMore }: PostListProps) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = usePostListQuery({
    queryKey,
    initialPosts,
    loadMore,
  });

  const posts = data?.pages.flat() ?? initialPosts;

  return (
    <>
      <div className={variant === "banner" ? "space-y-4" : "space-y-2"}>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} currentUserId={currentUserId} variant={variant} />
        ))}
      </div>

      {hasNextPage && (
        <div className="flex justify-center pt-4">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="px-6 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
          >
            {isFetchingNextPage ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </>
  );
}
