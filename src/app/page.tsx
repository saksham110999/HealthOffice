import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { age } from "@/lib/age";
import { addProfile, signOut } from "./actions";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

async function ProfileList() {
  const supabase = await createClient();
  const { data: profiles } = await supabase.from("profiles")
    .select("id, full_name, date_of_birth, blood_group, documents(count)")
    .order("created_at");

  if (!profiles?.length) return <p className="text-zinc-500">No family members yet. Add the first one below.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {profiles.map((p) => (
        <li key={p.id}>
          <Link href={`/profiles/${p.id}`} className="card flex justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900">
            <span className="font-medium">{p.full_name}</span>
            <span className="text-sm text-zinc-500">
              {[age(p.date_of_birth) !== null && `${age(p.date_of_birth)} y`, p.blood_group,
                `${p.documents[0]?.count ?? 0} docs`].filter(Boolean).join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">HealthOffice</h1>
        <form action={signOut}><button className="text-sm underline">Sign out</button></form>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Family</h2>
        <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
          <ProfileList />
        </Suspense>
      </section>

      <details className="card">
        <summary className="cursor-pointer font-medium">Add a family member</summary>
        <form action={addProfile} className="mt-3 flex flex-col gap-3 text-sm">
          <label className="flex flex-col gap-1">Full name
            <input name="full_name" required className="input" />
          </label>
          <label className="flex flex-col gap-1">Date of birth
            <input name="date_of_birth" type="date" className="input" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">Sex
              <select name="sex" className="input" defaultValue="">
                <option value="">—</option><option value="female">Female</option>
                <option value="male">Male</option><option value="other">Other</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">Blood group
              <select name="blood_group" className="input" defaultValue="">
                <option value="">—</option>
                {BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">Allergies
            <input name="allergies" placeholder="e.g. penicillin, peanuts" className="input" />
          </label>
          <button className="btn">Add</button>
        </form>
      </details>

      <p className="text-xs text-zinc-500">Not medical advice. Always consult a doctor.</p>
    </main>
  );
}
