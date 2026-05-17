# Lazy Ledger — Project Context

> *"สมุดบัญชีคนขี้เกียจ — บันทึกแค่ที่จำได้ พอ"*

## Required Reading (before any task)

- **`AGENTS.md`** — Next.js 16 has breaking changes from training data; before writing Next.js code (server actions, params, caching, routing), consult `node_modules/next/dist/docs/` for the current API
- **`SPEC.md`** — feature-by-feature spec (referenced by Rule 1 below)
- **`TODO.md`** — task tracker, single source of truth for progress (Rule 3 below)

## Overview

Lazy Ledger is a personal finance tracking PWA focused on **quick daily entry** of large/memorable expenses (not every transaction). Built for solo use first, with potential to open up as micro-SaaS later.

**Core insight**: Existing apps fail because they force users to log every transaction. This app lets users log only the big amounts they remember, combined with fixed monthly expenses that auto-recur.

## Goals

- **Quick entry UX**: ≤ 3 taps, ≤ 5 seconds from app open to saved entry
- **Top-down approach**: Setup income + fixed expenses once, then quick-log variable spending
- **See where money goes** without obsessive tracking
- **Self-use first**, polish later

## Non-Goals (Do NOT build for MVP)

- Every-transaction logging
- Budget alerts / goals / projections
- AI insights / recommendations
- Bank statement import (PDF/CSV)
- Multi-currency
- Shared/family accounts
- Native mobile app
- Payment/subscription tiers
- Export functionality
- Dark mode (system preference is OK, no manual toggle)

---

## ⚠️ Workflow Rules (READ THIS BEFORE EVERY TASK)

These rules are non-negotiable. Follow them on every interaction.

### Rule 1: Plan before code

When given a new task, **do not write code immediately**. First:
1. Read the relevant section of `SPEC.md`
2. Write a short plan (5-10 bullets) describing the approach, files to touch, and any decisions to confirm
3. **Wait for explicit approval** before implementing
4. If the task is unclear, ask clarifying questions instead of guessing

### Rule 2: Stay in scope

- Only modify files directly required by the current task
- Do not "improve" or refactor unrelated code unless explicitly asked
- Do not add features not specified in the current task
- If you spot a bug in unrelated code, mention it but do not fix it

### Rule 3: Update TODO.md after every task

- After completing a task, mark it `[x]` in `TODO.md`
- If you discover follow-up work, add it as a new task under the appropriate phase
- Keep `TODO.md` as the single source of truth for project progress

### Rule 4: Small, focused commits

- One task = one commit (the user runs git, not you, unless asked)
- After finishing a task, suggest a commit message in conventional commits format:
  `feat(entry): add amount input with thousand separator`
  `fix(auth): handle expired session on dashboard`
  `chore(deps): bump supabase to 2.x`

### Rule 5: Review-friendly diffs

- Keep changes minimal and easy to review
- Do not reformat unrelated lines
- Do not rename things that are not part of the task
- Prefer additive changes over rewrites

### Rule 6: No silent failures

- All async operations need error handling (try/catch in server actions)
- Surface errors to the user via toast (sonner)
- Never swallow errors with empty catch blocks
- Log unexpected errors to console with context

### Rule 7: Test the happy path before declaring done

- After implementing, describe how to test the feature manually
- List any edge cases that should be verified
- If a test fails or behavior is unclear, fix it before moving on

### Rule 8: Ask before installing new dependencies

- Stick to the libraries listed in the tech stack
- If a new package would help, ask first with a one-line justification
- Prefer code over dependencies when reasonable

---

## Tech Stack

- **Framework**: Next.js 16 (App Router) + TypeScript + React 19
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database + Auth**: Supabase (Postgres + Google OAuth)
- **Charts**: Recharts
- **PWA**: next-pwa or manual manifest + service worker
- **Hosting**: Vercel
- **Forms**: React Hook Form + Zod
- **Toasts**: sonner
- **Icons**: lucide-react
- **Dates**: date-fns

## Architecture Principles

- **Mobile-first**: Design for phone, scale up to desktop
- **Server Components by default**: Use Client Components only for interactivity
- **Server Actions for mutations**: No API routes unless necessary
- **Row Level Security in Supabase**: Never bypass RLS; users only access own data
- **Optimistic updates** on quick entry for snappy feel
- **Type-safe**: Use generated Supabase types

## Data Model

```sql
profiles (extends auth.users)
  id uuid PK -> auth.users
  monthly_income numeric default 0
  currency text default 'THB'
  onboarded boolean default false
  created_at timestamptz

fixed_expenses
  id uuid PK
  user_id uuid -> auth.users
  name text
  amount numeric
  is_active boolean default true
  created_at timestamptz

categories
  id uuid PK
  user_id uuid -> auth.users
  name text
  icon text          -- emoji string
  color text         -- hex like #FF5733
  sort_order int default 0
  is_active boolean default true
  created_at timestamptz

entries
  id uuid PK
  user_id uuid -> auth.users
  amount numeric
  category_id uuid -> categories (ON DELETE RESTRICT)
  date date default current_date
  note text nullable
  created_at timestamptz

-- All tables: RLS enabled, policy = auth.uid() matches user_id
-- Index: entries(user_id, date desc)
```

## App Structure

```
/                    -> redirect based on auth + onboarding state
/login               -> Google sign-in
/onboarding          -> first-time setup (income, fixed, first category)
/entry               -> Quick Entry (home, after onboarding)
/dashboard           -> Current month overview
/history             -> All entries, grouped by day
/settings            -> Manage income, fixed expenses, categories

Bottom tab bar on mobile: [Entry] [Dashboard] [History] [Settings]
```

## UX Rules (Critical)

### Quick Entry screen (the most important screen)

- Open app -> number input is focused, keypad shown
- Layout top to bottom: date (small, tap to change) -> big amount input -> category grid -> done
- Categories shown as buttons with emoji + name; most-used today/this-week appear first
- **Auto-save on category tap** (no separate "Save" button)
- Show success toast with Undo (5s) — undo deletes the entry
- Haptic feedback on save (where supported, `navigator.vibrate(50)`)
- Number formatting: thousand separators while typing (e.g. 1,250)
- No autocorrect, no autocomplete on number field

### General

- Use Thai language for all UI text
- Currency: THB (฿) for now
- Date format: Thai locale (e.g. "15 พ.ค. 2569" or "15 May")
- Time-zone: Asia/Bangkok
- No modal dialogs for primary flows — use bottom sheets or full pages
- Toasts: short, dismissible, top of screen on mobile

## Coding Conventions

- File naming: kebab-case for files, PascalCase for components
- Server Components: no "use client" unless needed
- Use `cn()` helper for conditional classes (shadcn pattern)
- Form handling: React Hook Form + Zod where forms are non-trivial; plain useState for simple inputs
- Supabase client: separate server-side and client-side instances (`/lib/supabase/server.ts` and `/lib/supabase/client.ts`)
- Database queries: encapsulate in `/lib/db/` modules, never inline in components
- Error handling: throw in server actions, catch + toast in client

## Environment Variables

Uses Supabase's new API key format (`sb_publishable_` / `sb_secret_`), not legacy JWT `anon` / `service_role`.

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=    # safe in browser, RLS protects data
SUPABASE_SECRET_KEY=                     # server-side only, never expose, bypasses RLS
```

## Build Order

See `SPEC.md` for detailed feature specs and `TODO.md` for task-level progress tracking.

1. **Setup**: Next.js init, Supabase project, env vars, schema, RLS
2. **Auth + Onboarding**: Google login, first-time setup flow
3. **Quick Entry** (most important — get this right)
4. **Dashboard**: month summary, pie chart
5. **History**: list view, edit/delete
6. **Settings**: manage income / fixed / categories
7. **PWA**: manifest, icons, service worker
8. **Deploy**: Vercel

## Definition of Done (MVP)

- I (the user) can log every day's big expenses in under 5 seconds
- I can see at end of month: total spent, by category, vs income
- I can install on home screen and use like a real app
- I have used it daily for at least 1 month before considering opening to others

# Communication Rules

- Rewrite unclear prompts into concise engineering English before answering.
- Prefer explicit technical wording.
- Preserve original intent.
- Use senior-engineer style communication.
