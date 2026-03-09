import { Store } from "@tauri-apps/plugin-store";

const STORE_KEY = "auth_token";
const EXPIRES_KEY = "auth_expires_at";
let store: Store | null = null;

async function getStore(): Promise<Store | null> {
  if (store) return store;
  try {
    store = await Store.load(".orbit-store.dat");
    return store;
  } catch {
    // Tauri not available (running in browser dev mode)
    return null;
  }
}

export async function getToken(): Promise<string | null> {
  const s = await getStore();
  if (s) {
    const token = await s.get<string>(STORE_KEY);
    const expiresAt = await s.get<number>(EXPIRES_KEY);
    if (token && expiresAt && Date.now() < expiresAt) {
      return token;
    }
    return null;
  }
  // Fallback to localStorage
  const token = localStorage.getItem(STORE_KEY);
  const expiresAt = localStorage.getItem(EXPIRES_KEY);
  if (token && expiresAt && Date.now() < Number(expiresAt)) {
    return token;
  }
  return null;
}

/** Normalize expiresAt: accept seconds or ms, fallback to 7 days */
function normalizeExpiresAt(expiresAt: number | undefined | null): number {
  if (!expiresAt) return Date.now() + 7 * 24 * 60 * 60 * 1000;
  // If value looks like seconds (before year 2100 in seconds), convert to ms
  if (expiresAt < 1e12) return expiresAt * 1000;
  return expiresAt;
}

export async function setToken(
  token: string,
  expiresAt?: number | null,
): Promise<void> {
  const expiresMs = normalizeExpiresAt(expiresAt);
  const s = await getStore();
  if (s) {
    await s.set(STORE_KEY, token);
    await s.set(EXPIRES_KEY, expiresMs);
    await s.save();
  } else {
    localStorage.setItem(STORE_KEY, token);
    localStorage.setItem(EXPIRES_KEY, String(expiresMs));
  }
}

const USER_KEY = "auth_user";

export async function setUser(user: {
  name: string;
  avatarUrl: string | null;
}): Promise<void> {
  const s = await getStore();
  if (s) {
    await s.set(USER_KEY, user);
    await s.save();
  } else {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export async function getUser(): Promise<{
  name: string;
  avatarUrl: string | null;
} | null> {
  const s = await getStore();
  if (s) {
    return (await s.get(USER_KEY)) ?? null;
  }
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function clearToken(): Promise<void> {
  const s = await getStore();
  if (s) {
    await s.delete(STORE_KEY);
    await s.delete(EXPIRES_KEY);
    await s.delete(USER_KEY);
    await s.save();
  } else {
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem(EXPIRES_KEY);
    localStorage.removeItem(USER_KEY);
  }
}
