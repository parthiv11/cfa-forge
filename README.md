# CFA Forge — cloud CFA study workspace

Branded as **CFA Forge**. Accounts are required when Supabase is configured. Progress, attempts, and custom questions are stored in your cloud database.

## Account (required)

1. Open the app → **Sign in** / **Create account**
2. Progress + Admin question bank sync to private Supabase rows (`user_progress`, `custom_question_bank`)
3. Avatar menu → Account & settings / Sign out

Set Auth redirect URLs in Supabase to include your Vercel domain (e.g. `https://cfa-workspace-rho.vercel.app/**`).

## Optional live curriculum

Settings → **Optional · Cloud curriculum** — external content overlay. Separate from your Forge cloud account.

## Run

```bash
cd cfa-workspace
npm install
npm run dev
```

Requires `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` (publishable / anon key only).
