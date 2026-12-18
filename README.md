# Student Study Planner

A simple, modern study planner built with **Next.js (App Router), TypeScript, Tailwind CSS, Supabase, and Lucide icons**.

Features: dashboard stats & progress, subject CRUD, study-task CRUD (subject, date, start/end time, description), complete/pending tracking with a progress bar, and a responsive sidebar layout.

## Quick start (no Supabase needed)

The app runs instantly in **local demo mode** (browser `localStorage`, seeded with sample subjects/tasks) if no Supabase keys are set — every button and form works.

```bash
npm install
npm run dev
```

Open http://localhost:3000

> Windows PowerShell note: if `npm`/`npx` is blocked by execution policy, use `npm.cmd` / `npx.cmd`.

## Connect Supabase (persistent cloud data)

1. Create a free project at https://supabase.com
2. Go to **SQL Editor**, paste and run `supabase/schema.sql` (creates `subjects` + `study_tasks`, with cascade delete and indexes).
3. Go to **Settings → API** and copy your project URL and anon public key.
4. Copy `.env.example` to `.env.local` and fill it in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

5. Restart `npm run dev`. The sidebar shows “Connected to Supabase” when keys are detected.

## Scripts

```bash
npm run dev    # start development server
npm run build  # production build
npm run start  # run production build
```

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
    supabase.ts         # Supabase client (env-based)
    data.ts             # CRUD: Supabase or localStorage fallback
    utils.ts            # date/time helpers
supabase/schema.sql     # database schema
```

## Notes

- No authentication (by design — single-user planner). The schema enables permissive anon RLS policies for simplicity; tighten them before multi-user use.
- Forms validate required fields, time ranges (`end > start`), and length limits, with inline errors. Loading skeletons and error banners with retry are included throughout.
