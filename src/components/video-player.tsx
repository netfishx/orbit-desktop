import { Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { apiDelete, apiGet, apiPost } from "../lib/api";
import type { Res, VideoDetail, VideoItem } from "../lib/types";
import { VideoOverlay } from "./video-overlay";

interface VideoPlayerProps {
  video: VideoItem;
  isActive: boolean;
  onNext: () => void;
  onPrevious: () => void;
}

export function VideoPlayer({
  video,
  isActive,
  onNext,
  onPrevious,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [detail, setDetail] = useState<VideoDetail | null>(null);
  const [likeCount, setLikeCount] = useState(video.likeCount);
  const [isLiked, setIsLiked] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Fetch video detail when active
  useEffect(() => {
    if (!isActive) {
      setFileUrl(null);
      setDetail(null);
      setPaused(false);
      return;
    }

    let cancelled = false;
    setLoadingDetail(true);

    apiGet<VideoDetail>(`/videos/${video.id}/detail`).then(
      (res: Res<VideoDetail>) => {
        if (cancelled) return;
        if (res.data) {
          setDetail(res.data);
          setFileUrl(res.data.video.fileUrl);
          setLikeCount(res.data.video.likeCount);
          setIsLiked(res.data.interaction?.isLiked ?? false);
        }
        setLoadingDetail(false);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [isActive, video.id]);

  // Auto-play when active and fileUrl loaded
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (isActive && fileUrl) {
      el.play().catch(() => {
        // autoplay blocked, show play button
        setPaused(true);
      });
      setPaused(false);
    } else {
      el.pause();
    }
  }, [isActive, fileUrl]);

  const handleClick = useCallback(() => {
    const el = videoRef.current;
    if (!el || !fileUrl) return;

    if (el.paused) {
      el.play();
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  }, [fileUrl]);

  const handleLikeToggle = useCallback(() => {
    if (isLiked) {
      setIsLiked(false);
      setLikeCount((c) => c - 1);
      apiDelete(`/videos/${video.id}/like`);
    } else {
      setIsLiked(true);
      setLikeCount((c) => c + 1);
      apiPost(`/videos/${video.id}/like`, {});
    }
  }, [isLiked, video.id]);

  // Wheel handler for switching videos
  const lastWheelTime = useRef(0);
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      const now = Date.now();
      if (now - lastWheelTime.current < 500) return;
      lastWheelTime.current = now;

      if (e.deltaY > 0) {
        onNext();
      } else if (e.deltaY < 0) {
        onPrevious();
      }
    },
    [onNext, onPrevious],
  );

  return (
    <div
      className="relative flex h-full w-full items-center justify-center bg-black"
      onClick={handleClick}
      onWheel={handleWheel}
      onKeyDown={undefined}
    >
      {/* Video element */}
      {fileUrl ? (
        <video
          ref={videoRef}
          src={fileUrl}
          className="h-full w-full object-contain"
          loop
          playsInline
          preload="auto"
        >
          <track kind="captions" default />
        </video>
      ) : (
        <div className="flex flex-col items-center gap-4">
          {video.thumbnailUrl && (
            <img
              src={video.thumbnailUrl}
              alt={video.title ?? ""}
              className="max-h-[80%] max-w-[80%] object-contain opacity-50"
            />
          )}
          {loadingDetail && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
            </div>
          )}
        </div>
      )}

      {/* Play button overlay when paused */}
      {paused && fileUrl && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-black/50">
            <Play size={40} className="text-white" />
          </div>
        </div>
      )}

      {/* Overlay UI */}
      <VideoOverlay
        authorName={detail?.author.name ?? video.uploaderName}
        authorAvatar={detail?.author.avatarUrl ?? null}
        isVip={detail?.author.isVip ?? video.isUploaderVip}
        title={video.title}
        likeCount={likeCount}
        isLiked={isLiked}
        onLikeToggle={handleLikeToggle}
      />
    </div>
  );
}
