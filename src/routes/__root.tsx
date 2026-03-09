/// <reference types="vite/client" />

import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  redirect,
  useRouterState,
} from "@tanstack/react-router";
import { Sidebar } from "../components/sidebar";
import { getToken } from "../lib/auth";
import appCss from "../styles.css?url";

function RootComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoginPage = pathname === "/login";

  if (isLoginPage) {
    return (
      <html lang="zh-CN">
        <head>
          <HeadContent />
        </head>
        <body className="antialiased bg-black text-white">
          <Outlet />
          <Scripts />
        </body>
      </html>
    );
  }

  return (
    <html lang="zh-CN">
      <head>
        <HeadContent />
      </head>
      <body className="antialiased">
        <div className="flex h-screen bg-black text-white">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>
        <Scripts />
      </body>
    </html>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Orbit Desktop" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  beforeLoad: async ({ location }) => {
    // Skip auth check during SSR prerender (no localStorage/Tauri on server)
    if (typeof window === "undefined") return;

    const token = await getToken();
    if (!token && location.pathname !== "/login") {
      throw redirect({ to: "/login" });
    }
    if (token && location.pathname === "/login") {
      throw redirect({ to: "/" });
    }
  },
  component: RootComponent,
});
