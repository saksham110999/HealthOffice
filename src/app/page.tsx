import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, LogOut, UserPlus, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { age } from "@/lib/age";
import { addProfile, signOut } from "./actions";
import { Sheet } from "./sheet";
import { Avatar } from "./ui";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

async function Family() {
  const supabase = await createClient();
  const { data: profiles } = await supabase.from("profiles")
    .select("id, full_name, date_of_birth, blood_group, documents(count)")
    .order("created_at");

  if (!profiles?.length) {
    return (
      <div className="rise card flex flex-col items-center gap-4 px-6 py-12 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-accent/10 text-accent">
          <Users size={28} />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-title font-semibold">Start with your family</h2>
          <p className="text-ink/60">Add each person once. Then upload their reports and prescriptions to their profile.</p>
        </div>
      </div>
    );
  }

  const docTotal = profiles.reduce((n, p) => n + (p.documents[0]?.count ?? 0), 0);
  return (
    <>
      {/* Values first, labels second. */}
      <div className="grid grid-cols-2 gap-3">
        {[[profiles.length, profiles.length === 1 ? "person" : "people"], [docTotal, docTotal === 1 ? "document" : "documents"]]
          .map(([n, label]) => (
            <div key={label} className="card flex flex-col gap-1 p-4">
              <span className="text-display font-semibold tabular-nums">{n}</span>
              <span className="text-caption text-ink/60">{label}</span>
            </div>
          ))}
      </div>

      <ul className="flex flex-col gap-3">
        {profiles.map((p, i) => {
          const years = age(p.date_of_birth);
          const docs = p.documents[0]?.count ?? 0;
          return (
            <li key={p.id} className="rise" style={{ animationDelay: `${i * 40}ms` }}>
              <Link href={`/profiles/${p.id}`}
                className="card flex items-center gap-4 p-4 transition active:scale-[0.99]">
                <Avatar name={p.full_name} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold">{p.full_name}</span>
                  <span className="text-caption text-ink/60">
                    {[years !== null && `${years} yrs`, p.blood_group].filter(Boolean).join(" · ") || "Add details"}
                  </span>
                </div>
                <span className="rounded-full bg-ink/5 px-3 py-1 text-caption font-semibold tabular-nums text-ink/60">
                  {docs} {docs === 1 ? "doc" : "docs"}
                </span>
                <ChevronRight size={20} className="text-ink/30" />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function FamilySkeleton() {
  return (
    <>
      <div className="grid grid-cols-2 gap-3"><div className="skeleton h-20" /><div className="skeleton h-20" /></div>
      {[0, 1, 2].map((i) => <div key={i} className="skeleton h-20" />)}
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 pb-32 pt-8">
      <header className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-caption font-semibold uppercase tracking-wider text-accent">HealthOffice</span>
          <h1 className="text-display font-semibold">Your family</h1>
        </div>
        <form action={signOut}>
          <button aria-label="Sign out" className="icon-btn -mr-3"><LogOut size={20} /></button>
        </form>
      </header>

      <Suspense fallback={<FamilySkeleton />}>
        <Family />
      </Suspense>

      <p className="text-center text-caption text-ink/60">HealthOffice organises records. It isn&apos;t medical advice.</p>

      <Sheet title="Add family member" trigger={<><UserPlus size={20} /> Add family member</>}>
        <form action={addProfile} className="flex flex-col gap-6">
          <label className="label">Full name
            <input name="full_name" required autoComplete="off" className="input font-normal text-ink" />
          </label>
          <label className="label">Date of birth
            <input name="date_of_birth" type="date" className="input font-normal text-ink" />
          </label>
          <fieldset className="label">
            <legend className="mb-2">Sex</legend>
            <div className="grid grid-cols-3 gap-2">
              {["female", "male", "other"].map((s) => (
                <label key={s} className="chip capitalize">
                  <input type="radio" name="sex" value={s} className="sr-only" />{s}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="label">
            <legend className="mb-2">Blood group</legend>
            <div className="grid grid-cols-4 gap-2">
              {BLOOD_GROUPS.map((b) => (
                <label key={b} className="chip">
                  <input type="radio" name="blood_group" value={b} className="sr-only" />{b}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="label">Allergies
            <input name="allergies" placeholder="e.g. penicillin, peanuts" className="input font-normal text-ink" />
          </label>
          <button className="btn">Save family member</button>
        </form>
      </Sheet>
    </main>
  );
}
