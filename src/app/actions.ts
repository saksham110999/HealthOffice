"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getHouseholdId } from "@/lib/supabase/server";
import { CM_PER_IN } from "@/lib/health";

// Server actions: functions the browser calls by submitting a form. They run on the server,
// as the signed-in user, so the database privacy rules still apply.

const orNull = (v: FormDataEntryValue | null) => (v ? String(v).trim() || null : null);

const numOrNull = (v: FormDataEntryValue | null) => (v && Number(v) > 0 ? Number(v) : null);

// Ticked boxes plus anything typed in "Others", without blanks or repeats ("diabetes" = "Diabetes").
const list = (form: FormData, name: string) => {
  const byKey = new Map<string, string>();
  for (const s of [...form.getAll(name).map(String), ...String(form.get(`${name}_other`) ?? "").split(",")]) {
    const t = s.trim();
    if (t && !byKey.has(t.toLowerCase())) byKey.set(t.toLowerCase(), t);
  }
  return [...byKey.values()];
};

// The profile form's fields as database columns. Shared by add and edit; an emptied field saves as blank.
function profileFields(form: FormData) {
  const heightIn = Number(form.get("height_ft") || 0) * 12 + Number(form.get("height_in") || 0);
  const waistIn = numOrNull(form.get("waist_in"));
  return {
    full_name: String(form.get("full_name")).trim(),
    date_of_birth: orNull(form.get("date_of_birth")),
    sex: orNull(form.get("sex")),
    blood_group: orNull(form.get("blood_group")),
    allergies: orNull(form.get("allergies")),
    phone: orNull(form.get("phone")),
    relationship: orNull(form.get("relationship")),
    height_cm: heightIn > 0 ? Math.round(heightIn * CM_PER_IN * 10) / 10 : null,
    weight_kg: numOrNull(form.get("weight_kg")),
    waist_cm: waistIn && Math.round(waistIn * CM_PER_IN * 10) / 10,
    smoking: orNull(form.get("smoking")),
    drinking: orNull(form.get("drinking")),
    workout: orNull(form.get("workout")),
    conditions: list(form, "conditions"),
    family_history: list(form, "family_history"),
  };
}

export async function addProfile(form: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles")
    .insert({ household_id: await getHouseholdId(), ...profileFields(form) })
    .select("id").single();
  if (error) throw new Error(error.message);
  revalidatePath("/");
  redirect(`/profiles/${data.id}`);
}

export async function updateProfile(form: FormData) {
  const supabase = await createClient();
  const id = String(form.get("id"));
  // Privacy rules already stop edits to other households' profiles; this one just updates.
  const { error } = await supabase.from("profiles").update(profileFields(form)).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath(`/profiles/${id}`);
  redirect(`/profiles/${id}`);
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
