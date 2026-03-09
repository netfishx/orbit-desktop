import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/upload")({
  component: () => (
    <div className="flex h-full items-center justify-center text-2xl">上传</div>
  ),
});
