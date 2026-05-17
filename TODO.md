# Lazy Ledger — Task Tracker

> Single source of truth for project progress. Update after every task.
> Format: `[ ]` = todo, `[~]` = in progress, `[x]` = done

---

## Phase 1: Project Setup

- [x] 1.1 Create Supabase project + save credentials to `.env.local`
- [x] 1.2 Run SQL schema from SPEC.md §1.1 in Supabase SQL Editor
- [x] 1.3 Verify RLS policies are enabled on all 4 tables
- [x] 1.4 Enable Google OAuth provider in Supabase + configure redirect URLs
- [x] 1.5 `npx create-next-app` with TS + Tailwind + App Router + src (installed Next 16 + React 19 + Tailwind v4)
- [x] 1.6 Install deps: supabase-js, ssr, recharts, zod, react-hook-form, sonner, lucide-react, date-fns (zod v4, date-fns v4, recharts v3, sonner v2, lucide v1 — all major versions, watch for API changes)
- [x] 1.7 Initialize shadcn/ui + add base components (button, input, label, card, dialog, sheet, sonner, tabs) — swapped `toast` for `sonner`; style=base-nova, baseColor=neutral, icons=lucide
- [x] 1.8 Create `lib/supabase/server.ts` and `lib/supabase/client.ts` (use new `getAll`/`setAll` cookie API; `cookies()` is awaited per Next 16)
- [x] 1.9 Create `src/proxy.ts` for auth session refresh (Next.js 16 renamed `middleware.ts` → `proxy.ts`; helper at `src/lib/supabase/proxy.ts`)
- [x] 1.10 Generate Supabase types (`npx supabase gen types typescript`) → `src/lib/database.types.ts`; wired `<Database>` generic into server/client/proxy
- [x] 1.11 Smoke test: app starts, can connect to Supabase — `npm run build` ✓, dev ready in 323ms, `/` Server Component calls `supabase.auth.getUser()` and renders `Supabase connection: OK`. Temp smoke page at `src/app/page.tsx` will be replaced by redirect logic in Phase 2.3

**Commit suggestion**: `chore: initialize lazy-ledger project with Next.js + Supabase`

---

## Phase 2: Auth + Onboarding

- [x] 2.1 Build `/login` page (Google sign-in button + tagline)
- [x] 2.2 Build `/auth/callback/route.ts` to handle OAuth redirect
- [x] 2.3 Build root `/` redirect logic (login -> onboarding -> entry based on state)
- [x] 2.4 Build `/onboarding` Step 1 (รายได้)
- [x] 2.5 Build `/onboarding` Step 2 (รายจ่ายประจำ list)
- [x] 2.6 Build `/onboarding` Step 3 (สร้างหมวด + "เพิ่ม 6 หมวดยอดนิยม" preset button)
- [x] 2.7 Wire onboarding submit -> save to DB + set `profiles.onboarded = true`
- [x] 2.8 Improve `/login` accessibility, responsive behavior, and visual polish
- [x] 2.9 Test full flow: Google login -> onboarding -> /entry
- [x] 2.10 Test edge case: refresh during onboarding -> resumes at correct step

**Commit suggestion**: `feat(auth): google login + 3-step onboarding`

---

## Phase 3: Quick Entry (the most important screen)

- [ ] 3.1 Create `(app)` layout group with bottom nav (Entry / Dashboard / History / Settings)
- [ ] 3.2 Build `AmountInput` component (auto-focus, thousand separator, numeric only)
- [ ] 3.3 Build `CategoryGrid` component (fetch categories, sort by usage last 30d, render grid)
- [ ] 3.4 Build `DatePicker` component (default today, native input, no future dates)
- [ ] 3.5 Build `NoteInput` component (collapsible)
- [ ] 3.6 Build `createEntry` server action in `lib/db/entries.ts` with Zod validation
- [ ] 3.7 Build `deleteEntry` server action (for undo)
- [ ] 3.8 Wire `QuickEntry` page: state, validation, optimistic insert, toast with undo
- [ ] 3.9 Add haptic feedback (`navigator.vibrate(50)`)
- [ ] 3.10 Add shake animation on invalid input (amount <= 0)
- [ ] 3.11 Manual test: log 5 entries in under 30 seconds total
- [ ] 3.12 Manual test: undo works within 5s window
- [ ] 3.13 Manual test: back-date entry works

**Commit suggestion**: `feat(entry): quick entry screen with optimistic save + undo`

---

## Phase 4: Dashboard

- [ ] 4.1 Build month switcher component (prev/next + label)
- [ ] 4.2 Build `getMonthSummary` query in `lib/db/` (income + fixed + entries in parallel)
- [ ] 4.3 Build `MonthSummary` component (รายได้/ใช้แล้ว/เหลือ + fixed vs variable)
- [ ] 4.4 Build `CategoryPie` component with Recharts
- [ ] 4.5 Build category breakdown list (sorted by amount desc, with %)
- [ ] 4.6 Test with empty month (no entries) — show appropriate empty state
- [ ] 4.7 Test with prev months — switcher loads correct data

**Commit suggestion**: `feat(dashboard): monthly summary with category breakdown`

---

## Phase 5: History

- [ ] 5.1 Build `getEntries` query with pagination + filters
- [ ] 5.2 Build history list grouped by date (descending)
- [ ] 5.3 Build category filter dropdown
- [ ] 5.4 Build month filter dropdown
- [ ] 5.5 Build entry row + tap-to-open bottom sheet with Edit / Delete
- [ ] 5.6 Build edit form (amount, category, date, note)
- [ ] 5.7 Build delete confirmation dialog
- [ ] 5.8 Implement infinite scroll (50 per page)
- [ ] 5.9 Test edit + delete flows update dashboard correctly

**Commit suggestion**: `feat(history): list view with edit/delete + filters`

---

## Phase 6: Settings

- [ ] 6.1 Build `/settings` index page with 3 cards + sign out
- [ ] 6.2 Build `/settings/income` (single input)
- [ ] 6.3 Build `/settings/fixed` (list + add/edit/delete bottom sheet)
- [ ] 6.4 Build `/settings/categories` (list + add/edit/delete bottom sheet)
- [ ] 6.5 Enforce "cannot delete category with entries" rule + error message
- [ ] 6.6 Add emoji picker for categories (basic — could be input that accepts 1 emoji char)
- [ ] 6.7 Add color picker for categories (preset palette of 12 colors)
- [ ] 6.8 Test: changes reflect immediately on entry/dashboard screens

**Commit suggestion**: `feat(settings): manage income, fixed expenses, and categories`

---

## Phase 7: PWA

- [ ] 7.1 Create `public/manifest.json`
- [ ] 7.2 Generate icons (192x192 and 512x512) — use any simple wallet/ledger icon
- [ ] 7.3 Add `<link rel="manifest">` and theme meta tags in root layout
- [ ] 7.4 Add `viewport-fit=cover` for iOS safe area
- [ ] 7.5 Set up service worker (next-pwa or manual)
- [ ] 7.6 Test install on iOS Safari -> home screen
- [ ] 7.7 Test install on Android Chrome -> home screen
- [ ] 7.8 Test offline behavior (read cached pages, write fails gracefully)

**Commit suggestion**: `feat(pwa): manifest, icons, service worker for installable app`

---

## Phase 8: Deploy

- [ ] 8.1 Push code to GitHub (private repo)
- [ ] 8.2 Connect repo to Vercel
- [ ] 8.3 Set env vars in Vercel
- [ ] 8.4 Deploy + verify build succeeds
- [ ] 8.5 Update Supabase OAuth redirect URLs to include production domain
- [ ] 8.6 Test full flow on production URL
- [ ] 8.7 Install PWA on phone from production URL
- [ ] 8.8 Test for 1 week, log issues here as new tasks

**Commit suggestion**: `chore: production deploy on Vercel`

---

## Post-MVP: Bugs & Improvements (collected during use)

> Add items here as you use the app. Do not work on these until MVP is done.

- [ ] _(add as discovered)_

---

## Future (Not for MVP — see CLAUDE.md non-goals)

- [ ] AI insight: "เดือนนี้ใช้กับ X เยอะกว่าค่าเฉลี่ย Y%"
- [ ] Import bank statement PDF
- [ ] Budget alerts per category
- [ ] Saving goals + projection
- [ ] Export CSV
- [ ] Multi-currency
- [ ] Shared account
- [ ] Web push notifications
- [ ] Payment / subscription tier
