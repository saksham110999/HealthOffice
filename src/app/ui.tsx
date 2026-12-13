import { FileText, FlaskConical, Hospital, Pill, ShieldCheck } from "lucide-react";

// Small shared display pieces used across screens.

const AVATAR_TONES = [
  "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  "bg-lime-500/15 text-lime-700 dark:text-lime-300",
];

// Initials on a soft colour that stays the same for each person. (Photos can replace this later.)
export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  const tone = AVATAR_TONES[[...name].reduce((h, c) => h + c.charCodeAt(0), 0) % AVATAR_TONES.length];
  const box = size === "lg" ? "size-20 text-display" : "size-12 text-body";
  return (
    <span aria-hidden className={`${box} ${tone} flex shrink-0 items-center justify-center rounded-full font-semibold`}>
      {initials}
    </span>
  );
}

// "2024-02-11" -> "11 Feb 2024", without timezone drift.
export const formatDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

// Each document type gets its own icon and soft colour, so a list can be scanned at a glance.
export const DOC_TYPES = {
  lab_report: { label: "Lab report", icon: FlaskConical, tone: "bg-teal-500/12 text-teal-700 dark:text-teal-300" },
  prescription: { label: "Prescription", icon: Pill, tone: "bg-violet-500/12 text-violet-700 dark:text-violet-300" },
  discharge_summary: { label: "Discharge summary", icon: Hospital, tone: "bg-amber-500/12 text-amber-700 dark:text-amber-300" },
  insurance: { label: "Insurance", icon: ShieldCheck, tone: "bg-sky-500/12 text-sky-700 dark:text-sky-300" },
  other: { label: "Other", icon: FileText, tone: "bg-ink/5 text-ink/60" },
} as const;
export type DocType = keyof typeof DOC_TYPES;
