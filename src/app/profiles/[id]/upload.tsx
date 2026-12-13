"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CloudUpload, FileCheck2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DOC_TYPES } from "../../ui";

// Uploads straight from the browser to Supabase Storage (no size limit from our server),
// then records the document in the database. Privacy rules check both steps.
export function Upload({ householdId, profileId }: { householdId: string; profileId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const file = form.get("file") as File;
    setBusy(true);
    setError("");
    const supabase = createClient();
    const path = `${householdId}/${profileId}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;

    const up = await supabase.storage.from("documents").upload(path, file, { contentType: file.type });
    if (up.error) { setBusy(false); return setError(up.error.message); }

    const { error } = await supabase.from("documents").insert({
      household_id: householdId,
      profile_id: profileId,
      doc_type: form.get("doc_type"),
      doc_date: form.get("doc_date") || null,
      file_name: file.name,
      file_path: path,
    });
    setBusy(false);
    if (error) {
      await supabase.storage.from("documents").remove([path]); // don't leave an orphan file behind
      return setError(error.message);
    }
    formEl.reset();
    setFileName("");
    formEl.closest("dialog")?.close();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <label className={`flex cursor-pointer flex-col items-center gap-2 rounded-3xl border-2 border-dashed px-6 py-8 text-center transition
        has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-accent/15
        ${fileName ? "border-accent bg-accent/5" : "border-ink/15 hover:border-accent/50"}`}>
        <input name="file" type="file" required accept="application/pdf,image/*" className="sr-only"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
        <span className="flex size-12 items-center justify-center rounded-full bg-accent/10 text-accent">
          {fileName ? <FileCheck2 size={24} /> : <CloudUpload size={24} />}
        </span>
        <span className="max-w-full truncate font-semibold">{fileName || "Choose a file or take a photo"}</span>
        <span className="text-caption text-ink/60">{fileName ? "Tap to change" : "PDF or image, up to 20 MB"}</span>
      </label>

      <fieldset className="label">
        <legend className="mb-2">What is it?</legend>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(DOC_TYPES).map(([value, { label, icon: Icon }]) => (
            <label key={value} className="chip justify-start gap-2">
              <input type="radio" name="doc_type" value={value} required defaultChecked={value === "lab_report"} className="sr-only" />
              <Icon size={18} />{label}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="label">Date on the document
        <input name="doc_date" type="date" className="input font-normal text-ink" />
      </label>

      {error && <p role="alert" className="text-caption text-red-600 dark:text-red-400">{error}</p>}
      <button disabled={busy} className="btn">{busy ? "Uploading…" : "Save document"}</button>
    </form>
  );
}
