# CFA Forge — white-label CFA study workspace

Branded as **CFA Forge** (configurable via env). Optional **Cloud curriculum** login loads live subjects, mocks, videos, analytics, and AI — upstream provider names stay out of the UI.

## Connect live data

1. Open **Settings → Cloud curriculum**
2. Sign in with email/password **or** paste an access token
3. Practice / Mocks / Videos / Performance / Search / Tutor / Knowledge Graph use live APIs when connected

```bash
# optional branding
VITE_BRAND_NAME=CFA Forge
VITE_BRAND_SHORT=Forge
VITE_BRAND_TAGLINE=CFA Workspace
VITE_CLOUD_LABEL=Cloud curriculum
# prefer Settings UI — do not commit tokens
# VITE_RMATOM_TOKEN=
```

## Local fallback

Without cloud login, the seeded MCQ bank and local analytics still work. Supabase Auth remains for progress sync.

## Run

```bash
cd cfa-workspace
npm install
npm run dev
```
