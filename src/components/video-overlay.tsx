import { Heart, UserCircle } from "lucide-react";

interface VideoOverlayProps {
  authorName: string;
  authorAvatar: string | null;
  isVip: number;
  title: string | null;
  likeCount: number;
  isLiked: boolean;
  onLikeToggle: () => void;
}

export function VideoOverlay({
  authorName,
  authorAvatar,
  isVip,
  title,
  likeCount,
  isLiked,
  onLikeToggle,
}: VideoOverlayProps) {
  return (
    <>
      {/* Right side action buttons */}
      <div className="absolute right-6 bottom-24 flex flex-col items-center gap-6">
        {/* Author avatar */}
        <div className="flex flex-col items-center gap-2">
          {authorAvatar ? (
            <img
              src={authorAvatar}
              alt={authorName}
              className="h-12 w-12 rounded-full border-2 border-white object-cover"
            />
          ) : (
            <UserCircle className="h-12 w-12 text-white" />
          )}
        </div>

        {/* Like button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onLikeToggle();
          }}
          className="flex flex-col items-center gap-2 transition-transform hover:scale-110"
        >
          <Heart
            size={32}
            className={
              isLiked
                ? "fill-red-500 text-red-500"
                : "text-white hover:text-red-400"
            }
          />
          <span className="text-sm text-white drop-shadow-lg">{likeCount}</span>
        </button>
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-6 left-6 right-20 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-white drop-shadow-lg">
            @{authorName}
          </span>
          {isVip === 1 && (
            <span className="rounded bg-yellow-500 px-1.5 py-0.5 text-xs font-bold text-black">
              VIP
            </span>
          )}
        </div>
        {title && (
          <p className="text-sm text-white/90 drop-shadow-lg">{title}</p>
        )}
      </div>
    </>
  );
}
