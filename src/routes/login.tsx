import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { apiPost } from "../lib/api";
import { setToken, setUser } from "../lib/auth";
import type { LoginResponse } from "../lib/types";

function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await apiPost<LoginResponse>("/auth/login", {
        username,
        password,
      });

      if (res.code === 0 && res.data) {
        await setToken(res.data.token, res.data.expiresAt);
        await setUser({
          name: res.data.customerInfo.name,
          avatarUrl: res.data.customerInfo.avatarUrl,
        });
        navigate({ to: "/" });
      } else {
        setError(res.msg || "登录失败，请重试");
      }
    } catch {
      setError("网络错误，请检查连接");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-black">
      <form
        onSubmit={handleSubmit}
        className="flex w-80 flex-col gap-6 rounded-2xl bg-zinc-900 p-8"
      >
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl font-bold text-black">
            O
          </div>
          <h1 className="text-2xl font-bold text-white">Orbit</h1>
        </div>

        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="用户名"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
          <input
            type="password"
            placeholder="密码"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
        </div>

        {error && <p className="text-center text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-white px-4 py-2 font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "登录中..." : "登录"}
        </button>
      </form>
    </div>
  );
}

export const Route = createFileRoute("/login")({
  component: LoginPage,
});
