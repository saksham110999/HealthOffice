"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, HeartPulse, Lock, MailCheck, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const POINTS = [
  { icon: Users, text: "A profile for everyone in your family" },
  { icon: FileText, text: "Reports and prescriptions, all in one place" },
  { icon: Lock, text: "Private to your household only" },
];

// Passwordless sign-in: enter email, click the link Supabase emails you.
// Open the link in the same browser you requested it from: that browser holds the other half of the key.
function LoginForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    useSearchParams().get("error") ? "That link didn't work. It may have expired, or been opened in a different browser. Request a new one." : "",
  );

  async function sendLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (error) setError(error.message);
    else { setError(""); setSent(true); }
  }

  if (sent) {
    return (
      <div className="rise card flex flex-col items-center gap-4 p-8 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-accent/10 text-accent">
          <MailCheck size={28} />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-title font-semibold">Check your inbox</h2>
          <p className="text-ink/60">
            We sent a sign-in link to <span className="font-semibold text-ink/80">{email}</span>.
            Open it in this browser.
          </p>
        </div>
        <button onClick={() => setSent(false)} className="btn-secondary w-full">Use a different email</button>
      </div>
    );
  }

  return (
    <form onSubmit={sendLink} className="flex flex-col gap-4">
      <label className="label">
        Email
        <input type="email" required autoComplete="email" placeholder="you@example.com" value={email}
          onChange={(e) => setEmail(e.target.value)} className="input font-normal text-ink" />
      </label>
      {error && <p role="alert" className="text-caption text-red-600 dark:text-red-400">{error}</p>}
      <button disabled={busy} className="btn">{busy ? "Sending…" : "Email me a sign-in link"}</button>
      <p className="text-center text-caption text-ink/60">No password needed.</p>
    </form>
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
