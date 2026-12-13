"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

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
      <div className="flex flex-col gap-3">
        <p>Check <b>{email}</b> for a sign-in link, and open it in this browser.</p>
        <button onClick={() => setSent(false)} className="text-sm underline">Use a different email</button>
      </div>
    );
  }
  return (
    <form onSubmit={sendLink} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input type="email" required autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} className="input" />
      </label>
      <button disabled={busy} className="btn">{busy ? "Sending…" : "Email me a sign-in link"}</button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </form>
  );
}

export default function Login() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Sign in to HealthOffice</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
