# CFA Forge — white-label CFA study workspace

Branded as **CFA Forge** (configurable via env). Sign in with email/password (Supabase) to sync progress and custom questions. Optional **Cloud curriculum** login loads live subjects, mocks, videos, analytics, and AI.

## Account (primary)

1. Open the app → **Sign in** / **Create account** (`/login`, `/signup`)
2. Progress + Admin question bank sync to your private Supabase rows
3. Avatar menu → Account & settings / Sign out

Set Auth redirect URLs in Supabase to include your Vercel domain (e.g. `https://cfa-workspace-rho.vercel.app/**`).

## Optional live curriculum

Settings → **Optional · Cloud curriculum** — separate from your Forge account.

## Run

```bash
cd cfa-workspace
npm install
npm run dev
```
