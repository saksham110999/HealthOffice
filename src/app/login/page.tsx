"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, HeartPulse, Lock, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const POINTS = [
  { icon: Users, text: "A profile for everyone in your family" },
  { icon: FileText, text: "Reports and prescriptions, all in one place" },
  { icon: Lock, text: "Private to your household only" },
];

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
      <button onClick={signIn} disabled={busy} className="btn gap-3">
        <span className="flex size-6 items-center justify-center rounded-full bg-white text-[13px] font-bold text-[#4285F4]">G</span>
        {busy ? "Opening Google…" : "Continue with Google"}
      </button>
      <p className="text-center text-caption text-ink/60">No password needed.</p>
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
