"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ChevronDown, Loader2, Lock } from "lucide-react";
import { addProfile, updateProfile } from "../actions";
import {
  BLOOD_GROUPS, CM_PER_IN, CONDITIONS, DRINKING, RELATIONSHIPS, SEXES, SMOKING, WORKOUT, bmi, capitalise, toFeetInches,
  type Profile,
} from "@/lib/health";

const field = "min-w-0 flex-1 bg-transparent text-right font-semibold outline-none placeholder:font-normal placeholder:text-ink/30";

// One section that opens and closes. Native <details>: sharing a `name` makes only one open at a time.
function Section({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details name="section" open={open} className="card group">
      <summary className="flex h-16 cursor-pointer list-none items-center justify-between px-6 text-title font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={20} className="text-ink/60 transition group-open:rotate-180" />
      </summary>
      <div className="flex flex-col px-6 pb-4">{children}</div>
    </details>
  );
}

// Label on the left, value on the right: the whole row is tappable.
function Row({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="flex min-h-14 items-center justify-between gap-4 border-t border-ink/5 py-2">
      <span className="shrink-0 text-ink/60">{label}{required && <span className="text-red-500"> *</span>}</span>
      {children}
    </label>
  );
}

function Choice({ name, options, required, value, placeholder = "Select" }: {
  name: string; options: string[] | Record<string, string>; required?: boolean; value?: string | null; placeholder?: string;
}) {
  const entries = Array.isArray(options) ? options.map((o) => [o, capitalise(o)]) : Object.entries(options);
  return (
    <select name={name} required={required} defaultValue={value ?? ""} className={`${field} cursor-pointer [&:has(option[value='']:checked)]:font-normal [&:has(option[value='']:checked)]:text-ink/30`}>
      <option value="">{placeholder}</option>
      {entries.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}

// Tap common ones; type anything else.
function Picks({ name, saved = [] }: { name: string; saved?: string[] }) {
  const isCommon = (s: string) => CONDITIONS.some((c) => c.toLowerCase() === s.toLowerCase());
  return (
    <div className="flex flex-col gap-3 border-t border-ink/5 pt-4">
      <div className="grid grid-cols-2 gap-2">
        {CONDITIONS.map((c) => (
          <label key={c} className="chip text-center text-caption leading-tight">
            <input type="checkbox" name={name} value={c} className="sr-only"
              defaultChecked={saved.some((s) => s.toLowerCase() === c.toLowerCase())} />{c}
          </label>
        ))}
      </div>
      <input name={`${name}_other`} defaultValue={saved.filter((s) => !isCommon(s)).join(", ")} placeholder="Others, separated by commas" className="input" />
    </div>
  );
}

function Save({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="btn">
      {pending ? <><Loader2 size={20} className="animate-spin" /> Saving…</> : label}
    </button>
  );
}

// Empty for a new person; filled with their saved details when editing.
export function ProfileForm({ p }: { p?: Profile }) {
  const [liveBmi, setLiveBmi] = useState(bmi(p?.height_cm ?? null, p?.weight_kg ?? null));
  const [ft, inches] = p?.height_cm ? toFeetInches(p.height_cm) : [];

  function recalc(e: React.FormEvent<HTMLFormElement>) {
    const f = new FormData(e.currentTarget);
    const inches = Number(f.get("height_ft")) * 12 + Number(f.get("height_in"));
    setLiveBmi(bmi(inches * CM_PER_IN, Number(f.get("weight_kg"))));
  }

  return (
    <form action={p ? updateProfile : addProfile} onInput={recalc}
      // A required field inside a closed section can't show its warning, so open that section first.
      onInvalidCapture={(e) => { const d = (e.target as HTMLElement).closest("details"); if (d) d.open = true; }}
      className="flex flex-col gap-3">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Section title="Personal info" open>
        <Row label="Full name" required><input name="full_name" defaultValue={p?.full_name} required autoComplete="off" placeholder="Name" className={field} /></Row>
        <Row label="Date of birth" required><input name="date_of_birth" type="date" defaultValue={p?.date_of_birth ?? ""} required className={`${field} invalid:font-normal invalid:text-ink/30`} /></Row>
        <Row label="Sex" required><Choice name="sex" options={SEXES} value={p?.sex} required /></Row>
        <Row label="Blood group"><Choice name="blood_group" options={BLOOD_GROUPS} value={p?.blood_group} placeholder="Not set" /></Row>
        <Row label="Contact no."><input name="phone" type="tel" defaultValue={p?.phone ?? ""} autoComplete="off" placeholder="98765 43210" className={field} /></Row>
        <Row label="Relationship"><Choice name="relationship" options={RELATIONSHIPS} value={p?.relationship} /></Row>
        <Row label="Allergies"><input name="allergies" defaultValue={p?.allergies ?? ""} placeholder="None" className={field} /></Row>
      </Section>

      <Section title="Physical info">
        <Row label="Height">
          <span className="flex items-center gap-2 font-semibold">
            <input name="height_ft" defaultValue={ft} type="number" min={1} max={8} inputMode="numeric" placeholder="0" className={`${field} w-10 flex-none`} /> ft
            <input name="height_in" defaultValue={inches} type="number" min={0} max={11} inputMode="numeric" placeholder="0" className={`${field} w-10 flex-none`} /> in
          </span>
        </Row>
        <Row label="Weight">
          <span className="flex items-center gap-2 font-semibold">
            <input name="weight_kg" defaultValue={p?.weight_kg ?? ""} type="number" min={1} max={400} step={0.1} inputMode="decimal" placeholder="Not set" className={`${field} w-24 flex-none`} /> kg
          </span>
        </Row>
        <div className="flex min-h-14 items-center justify-between border-t border-ink/5 py-2">
          <span className="text-ink/60">BMI</span>
          <span className="font-semibold tabular-nums">{liveBmi ?? "—"}</span>
        </div>
        <Row label="Waist">
          <span className="flex items-center gap-2 font-semibold">
            <input name="waist_in" defaultValue={p?.waist_cm ? Math.round((p.waist_cm / CM_PER_IN) * 2) / 2 : ""} type="number" min={8} max={100} step={0.5} inputMode="decimal" placeholder="Not set" className={`${field} w-24 flex-none`} /> in
          </span>
        </Row>
      </Section>

      <Section title="Lifestyle">
        <Row label="Smoking"><Choice name="smoking" options={SMOKING} value={p?.smoking} /></Row>
        <Row label="Drinking"><Choice name="drinking" options={DRINKING} value={p?.drinking} /></Row>
        <Row label="Workout"><Choice name="workout" options={WORKOUT} value={p?.workout} /></Row>
      </Section>

      <Section title="Medical conditions"><Picks name="conditions" saved={p?.conditions} /></Section>
      <Section title="Family history"><Picks name="family_history" saved={p?.family_history} /></Section>

      <p className="flex flex-col items-center gap-2 py-4 text-center text-caption text-ink/60">
        <Lock size={16} /> Private to your household. Only your family account can see it.
      </p>

      <div className="fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-bg via-bg to-transparent px-6 pb-6 pt-8">
        <div className="mx-auto max-w-md"><Save label={p ? "Save changes" : "Create profile"} /></div>
      </div>
    </form>
  );
}
