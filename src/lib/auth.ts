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

export async function setToken(
  token: string,
  expiresAt: number,
): Promise<void> {
  const s = await getStore();
  if (s) {
    await s.set(STORE_KEY, token);
    await s.set(EXPIRES_KEY, expiresAt);
    await s.save();
  } else {
    localStorage.setItem(STORE_KEY, token);
    localStorage.setItem(EXPIRES_KEY, String(expiresAt));
  }
}

export async function clearToken(): Promise<void> {
  const s = await getStore();
  if (s) {
    await s.delete(STORE_KEY);
    await s.delete(EXPIRES_KEY);
    await s.save();
  } else {
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem(EXPIRES_KEY);
  }
}
