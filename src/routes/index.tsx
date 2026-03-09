import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { VideoPlayer } from "../components/video-player";
import { apiGet } from "../lib/api";
import type { PageRes, VideoItem } from "../lib/types";

function FeedPage() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<PageRes<VideoItem>>("/videos/featured?page=1&size=20").then(
      (res) => {
        if (res.data) {
          setVideos(res.data.records);
        }
        setLoading(false);
      },
    );
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, videos.length - 1));
  }, [videos.length]);

  const handlePrevious = useCallback(() => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-black">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-black">
        <p className="text-lg text-zinc-400">暂无视频</p>
      </div>
    );
  }

  const currentVideo = videos[currentIndex];

  return (
    <div className="h-full w-full overflow-hidden bg-black">
      <VideoPlayer
        key={currentVideo.id}
        video={currentVideo}
        isActive={true}
        onNext={handleNext}
        onPrevious={handlePrevious}
      />
    </div>
  );
}

export const Route = createFileRoute("/")({
  component: FeedPage,
});
