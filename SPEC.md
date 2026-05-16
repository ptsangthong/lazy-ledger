# Lazy Ledger — Detailed Spec

This document describes each screen and feature in implementation-ready detail. Read `CLAUDE.md` first for project context and workflow rules. Track task-level progress in `TODO.md`.

---

## Phase 1: Project Setup

### 1.1 Supabase

- Create Supabase project at supabase.com (name: `lazy-ledger`)
- Run SQL below in SQL Editor
- Enable Google OAuth: Authentication > Providers > Google
- Configure redirect URLs: `http://localhost:3000/auth/callback` and production URL

```sql
-- profiles
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  monthly_income numeric default 0,
  currency text default 'THB',
  onboarded boolean default false,
  created_at timestamptz default now()
);

create table fixed_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  amount numeric not null check (amount >= 0),
  is_active boolean default true,
  created_at timestamptz default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  icon text,
  color text,
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  amount numeric not null check (amount > 0),
  category_id uuid references categories on delete restrict not null,
  date date not null default current_date,
  note text,
  created_at timestamptz default now()
);

-- RLS
alter table profiles enable row level security;
alter table fixed_expenses enable row level security;
alter table categories enable row level security;
alter table entries enable row level security;

create policy "own profile" on profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);
create policy "own fixed" on fixed_expenses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own categories" on categories for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own entries" on entries for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto-create profile on signup
create function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Index
create index entries_user_date_idx on entries(user_id, date desc);
create index entries_user_month_idx on entries(user_id, (date_trunc('month', date::timestamp)));
```

### 1.2 Next.js Setup

```bash
npx create-next-app@latest lazy-ledger --typescript --tailwind --app --src-dir
cd lazy-ledger

# Core deps
npm i @supabase/supabase-js @supabase/ssr
npm i recharts
npm i zod react-hook-form @hookform/resolvers
npm i sonner          # toast
npm i lucide-react    # icons
npm i date-fns

# shadcn/ui setup
npx shadcn@latest init
npx shadcn@latest add button input label card dialog sheet toast tabs
```

### 1.3 Folder Structure

```
src/
  app/
    layout.tsx
    page.tsx                  # redirect logic
    login/page.tsx
    onboarding/page.tsx
    (app)/                    # auth-protected group
      layout.tsx              # bottom nav
      entry/page.tsx          # quick entry (home)
      dashboard/page.tsx
      history/page.tsx
      settings/
        page.tsx
        income/page.tsx
        fixed/page.tsx
        categories/page.tsx
    auth/
      callback/route.ts
  components/
    ui/                       # shadcn components
    entry/
      QuickEntry.tsx
      AmountInput.tsx
      CategoryGrid.tsx
      DatePicker.tsx
    dashboard/
      MonthSummary.tsx
      CategoryPie.tsx
    nav/
      BottomNav.tsx
  lib/
    supabase/
      server.ts
      client.ts
      proxy.ts                # session refresh helper (used by src/proxy.ts)
    db/
      profiles.ts
      categories.ts
      entries.ts
      fixedExpenses.ts
    utils.ts
    types.ts
  proxy.ts                    # Next.js 16 proxy entry (was middleware.ts in v15)
public/
  manifest.json
  icons/
    icon-192.png
    icon-512.png
```

---

## Phase 2: Auth + Onboarding

### 2.1 Login page (`/login`)

- Centered card
- App logo + name "Lazy Ledger"
- Tagline: "บันทึกแค่ก้อนที่จำได้ พอ"
- Single button: "เข้าสู่ระบบด้วย Google"
- On success: check `profiles.onboarded`
  - false -> `/onboarding`
  - true -> `/entry`

### 2.2 Onboarding (`/onboarding`)

Multi-step form, one screen per step, mobile-friendly:

**Step 1 — รายได้**
- Input: "รายได้รายเดือน (บาท)"
- Number input with thousand separator
- "ถัดไป" button

**Step 2 — รายจ่ายประจำ**
- Title: "รายจ่ายประจำที่จ่ายทุกเดือน"
- Subtitle: "เช่น ค่าเช่า, อินเทอร์เน็ต, Netflix"
- List of input rows: [ชื่อ] [ยอด] [delete x]
- "+ เพิ่มรายการ" button
- Can leave empty and skip
- "ถัดไป" button

**Step 3 — หมวดค่าใช้จ่าย**
- Title: "สร้างหมวดที่อยากแยกดู"
- Subtitle: "เช่น อาหาร, ช้อปปิ้ง, เดินทาง — จะเพิ่มทีหลังก็ได้"
- For each category: [emoji picker] [name input] [color picker] [delete]
- Suggest button: "เพิ่ม 6 หมวดยอดนิยม" -> pre-fills อาหาร 🍜, ช้อปปิ้ง 🛒, เดินทาง 🚗, บันเทิง 🎬, สุขภาพ 💊, อื่นๆ ➕
- Require at least 1 category
- "เสร็จสิ้น" button -> set `profiles.onboarded = true` -> redirect `/entry`

---

## Phase 3: Quick Entry (`/entry`) — THE most important screen

### Layout (mobile, top to bottom)

```
┌─────────────────────────────┐
│ [< วันนี้ 15 พ.ค. >]          │   <- date selector, taps open native date input
│                             │
│                             │
│         ฿ 1,250             │   <- big amount, auto-focused
│      ─────────────          │
│                             │
│  ┌────┐ ┌────┐ ┌────┐       │
│  │ 🍜 │ │ 🛒 │ │ 🚗 │       │   <- category buttons
│  │อาหาร│ │ช้อป │ │เดินทาง│   │
│  └────┘ └────┘ └────┘       │
│  ┌────┐ ┌────┐ ┌────┐       │
│  │ 🎬 │ │ 💊 │ │ ➕ │       │
│  └────┘ └────┘ └────┘       │
│                             │
│  📝 เพิ่ม note (optional)    │   <- collapsible
│                             │
└─────────────────────────────┘
       [Entry][Dash][Hist][⚙]   <- bottom nav
```

### Behavior

- **Auto-focus** amount input on mount; system keypad opens
- Amount input formats with thousand separators as user types
- Validation: amount must be > 0; non-numeric ignored
- Category buttons in grid (3 per row on mobile)
- **Most-used categories** (by entry count in last 30 days) appear first; ties broken by sort_order
- On category tap:
  1. Validate amount > 0; if not, shake input and return
  2. Optimistically insert entry; show success toast "บันทึก ฿1,250 → อาหาร" with "Undo" button (5s)
  3. Haptic feedback (`navigator.vibrate(50)` if available)
  4. Reset form: clear amount, focus back on amount input
- Date selector: default = today. Tap opens native `<input type="date">`. Past dates allowed, future dates not.
- Note field: collapsed by default; tap "📝 เพิ่ม note" to expand. Cleared after each save.

### Server Action

```ts
// /lib/db/entries.ts
export async function createEntry(input: {
  amount: number;
  categoryId: string;
  date: string; // YYYY-MM-DD
  note?: string;
}) {
  // Use server Supabase client
  // Insert and return new entry
}

export async function deleteEntry(id: string) {
  // For undo
}
```

### Optimistic update

- Use React's `useOptimistic` or local state
- On save: append to local list immediately, then sync with server
- If server fails: revert and show error toast

---

## Phase 4: Dashboard (`/dashboard`)

### Layout

```
┌─────────────────────────────┐
│  พฤษภาคม 2569  [< >]         │   <- month switcher
│                             │
│  รายได้      ฿50,000         │
│  ใช้แล้ว    ฿32,450  (65%)   │
│  เหลือ      ฿17,550          │
│  ─────────────────────       │
│  Fixed     ฿15,000          │
│  Variable  ฿17,450          │
│                             │
│  ┌───────────────────────┐  │
│  │      Pie Chart        │  │
│  │   (by category)       │  │
│  └───────────────────────┘  │
│                             │
│  รายหมวด (sorted by amount) │
│  🍜 อาหาร       ฿8,200 (47%)│
│  🛒 ช้อปปิ้ง     ฿5,150 (30%)│
│  🚗 เดินทาง     ฿2,800 (16%)│
│  ...                        │
│                             │
└─────────────────────────────┘
```

### Data

- Default month = current month
- Month switcher: prev/next buttons + month/year label
- Fetch in parallel:
  - Profile (income)
  - Fixed expenses (sum where is_active)
  - Entries for selected month
- Compute:
  - Variable total = sum of entries
  - Total spent = fixed + variable
  - Remaining = income - total spent
  - % by category from entries (variable only)

### Pie Chart (Recharts)

- Show only variable spending by category
- Each slice colored with `category.color`
- Label with category name + percentage
- Click slice -> filter history page to that category (nice-to-have, skip if hard)

---

## Phase 5: History (`/history`)

### Layout

```
┌─────────────────────────────┐
│  ประวัติ                     │
│  [ทุกหมวด ▾]  [พ.ค. 2569 ▾] │   <- filters
│                             │
│  วันนี้ 15 พ.ค.              │
│  ฿250  🍜 อาหาร             │
│  ฿1,200 🛒 ช้อปปิ้ง          │
│                             │
│  14 พ.ค.                    │
│  ฿180  🍜 อาหาร             │
│  ฿80   🚗 เดินทาง           │
│                             │
│  ...                        │
└─────────────────────────────┘
```

### Behavior

- Group entries by date, descending
- Each row: amount + category emoji + name + (note if any)
- Tap row: open bottom sheet with [Edit] [Delete]
- Edit: open form with amount/category/date/note, "บันทึก" / "ยกเลิก"
- Delete: confirm dialog "ลบรายการนี้?" -> [ลบ] [ยกเลิก]
- Filters: by category, by month (default current)
- Pagination: infinite scroll, 50 per page

---

## Phase 6: Settings

### `/settings` (index)

Three cards/rows linking to sub-pages:
- 💰 รายได้ (shows current monthly income)
- 📅 รายจ่ายประจำ (shows count + total)
- 🏷️ หมวด (shows count of active categories)

Plus:
- ออกจากระบบ (sign out)

### `/settings/income`

- Single number input
- "บันทึก" button updates `profiles.monthly_income`

### `/settings/fixed`

- List of fixed expenses
- Each row: name, amount, toggle active, edit, delete
- "+ เพิ่มรายการ" opens bottom sheet with name + amount inputs

### `/settings/categories`

- List of categories
- Each row: emoji, name, color swatch, toggle active, edit, delete
- Reorder by drag (nice-to-have; skip if hard, use sort_order numeric input instead)
- "+ เพิ่มหมวด" opens bottom sheet with emoji picker + name + color picker
- Cannot delete category that has entries — show error "หมวดนี้มีรายการอยู่ ปิดใช้งานแทนได้"

---

## Phase 7: PWA

### `public/manifest.json`

```json
{
  "name": "Lazy Ledger",
  "short_name": "LazyLedger",
  "description": "บันทึกค่าใช้จ่ายแบบไม่ต้องบันทึกทุกรายการ",
  "start_url": "/entry",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0f172a",
  "orientation": "portrait",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### `app/layout.tsx`

- Add `<link rel="manifest" href="/manifest.json" />`
- Meta theme-color
- Meta viewport with `viewport-fit=cover` for iOS safe area

### Service Worker

- Use `next-pwa` plugin OR write minimal SW manually
- Cache static assets
- Network-first for API calls
- Show "offline" toast if request fails

---

## Phase 8: Deploy

### Vercel

- Connect GitHub repo
- Set env vars in Vercel project settings
- Update Supabase redirect URL to production domain
- Deploy

### Post-deploy

- Test Google login flow end-to-end
- Install PWA on phone, test offline behavior (read-only when offline OK)
- Use for 1 week, fix UX papercuts
- Commit to using daily for 1 month before any new features

---

## Acceptance Criteria

Before considering MVP done, verify:

- [ ] I can sign in with Google in under 10 seconds
- [ ] Onboarding takes under 3 minutes
- [ ] Quick entry: amount + category + save in ≤ 3 taps, ≤ 5 seconds
- [ ] Dashboard loads in under 1 second on 4G
- [ ] I can install on iOS and Android home screen
- [ ] I have used it personally for 7 consecutive days
- [ ] No console errors in production

---

## Known Trade-offs (Accepted for MVP)

- No offline write support (read-only when offline)
- No data export (can pull from Supabase directly if needed)
- No backup beyond what Supabase provides
- Categories cannot be deleted if they have entries (must deactivate)
- Single currency (THB hardcoded)
- Single user per account (no sharing)
- No web push notifications

These are intentional. Do not implement them in v1.
