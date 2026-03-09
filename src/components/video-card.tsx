import { Heart, Play } from "lucide-react";
import type { VideoItem } from "../lib/types";

interface VideoCardProps {
  video: VideoItem;
  onClick: () => void;
}

function formatLikeCount(count: number): string {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}w`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return String(count);
}

export function VideoCard({ video, onClick }: VideoCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-lg bg-zinc-800 transition-transform duration-200 hover:scale-[1.02]"
    >
      {video.thumbnailUrl ? (
        <img
          src={video.thumbnailUrl}
          alt={video.title ?? "视频缩略图"}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-zinc-900">
          <Play size={48} className="text-zinc-600" />
        </div>
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

      {/* Like count — top right */}
      <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-xs text-white">
        <Heart size={12} />
        <span>{formatLikeCount(video.likeCount)}</span>
      </div>

      {/* Bottom info */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-2">
        <p className="line-clamp-2 text-left text-sm font-medium text-white">
          {video.title ?? "无标题"}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-300">@{video.uploaderName}</span>
          <span className="text-xs text-zinc-400">{video.duration}</span>
        </div>
      </div>
    </button>
  );
}
