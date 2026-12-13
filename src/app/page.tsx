import { Suspense } from "react";
import { connection } from "next/server";

// Asks Supabase "are you there?" on every visit, so we know the keys in .env.local work.
async function DbStatus() {
  await connection();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return <span>Database: keys missing in .env.local</span>;
  try {
    const res = await fetch(`${url}/auth/v1/health`, { headers: { apikey: key } });
    return <span>Database: {res.ok ? "connected ✓" : `error ${res.status}`}</span>;
  } catch {
    return <span>Database: can&apos;t reach {url}</span>;
  }
}

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-semibold">HealthOffice</h1>
      <p className="text-zinc-600 dark:text-zinc-400">
        One private place for your family&apos;s health records. Coming soon.
      </p>
      <p className="text-sm">
        <Suspense fallback="Database: checking…">
          <DbStatus />
        </Suspense>
      </p>
      <p className="text-xs text-zinc-500">
        Not medical advice. Always consult a doctor.
      </p>
    </main>
  );
}
