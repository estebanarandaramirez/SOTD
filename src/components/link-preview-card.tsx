import Image from "next/image";
import type { LinkPreview } from "@/lib/link-preview";

export function LinkPreviewCard({ preview }: { preview: LinkPreview }) {
  const thumbSrc = preview.type === "post" ? preview.albumArtUrl : preview.avatarUrl;

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-secondary/50">
      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
        {thumbSrc ? (
          <Image src={thumbSrc} alt="" width={40} height={40} className="object-cover w-full h-full" />
        ) : (
          <span className="text-sm font-semibold text-muted-foreground">
            {preview.username[0].toUpperCase()}
          </span>
        )}
      </div>
      <p className="text-sm leading-snug">
        {preview.type === "profile" ? (
          <>
            <span className="font-semibold">{preview.username}</span> invited you to SOTD
          </>
        ) : (
          <>
            <span className="font-semibold">{preview.username}</span> shared a song with you —{" "}
            <span className="font-medium">{preview.trackName}</span> by {preview.artistName}
          </>
        )}
      </p>
    </div>
  );
}
