-- More detail per family member: contact, body measurements, lifestyle, conditions, family history.
-- Run once in Supabase: SQL Editor > New query > paste > Run. Safe on existing rows: every new column is optional.
-- The existing privacy rules (row-level security on profiles) cover these columns automatically.

alter table public.profiles
  add column phone text,
  add column relationship text check (relationship in
    ('self', 'spouse', 'father', 'mother', 'son', 'daughter', 'brother', 'sister', 'grandparent', 'other')),
  -- Stored in metric so maths (BMI, trends) is simple; the app converts feet/inches for display.
  add column height_cm numeric(5,1) check (height_cm between 30 and 260),
  add column weight_kg numeric(5,1) check (weight_kg between 1 and 400),
  add column waist_cm numeric(5,1) check (waist_cm between 20 and 250),
  add column smoking text check (smoking in ('never', 'former', 'occasional', 'regular')),
  add column drinking text check (drinking in ('never', 'occasional', 'social', 'regular')),
  add column workout text check (workout in ('none', '1-2', '3-4', '5+')),
  -- ponytail: plain lists of names for now; the Phase 2 parser gets a proper conditions table with dates and sources.
  add column conditions text[] not null default '{}',
  add column family_history text[] not null default '{}';
