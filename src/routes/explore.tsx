import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { VideoCard } from "../components/video-card";
import { apiGet } from "../lib/api";
import type { PageRes, VideoItem } from "../lib/types";

function ExplorePage() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    apiGet<PageRes<VideoItem>>("/videos?page=1&size=20").then((res) => {
      if (res.data) {
        setVideos(res.data.records);
      }
      setLoading(false);
    });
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

  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto bg-black p-6">
      <h1 className="text-2xl font-bold text-white">探索</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {videos.map((video) => (
          <VideoCard
            key={video.id}
            video={video}
            onClick={() => navigate({ to: "/" })}
          />
        ))}
      </div>
    </div>
  );
}

export const Route = createFileRoute("/explore")({
  component: ExplorePage,
});
