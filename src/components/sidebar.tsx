import { Link } from "@tanstack/react-router";
import { Compass, Home, Upload, User } from "lucide-react";

const navItems = [
  { to: "/", icon: Home, label: "首页" },
  { to: "/explore", icon: Compass, label: "探索" },
  { to: "/upload", icon: Upload, label: "上传" },
] as const;

export function Sidebar() {
  return (
    <nav className="flex w-16 shrink-0 flex-col items-center justify-between bg-zinc-900 py-4">
      <div className="flex flex-col items-center gap-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-bold text-black">
          O
        </div>
        <div className="flex flex-col items-center gap-4">
          {navItems.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-1 rounded-lg p-2 text-zinc-400 transition-colors hover:text-white [&.active]:text-white"
              activeOptions={{ exact: to === "/" }}
            >
              <Icon size={24} />
              <span className="text-[10px]">{label}</span>
            </Link>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-zinc-400">
          <User size={20} />
        </div>
      </div>
    </nav>
  );
}
