import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";
import { apiPost } from "../lib/api";
import type { UploadUrlResponse } from "../lib/types";

const AVAILABLE_TAGS = [
  "搞笑",
  "音乐",
  "舞蹈",
  "美食",
  "游戏",
  "生活",
  "科技",
  "教育",
];

type UploadState = "idle" | "selected" | "uploading" | "success" | "error";

function uploadToS3(
  url: string,
  file: File,
  onProgress: (pct: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload failed: ${xhr.status}`));
    xhr.onerror = () => reject(new Error("Upload failed"));
    xhr.send(file);
  });
}

function UploadPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const canPublish =
    file !== null && selectedTags.length >= 1 && uploadState !== "uploading";

  const handleFileSelect = useCallback(
    (selectedFile: File | undefined) => {
      if (!selectedFile) return;
      if (!selectedFile.type.startsWith("video/")) {
        setErrorMsg("请选择视频文件");
        return;
      }
      // Revoke previous preview URL
      if (previewUrl) URL.revokeObjectURL(previewUrl);

      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setUploadState("selected");
      setErrorMsg("");
      setProgress(0);
    },
    [previewUrl],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      handleFileSelect(e.dataTransfer.files[0]);
    },
    [handleFileSelect],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const toggleTag = useCallback((tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((t) => t !== tag);
      }
      if (prev.length >= 3) return prev;
      return [...prev, tag];
    });
  }, []);

  const handlePublish = useCallback(async () => {
    if (!file) return;
    setUploadState("uploading");
    setProgress(0);
    setErrorMsg("");

    try {
      // Step 1: Get presigned URL
      const urlRes = await apiPost<UploadUrlResponse>("/videos/upload-url", {
        fileName: file.name,
        contentType: file.type,
      });

      if (urlRes.code !== 200 || !urlRes.data) {
        throw new Error(urlRes.msg || "获取上传地址失败");
      }

      // Step 2: Upload to S3
      await uploadToS3(urlRes.data.uploadUrl, file, setProgress);

      // Step 3: Confirm upload
      const confirmRes = await apiPost("/videos/confirm-upload", {
        s3Key: urlRes.data.s3Key,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        title: title || undefined,
        description: description || undefined,
        tags: selectedTags,
      });

      if (confirmRes.code !== 200) {
        throw new Error(confirmRes.msg || "确认上传失败");
      }

      setUploadState("success");
      setTimeout(() => navigate({ to: "/" }), 2000);
    } catch (err) {
      setUploadState("error");
      setErrorMsg(err instanceof Error ? err.message : "上传失败，请重试");
    }
  }, [file, title, description, selectedTags, navigate]);

  const handleRetry = useCallback(() => {
    setUploadState("selected");
    setProgress(0);
    setErrorMsg("");
  }, []);

  // Success state
  if (uploadState === "success") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-black">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
          <svg
            className="h-8 w-8 text-green-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <title>成功</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p className="text-xl font-medium text-white">发布成功！</p>
        <p className="text-sm text-zinc-400">正在跳转到首页...</p>
      </div>
    );
  }

  // Idle state — file selection
  if (uploadState === "idle") {
    return (
      <div className="flex h-full flex-col gap-6 overflow-y-auto bg-black p-6">
        <h1 className="text-2xl font-bold text-white">上传视频</h1>
        <div className="flex flex-1 items-center justify-center">
          <button
            type="button"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full max-w-lg cursor-pointer flex-col items-center gap-6 rounded-2xl border-2 border-dashed border-zinc-600 bg-transparent p-16 transition-colors hover:border-zinc-400"
          >
            <svg
              className="h-16 w-16 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <title>上传</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
            <div className="flex flex-col items-center gap-2">
              <p className="text-lg font-medium text-white">选择视频</p>
              <p className="text-sm text-zinc-400">
                点击选择或拖拽视频文件到此处
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
          </button>
        </div>
      </div>
    );
  }

  // Selected / Uploading / Error — two-column layout
  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto bg-black p-6">
      <h1 className="text-2xl font-bold text-white">上传视频</h1>

      <div className="flex flex-1 gap-8">
        {/* Left: Video preview */}
        <div className="flex flex-1 flex-col gap-4">
          <div className="overflow-hidden rounded-xl bg-zinc-900">
            {previewUrl && (
              <video src={previewUrl} controls className="w-full rounded-xl">
                <track kind="captions" />
              </video>
            )}
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadState === "uploading"}
            className="self-start rounded-lg bg-zinc-800 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-700 disabled:opacity-50"
          >
            更换视频
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
          />
        </div>

        {/* Right: Form */}
        <div className="flex w-80 shrink-0 flex-col gap-6">
          {/* Title */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="upload-title"
              className="text-sm font-medium text-zinc-300"
            >
              标题
              <span className="text-zinc-500"> ({title.length}/200)</span>
            </label>
            <input
              id="upload-title"
              type="text"
              value={title}
              onChange={(e) =>
                e.target.value.length <= 200 && setTitle(e.target.value)
              }
              placeholder="给视频起个名字"
              disabled={uploadState === "uploading"}
              className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="upload-description"
              className="text-sm font-medium text-zinc-300"
            >
              简介
              <span className="text-zinc-500">
                {" "}
                ({description.length}/1000)
              </span>
            </label>
            <textarea
              id="upload-description"
              value={description}
              onChange={(e) =>
                e.target.value.length <= 1000 && setDescription(e.target.value)
              }
              placeholder="介绍一下你的视频"
              rows={4}
              disabled={uploadState === "uploading"}
              className="resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          {/* Tags */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-zinc-300">
              标签
              <span className="text-zinc-500">
                {" "}
                (已选 {selectedTags.length}/3)
              </span>
            </span>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    disabled={
                      uploadState === "uploading" ||
                      (!isSelected && selectedTags.length >= 3)
                    }
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      isSelected
                        ? "bg-blue-500 text-white"
                        : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-40"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Progress + Actions */}
      <div className="flex flex-col gap-4 border-t border-zinc-800 pt-4">
        {/* Progress bar */}
        {uploadState === "uploading" && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">上传中...</span>
              <span className="text-sm font-medium text-white">
                {progress}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMsg && <p className="text-sm text-red-400">{errorMsg}</p>}

        {/* Action buttons */}
        <div className="flex items-center gap-4">
          {uploadState === "error" ? (
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-lg bg-blue-500 px-6 py-2 font-medium text-white transition-opacity hover:opacity-90"
            >
              重试
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              disabled={!canPublish}
              className="rounded-lg bg-blue-500 px-6 py-2 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {uploadState === "uploading" ? "上传中..." : "发布"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/upload")({
  component: UploadPage,
});
