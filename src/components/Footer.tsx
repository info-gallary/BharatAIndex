import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink-line/70">
      <div className="container-x flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-sm font-bold text-white">
            Bharat<span className="text-saffron"> AI</span> Index
          </div>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            The independent, sovereign standard for evaluating Indian AI. Open methodology,
            real model calls, reproducible scores.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            An independent rating product by <span className="font-semibold text-slate-300">Atlas AI Labs</span>.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/leaderboard" className="link-muted">Leaderboard</Link>
          <Link href="/arena" className="link-muted">Arena</Link>
          <Link href="/benchmark" className="link-muted">Benchmark</Link>
          <Link href="/docs" className="link-muted">Docs</Link>
          <Link href="/methodology" className="link-muted">Methodology</Link>
          <Link href="/about" className="link-muted">Mission</Link>
        </div>
      </div>
      <div className="container-x pb-8 text-xs text-slate-500">
        © 2026 Atlas AI Labs · Built in India · Evaluation is sovereignty. Numbers shown reflect
        models configured on this instance.
      </div>
    </footer>
  );
}
