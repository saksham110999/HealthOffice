"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Uploads straight from the browser to Supabase Storage (no size limit from our server),
// then records the document in the database. Privacy rules check both steps.
export function Upload({ householdId, profileId }: { householdId: string; profileId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
    if (error) {
      await supabase.storage.from("documents").remove([path]); // don't leave an orphan file behind
      setError(error.message);
    } else {
      formEl.reset();
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="card flex flex-col gap-3 text-sm">
      <h2 className="font-medium">Upload a document</h2>
      <input name="file" type="file" required accept="application/pdf,image/*" className="input" />
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">Type
          <select name="doc_type" className="input" defaultValue="lab_report">
            <option value="lab_report">Lab report</option>
            <option value="prescription">Prescription</option>
            <option value="discharge_summary">Discharge summary</option>
            <option value="insurance">Insurance</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">Date on document
          <input name="doc_date" type="date" className="input" />
        </label>
      </div>
      <button disabled={busy} className="btn">{busy ? "Uploading…" : "Upload"}</button>
      {error && <p role="alert" className="text-red-600">{error}</p>}
    </form>
  );
}
