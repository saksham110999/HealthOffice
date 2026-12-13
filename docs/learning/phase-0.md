# Phase 0 — Foundations

**Shipped:** a live web app (https://health-office-theta.vercel.app) connected to a Supabase database, with code public on GitHub.

## What I learned
- **Three parts of a web app.** Next.js is the screens and server code; Supabase is the database and file storage; Vercel hosts it on the internet. Each does one job.
- **Secrets stay out of the code.** Keys live in `.env.local` on my laptop and in Vercel's settings online. Git ignores `.env.local`, so a public repo never exposes them. `.env.example` shows which keys are needed, with blank values.
- **Publishable vs secret keys.** The publishable key is safe in a browser; database rules decide what it can reach. The secret key bypasses those rules and never leaves the server.
- **Push to deploy.** Vercel watches GitHub: every push to `main` rebuilds and updates the live site.
- **A health check is the first feature.** A one-line "Database: connected ✓" on the home page proves all three parts talk to each other, locally and live.

## What broke / surprised me
- 

## LinkedIn post seed
Why I'm building HealthOffice in public: my family's health records are scattered across paper files, WhatsApp and lab portals. As a PM learning AI engineering, I'm building one private place to organise them — phase by phase, sharing what I learn.
