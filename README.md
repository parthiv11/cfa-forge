# CFA Forge — Level 1 Workspace

CFA Level I study app with progress in the browser plus optional **Supabase** cloud sync (recommended for Vercel).

## Progress storage

1. **Supabase** (production) — when `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` are set  
2. **Disk file** (local `npm run dev`) — `data/progress.json` via Vite persist API  
3. **Browser localStorage** — fast cache  
4. **Export JSON** — Settings → Export backup  

On load, the app picks the **newer** of browser vs remote and syncs both sides.

## Supabase setup (Vercel-friendly)

1. Create a free project at [supabase.com](https://supabase.com)
2. SQL Editor → run [`supabase/schema.sql`](supabase/schema.sql)
3. Project Settings → API → copy **Project URL** and **anon public** key
4. Copy `.env.example` → `.env.local` and fill in the values
5. Same vars in Vercel → Project Settings → Environment Variables
6. Deploy the `cfa-workspace` folder (framework: Vite)

Top bar should show **Synced to Supabase** after the first save.

## Run locally

```bash
cd cfa-workspace
npm install
cp .env.example .env.local   # optional; without it, uses disk + browser
npm run dev
```

Open `http://localhost:5173`.

Standalone disk API (optional, without Vite):

```bash
npm run db
```

## Features

- Home dashboard, Mock Tests (Weekly / Subject / Full), Chapterwise MCQs
- Timed sessions with auto-save answers
- Performance history
- Settings: profile, defaults, Sync, Export / Import

## Stack

Vite + React + TypeScript + React Router + `@supabase/supabase-js` + Express persist middleware (local file DB).
