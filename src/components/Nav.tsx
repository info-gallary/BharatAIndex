"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Github, ArrowRight } from "lucide-react";

const LINKS = [
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/arena", label: "Arena" },
  { href: "/benchmark", label: "Benchmark" },
  { href: "/agents", label: "Agents" },
  { href: "/docs", label: "Docs" },
  { href: "/methodology", label: "Methodology" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-ink-line/70 bg-ink/80 backdrop-blur-xl">
      <nav className="container-x flex h-16 items-center justify-between gap-4">
        {/* brand lockup */}
        <Link href="/" className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="Atlas AI Labs" className="h-9 w-9 rounded-lg ring-1 ring-white/10" />
          <span className="leading-none">
            <span className="block text-[15px] font-bold tracking-tight text-white">
              Bharat<span className="text-bharat-chakra"> AI</span> Index
            </span>
            <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.22em] text-slate-500">
              Atlas AI Labs
            </span>
          </span>
        </Link>

        {/* technical nav with active racing-underline */}
        <div className="hidden items-center gap-0.5 md:flex">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={clsx(
                  "relative px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition",
                  active ? "text-white" : "text-slate-400 hover:text-white"
                )}
              >
                {l.label}
                {active && <span className="racing-edge absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full" />}
              </Link>
            );
          })}
        </div>

        {/* actions */}
        <div className="flex items-center gap-2">
          <a
            href="https://github.com/"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-line text-slate-300 transition hover:border-bharat-chakra/50 hover:text-white"
          >
            <Github className="h-4 w-4" />
          </a>
          <Link
            href="/docs"
            className="inline-flex items-center gap-1.5 rounded-lg bg-bharat-blue px-3.5 py-2 text-[12px] font-semibold text-white transition hover:bg-blue-600"
          >
            Get started <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </nav>
      {/* brand signature accent */}
      <div className="racing-edge h-[2px] w-full opacity-70" />
    </header>
  );
}
