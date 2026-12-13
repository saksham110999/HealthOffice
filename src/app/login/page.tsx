"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Passwordless sign-in: enter email, receive a 6-digit code, type it in.
export default function Login() {
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  async function sendCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email });
    setBusy(false);
    if (error) setError(error.message);
    else { setError(""); setCodeSent(true); }
  }

  async function verifyCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const token = String(new FormData(e.currentTarget).get("code")).trim();
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    setBusy(false);
    if (error) setError(error.message);
    else { router.push("/"); router.refresh(); }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Sign in to HealthOffice</h1>
      {!codeSent ? (
        <form onSubmit={sendCode} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} className="input" />
          </label>
          <button disabled={busy} className="btn">{busy ? "Sending…" : "Email me a code"}</button>
        </form>
      ) : (
        <form onSubmit={verifyCode} className="flex flex-col gap-3">
          <p className="text-sm">We sent a code to <b>{email}</b>.</p>
          <label className="flex flex-col gap-1 text-sm">
            Code from the email
            <input name="code" required inputMode="numeric" autoComplete="one-time-code" className="input" />
          </label>
          <button disabled={busy} className="btn">{busy ? "Checking…" : "Sign in"}</button>
          <button type="button" onClick={() => setCodeSent(false)} className="text-sm underline">
            Use a different email
          </button>
        </form>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </main>
  );
}
