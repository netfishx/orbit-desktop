// Unified API response
export interface Res<T> {
  code: number;
  msg?: string;
  data?: T;
}

// Paginated response
export interface PageRes<T> {
  current: number;
  pages: number;
  records: T[];
  size: number;
  total: number;
}

// Auth
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  customerInfo: UserInfo;
  token: string;
  tokenType: string;
  expiresAt: number;
}

export interface UserInfo {
  id: number;
  username: string;
  name: string;
  avatarUrl: string | null;
  isVip: number;
}

// Video
export interface VideoItem {
  id: number;
  title: string | null;
  duration: string;
  durationSeconds: number;
  likeCount: number;
  thumbnailUrl: string | null;
  uploaderName: string;
  isUploaderVip: number;
}

export interface VideoDetail {
  video: {
    id: number;
    title: string | null;
    description: string | null;
    fileUrl: string;
    thumbnailUrl: string | null;
    likeCount: number;
    tags: string[] | null;
  };
  author: {
    id: number;
    name: string;
    avatarUrl: string | null;
    isVip: number;
  };
  interaction?: {
    isLiked: boolean;
    isFollowing: boolean;
  } | null;
}

// Upload
export interface UploadUrlResponse {
  uploadUrl: string;
  fileUrl: string;
  s3Key: string;
}

export interface ConfirmUploadRequest {
  s3Key: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  title?: string;
  description?: string;
  duration?: number;
  tags: string[];
}
