import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, FileStack, Pencil, ShieldAlert, ShieldCheck, Trash2, Upload as UploadIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { age } from "@/lib/age";
import { WORKOUT, bmi, capitalise, feetInches } from "@/lib/health";
import { deleteDocument, deleteProfile } from "../../actions";
import { ConfirmButton } from "../../confirm-button";
import { Sheet } from "../../sheet";
import { Avatar, DOC_TYPES, formatDate, type DocType } from "../../ui";
import { Upload } from "./upload";

async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (!p) notFound(); // also what someone from another household sees

  const { data: docs } = await supabase.from("documents")
    .select("id, doc_type, doc_date, file_name, file_path")
    .eq("profile_id", id)
    .order("doc_date", { ascending: false, nullsFirst: false });

  // Files are private: each link is a signed URL that stops working after an hour.
  const { data: signed } = docs?.length
    ? await supabase.storage.from("documents").createSignedUrls(docs.map((d) => d.file_path), 3600)
    : { data: [] };

  const years = age(p.date_of_birth);
  const stats = [
    { label: "Age", value: years ?? "—" },
    { label: "Blood group", value: p.blood_group ?? "—" },
    { label: "Sex", value: p.sex ? p.sex[0].toUpperCase() + p.sex.slice(1) : "—" },
  ];

  // Only rows that have a value: an empty profile stays short.
  const details = [
    ["Relationship", p.relationship && capitalise(p.relationship)],
    ["Contact", p.phone],
    ["Height", p.height_cm && feetInches(p.height_cm)],
    ["Weight", p.weight_kg && `${p.weight_kg} kg`],
    ["BMI", bmi(p.height_cm, p.weight_kg)],
    ["Waist", p.waist_cm && `${Math.round(p.waist_cm / 2.54)} in`],
    ["Smoking", p.smoking && capitalise(p.smoking)],
    ["Drinking", p.drinking && capitalise(p.drinking)],
    ["Workout", p.workout && WORKOUT[p.workout]],
  ].filter(([, v]) => v);
  const lists = [["Conditions", p.conditions], ["Family history", p.family_history]]
    .filter(([, v]) => v?.length) as [string, string[]][];

  return (
    <>
      <section className="flex flex-col items-center gap-4 text-center">
        <Avatar name={p.full_name} size="lg" />
        <div className="flex flex-col gap-1">
          <h1 className="text-display font-semibold">{p.full_name}</h1>
          {p.date_of_birth && <p className="text-caption text-ink/60">Born {formatDate(p.date_of_birth)}</p>}
        </div>
        <Link href={`/profiles/${p.id}/edit`} className="btn-secondary h-10 px-4 text-caption">
          <Pencil size={16} /> Edit details
        </Link>
      </section>

      {/* Values big, labels small. */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="card flex flex-col items-center gap-1 px-2 py-4">
            <span className="text-title font-semibold tabular-nums">{s.value}</span>
            <span className="text-caption text-ink/60">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Colour only where it carries meaning: amber means "allergies on record". */}
      {p.allergies ? (
        <div className="flex items-start gap-3 rounded-3xl bg-amber-500/12 p-4 text-amber-900 dark:text-amber-200">
          <ShieldAlert size={20} className="mt-0.5 shrink-0" />
          <div className="flex flex-col gap-1">
            <span className="text-caption font-semibold uppercase tracking-wider">Allergies</span>
            <span>{p.allergies}</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-3xl bg-ink/5 p-4 text-ink/60">
          <ShieldCheck size={20} className="shrink-0" />
          No allergies recorded
        </div>
      )}

      {(details.length > 0 || lists.length > 0) && (
        <section className="card flex flex-col px-6 py-2">
          {details.map(([label, value]) => (
            <div key={label} className="flex min-h-12 items-center justify-between gap-4 border-b border-ink/5 py-2 last:border-0">
              <span className="text-ink/60">{label}</span>
              <span className="text-right font-semibold tabular-nums">{value}</span>
            </div>
          ))}
          {lists.map(([label, items]) => (
            <div key={label} className="flex flex-col gap-2 border-b border-ink/5 py-4 last:border-0">
              <span className="text-ink/60">{label}</span>
              <div className="flex flex-wrap gap-2">
                {items.map((c) => <span key={c} className="rounded-full bg-accent/10 px-3 py-1 text-caption font-semibold text-accent">{c}</span>)}
              </div>
            </div>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-title font-semibold">Documents</h2>
          {!!docs?.length && <span className="text-caption tabular-nums text-ink/60">{docs.length}</span>}
        </div>

        {!docs?.length ? (
          <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-ink/10 px-6 py-10 text-center">
            <FileStack size={28} className="text-ink/30" />
            <p className="text-ink/60">No documents yet. Upload a lab report or prescription to start {p.full_name.split(" ")[0]}&apos;s record.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {docs.map((d, i) => {
              const t = DOC_TYPES[d.doc_type as DocType] ?? DOC_TYPES.other;
              return (
                <li key={d.id} className="rise card flex items-center gap-2 py-3 pl-3 pr-1" style={{ animationDelay: `${i * 40}ms` }}>
                  <a href={signed?.[i]?.signedUrl ?? "#"} target="_blank" rel="noreferrer"
                    className="flex min-w-0 flex-1 items-center gap-3">
                    <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${t.tone}`}>
                      <t.icon size={22} />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-semibold">{d.file_name}</span>
                      <span className="text-caption text-ink/60">
                        {t.label}{d.doc_date && ` · ${formatDate(d.doc_date)}`}
                      </span>
                    </span>
                  </a>
                  <form action={deleteDocument}>
                    <input type="hidden" name="id" value={d.id} />
                    <ConfirmButton message={`Delete ${d.file_name}?`} label={`Delete ${d.file_name}`}
                      className="icon-btn hover:text-red-600">
                      <Trash2 size={18} />
                    </ConfirmButton>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <form action={deleteProfile} className="flex justify-center pt-4">
        <input type="hidden" name="id" value={p.id} />
        <ConfirmButton message={`Delete ${p.full_name} and all their documents? This can't be undone.`}
          className="h-11 px-4 text-caption font-semibold text-red-600 dark:text-red-400">
          Delete {p.full_name.split(" ")[0]}&apos;s profile
        </ConfirmButton>
      </form>

      <Sheet title="Upload document" closeOnSubmit={false} trigger={<><UploadIcon size={20} /> Upload document</>}>
        <Upload householdId={p.household_id} profileId={p.id} />
      </Sheet>
    </>
  );
}

function ProfileSkeleton() {
  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <div className="skeleton size-20 rounded-full" /><div className="skeleton h-8 w-48" />
      </div>
      <div className="grid grid-cols-3 gap-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-20" />)}</div>
      {[0, 1].map((i) => <div key={i} className="skeleton h-16" />)}
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 pb-32 pt-4">
      <Link href="/" aria-label="Back to family" className="icon-btn -ml-3"><ChevronLeft size={24} /></Link>
      <Suspense fallback={<ProfileSkeleton />}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}
