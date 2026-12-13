# Phase 1 — Profiles + document vault

**Shipped:** sign-in by email link, a household per user, family profiles, and private document uploads (PDFs and photos) per person.

## What I learned
- **Row-level security (RLS).** The database itself filters every query: a user only gets rows from households they belong to. Every rule asks one question, "is this user a member of this household?". Even a bug in the app can't leak another family's data.
- **Test the privacy rules, don't trust them.** A SQL script creates two fake users, has one try to read, change and add to the other's data, then rolls everything back. It passed.
- **A trigger instead of an onboarding screen.** When someone signs up, the database creates their household and makes them admin automatically. Less code, nothing to forget.
- **Files are private by default.** Each "open" link is a signed URL that expires after an hour.
- **Upload straight to storage.** The browser sends files directly to Supabase, skipping my server's 4.5 MB request limit.
- **Design the data model for later phases now.** Every table carries `household_id`, so family logins (Phase 5) need no data migration.

## What broke / surprised me
- Supabase won't let you edit email templates without your own email provider (custom SMTP), so sign-in switched from a typed code to an email link. The link must be opened in the same browser that requested it.
- 

## LinkedIn post seed
Before any AI, I spent a phase on the boring part: who can see what. Health data for a whole family lives in one database, so I let the database enforce privacy (row-level security) and wrote a test where a fake user tries to break into another family's records.
