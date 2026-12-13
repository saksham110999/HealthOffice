-- Phase 1: households, family profiles, documents, and the privacy rules that guard them.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

-- A household is one family. Everything else belongs to a household.
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- Who can log in to which household, and with what role. (Invites come in Phase 5.)
create table public.household_members (
  household_id uuid not null references public.households on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'member', 'viewer')),
  primary key (household_id, user_id)
);

-- A family member whose health we track. They may never log in themselves.
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households on delete cascade,
  full_name text not null check (length(trim(full_name)) > 0),
  date_of_birth date,
  sex text check (sex in ('female', 'male', 'other')),
  blood_group text check (blood_group in ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  allergies text,
  created_at timestamptz not null default now(),
  unique (id, household_id) -- lets documents prove they sit in the same household as their profile
);

-- An uploaded file (report, prescription...) for one profile. The file itself lives in Storage.
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null,
  profile_id uuid not null,
  doc_type text not null default 'other'
    check (doc_type in ('lab_report', 'prescription', 'discharge_summary', 'insurance', 'other')),
  doc_date date,
  file_name text not null,
  file_path text not null unique,
  uploaded_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  foreign key (profile_id, household_id) references public.profiles (id, household_id) on delete cascade
);
create index on public.documents (profile_id);

-- Is the logged-in user part of this household? Every privacy rule below asks this one question.
-- "security definer" lets it read household_members without tripping that table's own rules.
create function public.is_member(hid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.household_members
    where household_id = hid and user_id = (select auth.uid())
  );
$$;

-- Row-level security: with it on, a table returns only rows a policy allows. No policy = no access.
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.profiles enable row level security;
alter table public.documents enable row level security;

create policy "members read their household" on public.households
  for select to authenticated using (public.is_member(id));

create policy "members see their household's members" on public.household_members
  for select to authenticated using (public.is_member(household_id));

create policy "members manage profiles" on public.profiles
  for all to authenticated
  using (public.is_member(household_id)) with check (public.is_member(household_id));

create policy "members manage documents" on public.documents
  for all to authenticated
  using (public.is_member(household_id)) with check (public.is_member(household_id));

-- New sign-up: create their household and make them its admin, automatically.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare hid uuid;
begin
  insert into public.households (name) values ('My family') returning id into hid;
  insert into public.household_members (household_id, user_id, role) values (hid, new.id, 'admin');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Private file bucket. Files are stored as <household_id>/<profile_id>/<random>-<name>,
-- so the first folder tells us which household owns the file.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 20971520,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic']);

create policy "members read household files" on storage.objects
  for select to authenticated
  using (bucket_id = 'documents' and public.is_member(((storage.foldername(name))[1])::uuid));

create policy "members upload household files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'documents' and public.is_member(((storage.foldername(name))[1])::uuid));

create policy "members delete household files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'documents' and public.is_member(((storage.foldername(name))[1])::uuid));
