# Smart Money Manager — Project Documentation

Complete record of what was built for **Smart Money Manager**.

---

## 1. Overview

Smart Money Manager is a personal finance product built around **Spend smarter. Save better. Live better.** — more than a normal ledger. AI (receipt scan, bank SMS, one-line text) fills the form; the user always confirms before save. Accounts, budgets, analytics, and recurring bills support day-to-day insight, not just data entry.

**Product name:** Smart Money Manager  
**Tagline:** Spend smarter. Save better. Live better.  
**Clients:** Progressive Web App (Next.js) + Flutter mobile  
**Shared backend:** ASP.NET Core 9 REST API (`apps/api`)  
**Auth:** Supabase Email/Password (JWT passed to API)  
**Primary UX goal:** Effortless capture with AI assist, clear control, and smarter visibility into money  

---

## 2. Tech Stack

| Layer | Choice |
|--------|--------|
| API | ASP.NET Core 9 (Web API) + JWT Bearer + Swagger |
| Web UI | Next.js 15 (App Router) + Turbopack + TypeScript |
| Mobile UI | Flutter + Riverpod + go_router |
| Auth & DB | Supabase (PostgreSQL, Auth, Row Level Security) |
| Validation | C# DataAnnotations (API); Zod still used in web transitional layer |
| AI | Groq free-tier LLM via API (`GroqService`) |
| Charts (web) | Recharts |
| Toasts (web) | Sonner |
| Dates | date-fns (web); `DateHelpers` (API) |

### AI model constraints

Free Groq models (defaults):

- `openai/gpt-oss-20b` (preferred — fast)
- `openai/gpt-oss-120b` (fallback)

Configured in `apps/api` under `Groq:Models`. Get a key at [console.groq.com/keys](https://console.groq.com/keys).

---

## 2b. Repository layout

```
money-manager/
├── apps/
│   ├── api/                 # BE  — ASP.NET Core REST API
│   │   ├── Dockerfile
│   │   ├── Ledgerly.sln
│   │   └── src/Ledgerly.Api/
│   ├── web/                 # FE  — Next.js web app
│   │   ├── src/
│   │   ├── public/
│   │   └── package.json
│   └── mobile/              # Mobile — Flutter
│       ├── lib/
│       └── pubspec.yaml
├── supabase/migrations/     # Shared DB schema + RLS
├── README.md
└── DOCUMENTATION.md
```

**Data flow**

1. Web/mobile sign in with Supabase Auth → access token  
2. Client calls `GET/POST …/v1/*` with `Authorization: Bearer <token>`  
3. API validates JWT (JWKS / optional legacy `Supabase:JwtSecret`)  
4. API calls Supabase PostgREST with the same JWT → **RLS enforced**  
5. AI parse endpoints use Groq; secrets stay on the API  

**Migration status**

| Concern | Status |
|---------|--------|
| Shared REST API | ✅ Implemented in `apps/api` |
| Folder split BE / FE / mobile | ✅ `apps/api`, `apps/web`, `apps/mobile` |
| Web → API | ✅ Web Server Actions call Ledgerly.Api (`NEXT_PUBLIC_API_URL`) |
| Mobile → API | ✅ Flutter repositories call Ledgerly.Api (`API_BASE_URL`); Supabase is auth-only |
| Auth | ✅ Clients keep Supabase Auth |
| DB / RLS | ✅ Unchanged |

See [`apps/api/README.md`](./apps/api/README.md) for endpoints and run instructions.

---

## 3. Features Delivered

### 3.1 Authentication

- Email/password **sign up** and **login** (`apps/web/src/app/(auth)/`)
- Server actions in `apps/web/src/app/actions/auth.ts`
- Middleware session refresh via `@supabase/ssr` (`apps/web/src/middleware.ts`)
- Protected app routes under `apps/web/src/app/(app)/`

### 3.2 Multi-account wallets

- Account types: `cash`, `checking`, `savings`, `credit`
- CRUD UI: `src/components/accounts/accounts-manager.tsx`
- Page: `/accounts`
- Balances stay in sync via PostgreSQL triggers on transaction insert/update/delete

### 3.3 Transactions

- Types: `income`, `expense`, `transfer`
- Transfers create paired rows (`transfer_pair_id`, `transfer_direction`)
- Filters: search, account, category, type, date range
- Recurring flag + frequency (`weekly` / `monthly` / `yearly`)
- Page: `/transactions`
- Actions: `apps/web/src/app/actions/transactions.ts`

### 3.4 Categories & budgets

- Default categories seeded on signup (Salary, Groceries, Rent, etc.)
- Optional `monthly_budget` per expense category
- Budget progress with **80% warn** and **100% over** status
- Pages: `/budgets`
- Components: `budgets-manager.tsx`, `budget-bars.tsx`

### 3.5 Dashboard

- Launch pad: **Add expense**, **Scan receipt**, **Paste SMS**
- Empty-state guidance for first transaction
- Summary of balances, recent activity, and budget health
- Page: `/dashboard`
- Data helpers: `apps/web/src/app/actions/dashboard.ts`

### 3.6 Analytics

- Category spend pie chart
- Income vs expense trends
- Page: `/analytics`
- Component: `analytics-charts.tsx` (Recharts)

### 3.7 Recurring & bills

- List of recurring transactions and upcoming bill dates
- Page: `/recurring`

### 3.8 Settings & multi-currency

- Profile: display name + base currency
- Manual exchange rates (`exchange_rates` table) convert wallet balances into the base currency for dashboard, budget, and analytics totals. A missing rate hides the combined total instead of assuming 1:1
- These saved rates are separate from Check & Save. A note, SMS, or receipt uses a live rate only while you review it (§3.9)
- Supported currencies: common circulating ISO 4217 codes (national and regional), including USD, EUR, GBP, LKR, INR, JPY, AUD, CAD, CHF, SGD, CNY, NZD, HKD, KRW, THB, AED, SAR, and ~150 others — see `CURRENCIES` in `apps/web/src/lib/schemas.ts` / `Currencies.Codes` in the API
- Page: `/settings`
- Helpers: `apps/web/src/lib/currency.ts`, `apps/web/src/app/actions/settings.ts`

### 3.9 Quick Add (AI-assisted capture)

Primary entry: **`/add`** (mobile center FAB + sidebar “Add”).

| Path | Steps |
|------|--------|
| Scan receipt | Tesseract OCR → Groq text parse → Confirm → Save |
| Paste bank SMS | Paste/clipboard → Parse → Confirm → Save |
| Describe it | One line e.g. `Coffee 450` or `cofee 5usd` → Parse → Confirm → Save |
| Quick manual | Amount + category chip → Save (defaults: today, first account) |

Check & Save converts a named currency into the selected account before anything is stored:

1. The model reads the amount as written and does not convert it.
2. The API reads the raw text. A code stuck to the number counts (`5usd`, `200lkr`). A code inside another word does not (`EUROPE` is not EUR).
3. No currency in the text: the number stays in the selected account's currency (`coffee 450`).
4. The named currency matches the account: no rate is requested.
5. The named currency differs: today's mid-market rate converts the original amount. Check & Save shows the account amount, with the original amount and rate underneath (`$5.00` at `1 USD = … LKR`).
6. Changing the account converts that original amount again. It does not convert the figure already shown.
7. Save stores only the account-currency amount. The rate is not written on the transaction.
8. If today's rate cannot be loaded, the amount stays in the named currency and Check & Save says so. Save stays off until you convert or accept that number as the account currency.

- Confirm modal shows amount, type, category chips, account — extra fields under “More”
- AI never auto-saves
- If the user changes the category or account before save, that combination is stored in `fill_feedback` under the description and reused the next time the same description appears. Amount and date are not remembered. Quick manual add does not write this table.
- `/import` redirects to `/add`
- Components: `quick-add-panel.tsx`, `ai-review-modal.tsx`
- Actions: `parseReceiptText` (after client OCR), `parseBankSms`, `parseQuickText`, `convertCurrencyAmount`, `saveReviewedTransaction`
- Receipt pipeline: **Tesseract.js** (browser OCR) → Groq JSON extract → same live conversion → review modal
- Live rate: ExchangeRate-API open endpoint (`https://open.er-api.com/v6`), called only when the two currencies differ. Account changes call `POST /v1/ai/convert-amount`
- Helpers: `src/lib/ocr.ts` (`extractTextFromImage`), `src/lib/receipt-currency.ts`, `apps/api/src/Ledgerly.Api/Helpers/ReceiptCurrencyDetector.cs`, `ReceiptCurrencyConversion.cs`

### 3.10 PWA

- Web app manifest: `public/manifest.webmanifest`
- Icons: `public/brand/logo.png` (in-app), `public/icons/icon-192.png` / `icon-512.png` (PWA)
- Service worker: `public/sw.js`
- Client registration: `src/components/pwa/sw-register.tsx`
- Standalone display, teal theme (`#0f766e`)

### 3.11 Layout & UX

- Desktop: Home / Add / Activity + More group (accounts, budgets, analytics, recurring, settings)
- Mobile: Home / Activity / **Add** (center) / More
- More page: `/more` for secondary destinations on mobile
- Landing page branding Smart Money Manager (`src/app/page.tsx`)

---

## 4. Application Structure

```
money-manager/
├── apps/
│   ├── api/                   # Backend (.NET)
│   │   ├── Dockerfile
│   │   ├── Ledgerly.sln
│   │   └── src/Ledgerly.Api/
│   │       ├── Controllers/   # /v1/* endpoints
│   │       ├── Services/
│   │       ├── Infrastructure/
│   │       ├── Models/
│   │       └── Helpers/
│   ├── web/                   # Frontend (Next.js)
│   │   ├── public/            # PWA assets
│   │   ├── src/
│   │   │   ├── app/           # routes + Server Actions (API proxy)
│   │   │   ├── components/
│   │   │   └── lib/
│   │   └── package.json
│   └── mobile/                # Mobile (Flutter)
│       ├── lib/
│       └── pubspec.yaml
└── supabase/migrations/       # Schema + RLS + triggers
```

---

## 5. Database Schema

Defined in `supabase/migrations/001_initial.sql` (plus later migrations).

Run in order:
1. `001_initial.sql`
2. `002_other_budget.sql`
3. `003_credit_balance_polarity.sql` — credit cards use positive “owed”; charges increase owed, payments decrease it
4. `004_production_hardening.sql`
5. `005_delete_own_account.sql`
6. `006_fill_feedback.sql` — per-user description → category/account corrections from the review sheet

### Tables

| Table | Purpose |
|--------|---------|
| `profiles` | 1:1 with `auth.users` — base currency, display name |
| `accounts` | Wallets with type, balance, currency |
| `categories` | Income/expense categories + optional monthly budget |
| `transactions` | Income, expense, transfer rows |
| `exchange_rates` | Per-user manual FX rates |
| `fill_feedback` | One row per user and description: the category and account they kept after editing a smart-add review |

### Triggers & functions

1. **`handle_new_user`** — on signup: create profile, seed default categories, create Cash + Checking accounts  
2. **`apply_transaction_balance`** — keep account balances correct on insert/update/delete  
3. **`set_updated_at`** — maintain `updated_at` on profiles and accounts  

### Security

- RLS enabled on all public tables  
- Policies restrict rows to `auth.uid() = user_id` (or `id` for profiles)  
- `fill_feedback` is included. A lookup only loads the signed-in user's rows, so one person's description correction is never applied to someone else.

### Review feedback (`fill_feedback`)

Written by `POST /v1/ai/save-reviewed` only when the review sheet differs from the draft in category or account. Selecting the category (or account) is the feedback; the row is indexed by the description they saved:

| Column | Role |
|--------|------|
| `payee_key` | Normalized words from the description (`Keells` → `keells`). Unique with `user_id`. |
| `display_name` | Full description they typed. Not used for matching. |
| `category_id` | Category they kept |
| `account_id` | Account they kept |

Amount and date stay on `transactions` only. The next receipt, SMS, or note is filled from this row when every word of `payee_key` appears in the new description (or source text). The longest matching key wins. Logic lives in `apps/api/src/Ledgerly.Api/Helpers/FillFeedback.cs`.

If the table is created from DBeaver rather than the Supabase SQL editor, reload the API schema cache or the save is invisible to PostgREST:

```sql
grant select, insert, update, delete on public.fill_feedback to authenticated;
grant all on public.fill_feedback to service_role;
notify pgrst, 'reload schema';
```

---

## 6. Environment Variables

### Web (`.env.local` in `apps/web`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:5080
# NEXT_PUBLIC_API_URL=http://<vm-host>:8080   # local FE → remote API
```

### API (`apps/api` — env or appsettings)

```env
Supabase__Url=https://your-project.supabase.co
Supabase__AnonKey=your-anon-key
Groq__ApiKey=your-groq-api-key
```

Never commit secrets. With asymmetric JWT signing keys (default on newer Supabase projects), the API validates tokens via JWKS — do not put a signing-key id in `JwtSecret`.

---

## 7. Setup & Run

### API

1. Install [.NET 9 SDK](https://dotnet.microsoft.com/download)
2. Configure Supabase + Groq (see §6 / `apps/api/.env.example`)
3. `cd apps/api/src/Ledgerly.Api && dotnet run`
4. Swagger: http://localhost:5080/swagger

### Web

1. `cd apps/web && npm install`
2. Configure `apps/web/.env.local` (see §6) — set `NEXT_PUBLIC_API_URL` to local API or VM
3. In Supabase SQL Editor, run migrations in order: `001_initial.sql` through `006_fill_feedback.sql` (see §5)
4. Enable Email provider in Supabase Auth
5. `npm run dev` → http://localhost:3000

Local FE against a VM API: set `NEXT_PUBLIC_API_URL=http://<vm-host>:8080` and keep Supabase env pointing at the same project the VM uses.

### Scripts (web)

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | ESLint |

### Scripts (API)

| Command | Description |
|---------|-------------|
| `dotnet run` | Run API (port 5080) |
| `dotnet build` | Build |
| `docker build -t ledgerly-api .` | From `apps/api/` |

### Redeploy API on a Docker VM

Typical layout: repo at `~/money-manager`, env file at `~/ledgerly-api.env`, container `ledgerly-api` on port **8080**.

**1. SSH in** (from your machine):

```bash
ssh -i /path/to/your-ssh-key ubuntu@<vm-host>
```

On Windows, if SSH rejects an unprotected private key:

```powershell
icacls "path\to\your-ssh-key" /inheritance:r
icacls "path\to\your-ssh-key" /grant:r "$($env:USERNAME):(R)"
```

**2. Update code on the VM**

```bash
cd ~/money-manager
git pull
cd apps/api
```

If the repo is not cloned (or is private without git access), copy `apps/api` from your PC with `scp`/`rsync` instead.

**3. Rebuild and recreate the container**

```bash
cd ~/money-manager/apps/api
docker build -t ledgerly-api .
docker stop ledgerly-api
docker rm ledgerly-api
docker run -d --name ledgerly-api --restart unless-stopped \
  -p 127.0.0.1:8080:8080 \
  --env-file ~/ledgerly-api.env \
  ledgerly-api
```

`~/ledgerly-api.env` should include at least:

```env
Supabase__Url=https://your-project.supabase.co
Supabase__AnonKey=your-anon-key
Groq__ApiKey=your-groq-api-key
Cors__Origins__0=http://localhost:3000
Cors__Origins__1=http://127.0.0.1:3000
```

Do **not** set `Supabase__JwtSecret` to a signing-key id (UUID). Newer Supabase projects use asymmetric JWTs; the API validates via JWKS from `Supabase__Url`.

**4. Verify**

```bash
curl http://127.0.0.1:8080/health
# from your PC:
curl http://<vm-host>:8080/health
```

Then point local web at the VM (`NEXT_PUBLIC_API_URL=http://<vm-host>:8080`) and refresh.

Ensure the cloud firewall / security list allows inbound **TCP 8080** (same pattern as any other open API port on the VM).

See also [`apps/api/README.md`](./apps/api/README.md#redeploy-on-vm-docker).

---

## 8. Production readiness

### Security (implemented)

| Control | Notes |
|---------|--------|
| JWT + RLS | All `/v1/*` require auth; PostgREST uses user JWT |
| Ownership trigger | Migration `004` rejects cross-user `account_id` / `category_id` |
| API ownership checks | Create/update + AI save verify account/category belong to caller |
| Rate limits | Global 120/min/user; AI endpoints 20/min/user |
| AI input caps | Receipt 8KB, SMS 4KB, quick text 2KB |
| Safe errors | Clients get generic messages; details logged server-side |
| Web headers | CSP, nosniff, frame deny, referrer policy via `next.config.ts` |
| CORS | Explicit origins; **required in Production** (`Cors__Origins__*`) |

### Health

- `GET /health` — liveness
- `GET /health/ready` — Supabase reachability

### Backups & migrations

1. **Supabase** — enable Point-in-Time Recovery / daily backups on the paid plan (or export `pg_dump` on a schedule for free tier).
2. **Migrations** — always apply `001` → `004` in order on every environment; never edit applied files — add `005_…sql` instead.
3. **Secrets** — rotate Groq and Supabase keys if they ever appear in logs, screenshots, or git history.

### Deploy matrix

| Layer | Recommended host |
|-------|------------------|
| Web (`apps/web`) | **Vercel** — Root Directory `apps/web`, set `NEXT_PUBLIC_*` env vars |
| API (`apps/api`) | **Docker VM** / Railway / Fly.io / Azure Container Apps with TLS |
| DB / Auth | **Supabase** (same project for web + API) |

Put TLS in front of the API (Caddy/Nginx/cloud load balancer). Prefer `https://` for `API_URL` / `NEXT_PUBLIC_API_URL` in production.

Full cutover steps: **[PRODUCTION.md](./PRODUCTION.md)** and **[PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md)**.

### Error monitoring (manual setup)

Recommended: [Sentry](https://sentry.io) for Next.js + ASP.NET Core. Not wired by default — add when you have a production DSN.

### Tests

```bash
# API unit tests (currency, budget, dates)
cd apps/api && dotnet test

# Web unit tests (currency, category match)
cd apps/web && npm test
```

### Manual / legal checklist (you own these)

- [ ] Privacy policy & terms (financial personal data)
- [ ] Supabase Auth email templates + redirect URLs for production domain
- [ ] CAPTCHA / bot protection on signup if abuse appears
- [ ] Rotate any keys that lived in local `.env` files shared outside your machine
- [ ] Confirm FX rates are set when using multi-currency (a missing rate hides the combined total instead of assuming 1:1)

---

## 9. Key Design Decisions

1. **Shared .NET API** — web and mobile share one REST backend (`apps/api`); business logic lives once.  
2. **30-second add first** — `/add` is the primary daily action; secondary tools live under More.  
3. **Supabase Auth + JWT to API** — clients login with Supabase; API validates and forwards the token for RLS.  
4. **Human-in-the-loop AI** — extraction always goes through a review step; nothing saves until the user confirms. A currency named in the text is converted into the selected account at today's rate before save; the stored amount is in that account's currency. A changed category or account is remembered per user in `fill_feedback` under the description and applied on the next fill for that description.  
5. **Groq free-tier AI** — keeps cost at zero; fallback across available Groq models on rate limits.  
6. **DB-owned balances** — triggers update balances so the app cannot drift from transaction history.  
7. **RLS by default** — every table is user-scoped; no service-role key in clients.  
8. **PWA-ready web** — manifest + SW for installable / offline-capable shell.  
9. **Thin Server Actions** — Next.js `apps/web/src/app/actions/` forward to Ledgerly.Api with the Supabase JWT; auth stays on Supabase.  

---

## 10. Routes Map

| Path | Access | Description |
|------|--------|-------------|
| `/` | Public | Landing |
| `/login` | Public | Sign in |
| `/signup` | Public | Register |
| `/dashboard` | Auth | Home / launch pad |
| `/add` | Auth | Quick Add (AI + manual) |
| `/transactions` | Auth | Activity / full ledger |
| `/more` | Auth | Secondary destinations |
| `/accounts` | Auth | Wallets |
| `/budgets` | Auth | Category budgets |
| `/analytics` | Auth | Charts |
| `/recurring` | Auth | Recurring / bills |
| `/import` | Auth | Redirects to `/add` |
| `/settings` | Auth | Profile & FX rates |

---

## 11. What Was Built (Checklist)

- [x] ASP.NET Core 9 shared API (`apps/api`) with JWT + `/v1` resources + AI  
- [x] Docker support for API deploy  
- [x] Next.js 15 + TypeScript + Tailwind project scaffold  
- [x] Supabase client/server/middleware helpers  
- [x] Auth pages + server actions (Supabase auth; data via API)  
- [x] Full SQL migration (tables, RLS, signup seed, balance triggers)  
- [x] Accounts / transactions / budgets / dashboard / analytics / settings (web)  
- [x] Quick Add hub: receipt, SMS, one-line text, manual  
- [x] Flutter mobile app (Supabase Auth + Ledgerly.Api REST)  
- [x] PWA manifest, icons, service worker  
- [x] Wire Next.js UI to Ledgerly.Api (`NEXT_PUBLIC_API_URL`)  
- [x] Production hardening: ownership trigger, rate limits, safe errors, security headers, tests  
- [x] Wire Flutter repositories to Ledgerly.Api  

---

## 12. Possible Next Steps

- Point Flutter repositories at the same REST API (keep Supabase only for auth)  
- Optionally call Ledgerly.Api from the browser (drop Server Action proxy)  
- Automated recurring transaction generation on schedule  
- Bank CSV import without AI  
- Shared household / multi-user households  
- Push notifications for budget overruns  
- End-to-end test suite  
- Remember last-used account as default  

---

*This document reflects the application including the ASP.NET Core shared-API architecture.*
