# CFA Forge — content & product boundaries

## Legal / content policy

- CFA Forge recreates **workflows and UX patterns** inspired by modern CFA study apps (e.g. chapterwise practice, mocks, study tools).
- We **do not** scrape, mirror, or republish Prepnovate / RM Atom (or any third-party) question banks, PDFs, videos, summaries, or AI outputs.
- The MCQ bank in `src/data/` is **original** practice material written for this project.
- User-uploaded PDFs and notes stay in the user’s browser / their Supabase project; they are never mixed into a shared proprietary dump.

## Product scope (locked)

- **CFA Level I first.** Multi-level / multi-exam shells come later.
- Personal study focus: Auth + per-user progress on Supabase; billing optional later.
- Study tools (flashcards, summaries, revision, search, study plan) are generated from **owned** content (our bank + user notes).
- Workspace / videos / knowledge graph / AI tutor use only owned or user-provided material.

## Non-goals

- Shipping root `minified.js` / `workspace.html` as the app
- Calling Prepnovate live APIs as a content backend
- Pixel-perfect clone of third-party branding
