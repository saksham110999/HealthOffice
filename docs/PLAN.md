# HealthOffice — Phased Build Plan

## Context
You (a PM learning AI engineering) want one private place to store and make sense of your family's health data: profiles, reports, prescriptions and insurance. AI reads the documents into clean structured data, and an AI chat answers questions about anyone's history. Modules come in later (reminders, metric logs, insurance). Every phase must ship something usable, teach one or two AI engineering concepts, and produce a public GitHub update plus a LinkedIn post.

Decisions made: web app that works well on a phone; family members log in; private cloud hosting; you're a beginner, so explain as we go.

## The problems we're solving (what goes wrong today)
1. **Scattered records.** Reports live in paper files, WhatsApp chats, email and a different portal per lab. Nobody can find "Dad's last HbA1c" in under five minutes.
2. **PDFs aren't data.** A lab report is a picture of numbers. You can't trend it, compare it or search it.
3. **Labs don't match.** The same test has different names, units and reference ranges at each lab (e.g. "Hb" vs "Haemoglobin", mg/dL vs mmol/L).
4. **No view over time.** Each doctor sees one visit. No one sees the five-year trend in creatinine or vitamin D.
5. **Medicines get muddled.** Several doctors prescribe; old prescriptions linger; no one knows what's *currently* being taken.
6. **The caregiver carries it all.** One person (often you) tracks parents, kids and a spouse, often remotely. It's all held in their head.
7. **Follow-ups get missed.** Repeat tests, vaccinations, annual checkups and refills slip.
8. **Emergencies lack facts.** Blood group, allergies, current meds and conditions aren't at hand when they matter.
9. **Insurance is opaque.** What's covered, the sum insured left, the waiting periods, which documents a claim needs.
10. **Trust and privacy.** Health data is sensitive; family members need control over who sees what. AI answers must never invent medical facts.

Principle that follows: **the AI's job is to organise and retrieve, not to diagnose.** Every answer cites its source document; every AI extraction is checked by a person before it's saved.

## Stack (boring, beginner-friendly, one vendor where possible)
- **Next.js (App Router) + TypeScript + Tailwind.** One codebase for UI and server, works on a phone browser.
- **Supabase.** Postgres database, login, file storage, row-level security (so each household only sees its own data) and pgvector for search later. One service covers four needs.
- **Claude API** (Sonnet for parsing and chat, Haiku for cheap classification). Reads PDFs and photos directly; returns JSON in a fixed shape; can call tools.
- **Hosting:** Vercel or similar (free tier). **Repo:** public on GitHub; secrets in `.env.local`, never committed; demos use fake sample data only.
- Skipped: LangChain/agent frameworks, a separate vector DB, a state-management library. Add only when a phase actually hurts without them.

## Data model (core, designed once in Phase 1)
`households` → `members` (login users, role: admin/member/viewer) → `profiles` (family members; a profile may or may not have a login) → `documents` (file, type, date, profile) → extracted tables: `lab_results` (test, value, unit, ref range, date), `medications` (drug, dose, frequency, start/end, prescriber), `conditions`, `visits`. Every table carries `household_id` and row-level security from day one, so family logins later need no migration.

---

## Phases
Each phase ends with: a working deploy, a README section, and a LinkedIn post ("what I built / what I learned / what broke").

### Phase 0 — Foundations (≈1 week)
- Create GitHub repo, Next.js app, Supabase project, deploy a "hello" page.
- Learn: how a web app, database and hosting fit together; environment variables and secrets.
- Post: "Why I'm building HealthOffice in public as a PM learning AI."

### Phase 1 — Profiles + document vault, no AI yet (≈2 weeks)
- Log in (email magic link). Create a household; add family profiles (name, DOB, sex, blood group, allergies).
- Upload PDFs and photos to a profile; tag type (lab report / prescription / discharge summary / insurance / other) and date; list, view and delete.
- Row-level security so data is visible only inside the household.
- Learn: database schema design, auth, file storage, data privacy basics.
- Post: "Designing a data model for family health records."

### Phase 2 — The AI parser (≈3 weeks) ★ core AI learning
- On upload, send the file to Claude with a strict JSON schema: document type, date, doctor/lab, lab results, medicines, diagnoses.
- **Review screen:** show extracted fields next to the original; you correct and confirm before saving. Nothing un-reviewed reaches the database.
- Normalise test names and units with a small lookup table (grows as we meet new labs).
- **Evals:** a folder of 15–20 anonymised sample reports with hand-written correct answers; a script scores the parser's accuracy. Re-run on every prompt change.
- Track cost and time per document.
- Learn: prompt engineering, structured outputs, multimodal (vision) input, evals, cost/latency trade-offs.
- Post: "How I measure if my AI parser is right — evals for PMs."

### Phase 3 — Timeline, trends, current meds (≈2 weeks)
- Per-person timeline of visits, reports and prescriptions.
- Lab trend charts with reference-range bands ("HbA1c over 3 years").
- "Current medications" list, with start/stop and who prescribed.
- One-page **emergency card** per person (blood group, allergies, conditions, current meds), shareable as a link or PDF.
- Learn: turning extracted data into product value; why structured data beats raw text.

### Phase 4 — AI chat over family history (≈3–4 weeks) ★ core AI learning
- Chat scoped to a chosen person (or the whole family).
- Step 1, **tool use over structured data:** Claude calls tools like `get_lab_results(profile, test, date_range)` and `get_medications(profile)`. Precise and checkable.
- Step 2, **search over documents (RAG):** chunk document text, embed it in pgvector, retrieve passages for questions the tables can't answer ("what did the cardiologist say in 2023?").
- Every answer cites its source documents (clickable). Guardrails: no diagnosis; say "not in records" instead of guessing; suggest asking a doctor.
- Evals: a set of 30 question/answer pairs over sample data; check correctness and that sources are cited.
- Learn: tool calling, embeddings, RAG, hallucination control, system prompts, conversation memory.
- Post: "Tools vs RAG: what I learned building a health Q&A bot."

### Phase 5 — Family logins and sharing (≈1–2 weeks)
- Invite family members by email; roles admin/member/viewer; choose which profiles each person can see (e.g. a parent sees only their own).
- Audit log of who viewed or changed what.
- Learn: permissions, consent, multi-user data privacy.

### Phase 6 — Reminders (≈2 weeks)
- Rules for checkups, repeat tests, vaccinations and refills: manual, plus **AI-suggested** from records ("follow-up lipid profile in 3 months" from a prescription), always confirmed by you.
- Email notifications first; WhatsApp later if wanted.
- Learn: scheduled jobs, extracting intent/actions from text, agent-style suggestions with a person in the loop.

### Phase 7 — Metric logging (≈2 weeks)
- Quick log for BP, blood sugar, weight, SpO2; charts alongside lab trends.
- Optional: log by plain text or voice ("Mom BP 140/90 this morning") parsed by AI.
- Later: import from Apple Health/Google Fit.
- Learn: small, cheap models for simple parsing; designing fast mobile input.

### Phase 8 — Insurance vault (≈2–3 weeks)
- Upload policies; AI extracts insurer, policy number, members covered, sum insured, renewal date, waiting periods, key exclusions.
- Renewal reminders (reuses Phase 6); a claim-documents checklist; chat answers coverage questions with citations to the policy (reuses Phase 4).
- Learn: long-document extraction, reusing your own AI building blocks.

### Later ideas (not planned yet)
Doctor-visit prep summary ("what's changed since the last visit"), export a full health history PDF, India's ABHA/ABDM health record integration, native app wrapper, multilingual reports.

---

## How we'll work, per phase
1. I explain the concept in plain words before writing code.
2. Smallest working version first, then we improve it.
3. You run and test it yourself; I write a short "what we learned" note in `/docs/learning/phase-N.md`, the seed for your LinkedIn post.
4. Commit and push to GitHub at the end of each phase.

## Privacy rules (non-negotiable)
- No real family data in the repo, screenshots or posts. Sample data only.
- Supabase row-level security on every table; storage buckets private.
- Use the Claude API (data isn't used for model training by default). Note it in the README.
- Medical disclaimer in the app and README.

## Verification (each phase)
- Run locally (`npm run dev`), click through the phase's flow on desktop and a phone-sized browser.
- From Phase 2: run the evals script and record the score in the phase note.
- Log in as a second test user to confirm they cannot see the first household's data.
- Deploy and repeat the click-through on the live URL.

## First step after approval
Phase 0: create the Next.js app in `~/HealthOffice`, initialise git, set up Supabase (you'll create the account; I'll guide), deploy a hello page.
