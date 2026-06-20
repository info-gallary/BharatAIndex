import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="text-6xl font-extrabold text-saffron">404</div>
      <h1 className="mt-3 text-2xl font-bold text-white">Page not found</h1>
      <p className="mt-2 max-w-md text-slate-400">
        That route isn&apos;t on the Index. Head back to the rankings or judge a battle.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/leaderboard" className="btn-primary">View leaderboard</Link>
        <Link href="/" className="btn-ghost">Home</Link>
      </div>
    </div>
  );
}
