import { getToken } from "./auth";
import type { Res } from "./types";

const BASE_URL = "http://95.40.34.158:51012/service/api";

/** Lazy-load Tauri HTTP plugin fetch at call time (avoids SSR + module init timing issues) */
async function getHttpFetch(): Promise<typeof globalThis.fetch> {
  if (typeof window !== "undefined") {
    try {
      const { fetch: tauriFetch } = await import("@tauri-apps/plugin-http");
      return tauriFetch;
    } catch {
      return globalThis.fetch;
    }
  }
  return globalThis.fetch;
}

export async function api<T>(
  path: string,
  options?: RequestInit,
): Promise<Res<T>> {
  const httpFetch = await getHttpFetch();
  const token = await getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await httpFetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...headers, ...(options?.headers as Record<string, string>) },
  });
  if (!res.ok) {
    return { code: res.status, msg: res.statusText };
  }
  return res.json();
}

export const apiGet = <T>(path: string) => api<T>(path);
export const apiPost = <T>(path: string, body: unknown) =>
  api<T>(path, { method: "POST", body: JSON.stringify(body) });
export const apiPut = <T>(path: string, body: unknown) =>
  api<T>(path, { method: "PUT", body: JSON.stringify(body) });
export const apiDelete = <T>(path: string) =>
  api<T>(path, { method: "DELETE" });
