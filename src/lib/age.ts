// Whole years since date of birth, or null if unknown.
export function age(dob: string | null) {
  if (!dob) return null;
  const d = new Date(dob), now = new Date();
  return now.getFullYear() - d.getFullYear() -
    (now < new Date(now.getFullYear(), d.getMonth(), d.getDate()) ? 1 : 0);
}
