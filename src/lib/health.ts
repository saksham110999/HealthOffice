// Profile choices and unit helpers, shared by the form and the profile page.
// The value lists must match the checks in supabase/migrations/0002_profile_details.sql.

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
export const SEXES = ["female", "male", "other"];
export const RELATIONSHIPS = ["self", "spouse", "father", "mother", "son", "daughter", "brother", "sister", "grandparent", "other"];
export const SMOKING = ["never", "former", "occasional", "regular"];
export const DRINKING = ["never", "occasional", "social", "regular"];
export const WORKOUT: Record<string, string> = { none: "None", "1-2": "1–2 times a week", "3-4": "3–4 times a week", "5+": "5+ times a week" };
export const CONDITIONS = [
  "Diabetes", "High blood pressure", "Thyroid", "High cholesterol", "Asthma",
  "Heart disease", "Arthritis", "PCOS", "Cancer", "Stroke",
];

export const capitalise = (s: string) => s[0].toUpperCase() + s.slice(1);

// Stored in cm/kg; shown in feet and inches, as most Indian families measure height.
export const CM_PER_IN = 2.54;
export function toFeetInches(cm: number) {
  const inches = Math.round(cm / CM_PER_IN);
  return [Math.floor(inches / 12), inches % 12];
}
export function feetInches(cm: number) {
  const [ft, inches] = toFeetInches(cm);
  return `${ft}′ ${inches}″`;
}

// A saved profile, as the form needs it.
export type Profile = {
  id: string; full_name: string; date_of_birth: string | null; sex: string | null; blood_group: string | null;
  allergies: string | null; phone: string | null; relationship: string | null;
  height_cm: number | null; weight_kg: number | null; waist_cm: number | null;
  smoking: string | null; drinking: string | null; workout: string | null;
  conditions: string[]; family_history: string[];
};

export function bmi(heightCm: number | null, weightKg: number | null) {
  if (!heightCm || !weightKg) return null;
  return Math.round((weightKg / (heightCm / 100) ** 2) * 10) / 10;
}
