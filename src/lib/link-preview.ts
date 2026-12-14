import { createClient } from "@/lib/supabase/server";

export type LinkPreview =
  | { type: "profile"; userId: string; username: string; avatarUrl: string | null }
  | {
      type: "post";
      userId: string;
      username: string;
      avatarUrl: string | null;
      trackName: string;
      artistName: string;
      albumArtUrl: string | null;
    };

// Resolves a shared /post/:id or /profile/:username link to just enough
// public data (profiles/posts are both RLS-readable by anyone) to show a
// "so-and-so shared this with you" preview on the login/signup screen,
// without opening those routes themselves up to logged-out visitors.
export async function getLinkPreview(next: string | null): Promise<LinkPreview | null> {
  if (!next) return null;
  const supabase = createClient();

  const profileMatch = next.match(/^\/profile\/([^/?]+)/);
  if (profileMatch) {
    const { data } = await supabase
      .from("profiles")
      .select("id, username, avatar_url")
      .eq("username_lower", decodeURIComponent(profileMatch[1]).toLowerCase())
      .maybeSingle();
    if (!data) return null;
    return { type: "profile", userId: data.id, username: data.username, avatarUrl: data.avatar_url };
  }

  const postMatch = next.match(/^\/post\/([0-9a-fA-F-]+)/);
  if (postMatch) {
    const { data } = await supabase
      .from("posts")
      .select("user_id, track_name, artist_name, album_art_url, profiles!user_id(username, avatar_url)")
      .eq("id", postMatch[1])
      .maybeSingle();
    if (!data) return null;
    const profile = data.profiles as unknown as { username: string; avatar_url: string | null };
    return {
      type: "post",
      userId: data.user_id,
      username: profile.username,
      avatarUrl: profile.avatar_url,
      trackName: data.track_name,
      artistName: data.artist_name,
      albumArtUrl: data.album_art_url,
    };
  }

  return null;
}
