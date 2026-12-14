"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, HeartPulse, Loader2, Lock, ShieldCheck, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const POINTS = [
  { icon: Users, text: "A profile for everyone in your family" },
  { icon: FileText, text: "Reports and prescriptions, all in one place" },
  { icon: Lock, text: "Private to your household only" },
];

// Google's official multicolour "G" (their brand rules ask for it unaltered).
function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

// Sign in with Google: Google confirms who you are, then sends you back to /auth/callback with a one-time code.
function LoginForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    useSearchParams().get("error") ? "Sign-in didn't finish. Please try again." : "",
  );

  async function signIn() {
    setBusy(true);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    // On success the browser is already leaving for Google; only failures land here.
    if (error) { setError(error.message); setBusy(false); }
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <p role="alert" className="text-caption text-red-600 dark:text-red-400">{error}</p>}
      <button onClick={signIn} disabled={busy}
        className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-surface font-semibold text-ink ring-1 ring-ink/10
          shadow-[0_8px_24px_-12px_rgb(var(--shadow)/0.35)] transition hover:ring-ink/20 active:scale-[0.98] disabled:opacity-60">
        {busy ? <Loader2 size={20} className="animate-spin text-ink/60" /> : <GoogleG />}
        {busy ? "Opening Google…" : "Continue with Google"}
      </button>
      <p className="flex items-center justify-center gap-2 text-caption text-ink/60">
        <ShieldCheck size={16} /> No password. We only see your name and email.
      </p>
    </div>
  );
}

export default function Login() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between gap-12 px-6 pb-8 pt-16">
      <section className="flex flex-col gap-8">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-on-accent shadow-lg shadow-accent/30">
          <HeartPulse size={28} />
        </span>
        <div className="flex flex-col gap-3">
          <h1 className="text-display font-semibold">Your family&apos;s health, in one place</h1>
          <p className="text-ink/60">HealthOffice keeps everyone&apos;s medical records organised and easy to find.</p>
        </div>
        <ul className="flex flex-col gap-4">
          {POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-ink/80">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Icon size={20} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </section>

      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
