import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { age } from "@/lib/age";
import { deleteDocument, deleteProfile } from "../../actions";
import { ConfirmButton } from "../../confirm-button";
import { Upload } from "./upload";

const TYPE_LABEL: Record<string, string> = {
  lab_report: "Lab report", prescription: "Prescription",
  discharge_summary: "Discharge summary", insurance: "Insurance", other: "Other",
};

async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (!p) notFound(); // also what someone from another household sees

  const { data: docs = [] } = await supabase.from("documents")
    .select("id, doc_type, doc_date, file_name, file_path")
    .eq("profile_id", id)
    .order("doc_date", { ascending: false, nullsFirst: false });

  // Files are private: each link is a signed URL that stops working after an hour.
  const { data: signed } = docs?.length
    ? await supabase.storage.from("documents").createSignedUrls(docs.map((d) => d.file_path), 3600)
    : { data: [] };

  const facts = [
    age(p.date_of_birth) !== null && `${age(p.date_of_birth)} years`,
    p.sex, p.blood_group && `Blood group ${p.blood_group}`,
  ].filter(Boolean).join(" · ");

  return (
    <>
      <section>
        <h1 className="text-2xl font-semibold">{p.full_name}</h1>
        {facts && <p className="text-zinc-500 capitalize">{facts}</p>}
        <p className="mt-1 text-sm">Allergies: {p.allergies || "none recorded"}</p>
      </section>

      <Upload householdId={p.household_id} profileId={p.id} />

      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-medium">Documents</h2>
        {!docs?.length && <p className="text-zinc-500">No documents yet.</p>}
        <ul className="flex flex-col gap-2">
          {docs?.map((d, i) => (
            <li key={d.id} className="card flex items-center justify-between gap-3">
              <a href={signed?.[i]?.signedUrl ?? "#"} target="_blank" rel="noreferrer" className="min-w-0">
                <span className="block truncate font-medium underline">{d.file_name}</span>
                <span className="text-sm text-zinc-500">
                  {TYPE_LABEL[d.doc_type]}{d.doc_date && ` · ${d.doc_date}`}
                </span>
              </a>
              <form action={deleteDocument}>
                <input type="hidden" name="id" value={d.id} />
                <ConfirmButton message={`Delete ${d.file_name}?`}>Delete</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <form action={deleteProfile} className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <input type="hidden" name="id" value={p.id} />
        <ConfirmButton message={`Delete ${p.full_name} and all their documents? This can't be undone.`}>
          Delete this family member
        </ConfirmButton>
      </form>
    </>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <Link href="/" className="text-sm underline">← Family</Link>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}
