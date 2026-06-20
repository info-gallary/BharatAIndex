"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Activity } from "lucide-react";

const LINKS = [
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/arena", label: "Arena" },
  { href: "/benchmark", label: "Benchmark" },
  { href: "/agents", label: "Agents" },
  { href: "/docs", label: "Docs" },
  { href: "/methodology", label: "Methodology" },
  { href: "/about", label: "Mission" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-ink-line/70 bg-ink/70 backdrop-blur-xl">
      <nav className="container-x flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-saffron to-bharat-green">
            <Activity className="h-4 w-4 text-ink" strokeWidth={2.5} />
          </span>
          <span className="text-[15px] font-bold tracking-tight text-white">
            Bharat<span className="text-saffron"> AI</span> Index
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={clsx(
                "rounded-lg px-3 py-2 text-sm font-medium transition",
                pathname === l.href
                  ? "bg-ink-soft text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link href="/setup" className="btn-ghost hidden sm:inline-flex">
            Setup
          </Link>
          <Link href="/arena" className="btn-primary">
            Vote in Arena
          </Link>
        </div>
      </nav>
    </header>
  );
}
