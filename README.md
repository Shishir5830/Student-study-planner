# Student Study Planner

A simple, modern study planner built with **Next.js (App Router), TypeScript, Tailwind CSS, and Lucide icons**.

Features: dashboard stats & progress, subject CRUD, study-task CRUD (subject, date, start/end time, description), complete/pending tracking with a progress bar, and a responsive sidebar layout.

**No database or account needed** — data is saved in the browser's localStorage (seeded with sample subjects/tasks on first run), so every button and form works instantly.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000

> Windows PowerShell note: if `npm` is blocked by execution policy, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then reopen the terminal — or use `npm.cmd` instead of `npm`.

## Scripts

```bash
npm run dev    # start development server
npm run build  # production build
npm run start  # run production build
```

## Deploy on Vercel

1. Push this repo to GitHub and import it in Vercel (**Add New → Project**).
2. Framework preset is auto-detected as **Next.js** — no settings or environment variables needed.
3. Click **Deploy**.

## Project structure

```
src/
  app/
    layout.tsx          # sidebar shell
    page.tsx            # Dashboard
    subjects/page.tsx   # Subject management
    schedule/page.tsx   # Study schedule
    globals.css
  components/
    Sidebar.tsx  ui.tsx  forms.tsx  TaskRow.tsx
  hooks/usePlanner.ts   # shared loading/state hook
  lib/
    types.ts            # TypeScript types
    data.ts             # CRUD via browser localStorage (seeded)
    utils.ts            # date/time helpers
```

## Notes

- No authentication (by design — single-user planner). Data lives in `localStorage` under the key `student-study-planner-v1`; the data layer (`src/lib/data.ts`) uses an async API, so a real backend can be swapped in later without touching the pages.
- Forms validate required fields, time ranges (`end > start`), and length limits, with inline errors. Loading skeletons and error banners with retry are included throughout.
