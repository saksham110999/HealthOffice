# HealthOffice

A private web app to store and make sense of a family's health records: profiles, lab reports, prescriptions and insurance. AI reads documents into structured data, and an AI chat answers questions about each person's history.

Live: https://health-office-theta.vercel.app

Built in public by a product manager learning AI engineering. See [docs/PLAN.md](docs/PLAN.md) for the phased roadmap and [docs/learning](docs/learning) for notes from each phase.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Privacy

This repo contains code only. No real health data is ever committed; demos use made-up sample data. Secrets live in `.env.local`, which git ignores.

## Disclaimer

HealthOffice organises records. It does not diagnose or give medical advice. Always consult a qualified doctor.
