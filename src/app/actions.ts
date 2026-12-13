"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getHouseholdId } from "@/lib/supabase/server";

// Server actions: functions the browser calls by submitting a form. They run on the server,
// as the signed-in user, so the database privacy rules still apply.

const orNull = (v: FormDataEntryValue | null) => (v ? String(v).trim() || null : null);

export async function addProfile(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").insert({
    household_id: await getHouseholdId(),
    full_name: String(form.get("full_name")).trim(),
    date_of_birth: orNull(form.get("date_of_birth")),
    sex: orNull(form.get("sex")),
    blood_group: orNull(form.get("blood_group")),
    allergies: orNull(form.get("allergies")),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function deleteProfile(form: FormData) {
  const supabase = await createClient();
  const id = String(form.get("id"));
  // Remove the files first: deleting the profile row only removes the document rows, not the files.
  const { data: docs } = await supabase.from("documents").select("file_path").eq("profile_id", id);
  if (docs?.length) {
    const { error } = await supabase.storage.from("documents").remove(docs.map((d) => d.file_path));
    if (error) throw new Error(error.message);
  }
  const { error } = await supabase.from("profiles").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  redirect("/");
}

export async function deleteDocument(form: FormData) {
  const supabase = await createClient();
  const { data: doc } = await supabase.from("documents").select("file_path, profile_id")
    .eq("id", String(form.get("id"))).single();
  if (!doc) return;
  const { error } = await supabase.storage.from("documents").remove([doc.file_path]);
  if (error) throw new Error(error.message);
  await supabase.from("documents").delete().eq("id", String(form.get("id")));
  revalidatePath(`/profiles/${doc.profile_id}`);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
