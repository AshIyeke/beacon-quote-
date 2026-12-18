# Beacon Quotes

The quote builder for Beacon Originals: an admin where you control every price, service and setting, and a client page at `/q/[link]` where clients read and accept a quote.

Next.js 16 (App Router) · Tailwind 4 · Supabase (database, login, security rules).

## What's built (milestone 1)

| Area | Where | Who |
| --- | --- | --- |
| Sign in / create account | `/login` | Everyone (new accounts wait for approval) |
| Quotes list | `/admin` | Owners and staff |
| Services & prices | `/admin/settings/services` | Owners |
| Client types (currency, tax, payment split) | `/admin/settings/client-types` | Owners |
| Wording (included, not included, terms, timeline) | `/admin/settings/wording` | Owners |
| Company details, quote defaults, exchange rates | `/admin/settings/company` | Owners |
| Team roles | `/admin/team` | Owners |
| Client quote page with options and Accept | `/q/[link]` | Anyone with the link |

**Next milestone:** the 3-step quote builder (`/admin/quotes/new`), then sending, payments and PDFs.

## Run it locally

```bash
npm install
cp .env.example .env.local   # already points at the beacon-quotes Supabase project
npm run dev                  # http://localhost:3000
```

## First-time setup

1. Open `/login`, choose **Create an account**, confirm your email.
2. Make yourself an owner. In Supabase → SQL Editor run:
   ```sql
   update public.profiles set role = 'owner' where email = 'you@beaconoriginals.com';
   ```
   After that, approve everyone else (Andi included) from **Team** in the app.
3. Go to **Services & prices** and enter your prices. Services showing "No price set" are at ₦0.
4. Check **Client types** and **Company**: VAT, payment splits, referral/rush/AI percentages and exchange rates are placeholders until you confirm them.

## Deploy (Vercel)

1. Push this folder to a new GitHub repo and import it in Vercel.
2. Add the two variables from `.env.example` in Vercel → Settings → Environment Variables.
3. Add the domain `quotes.beaconoriginals.com` in Vercel and the DNS record it asks for.
4. In Supabase → Authentication → URL Configuration, set **Site URL** to `https://quotes.beaconoriginals.com` and add it to **Redirect URLs**, so confirmation emails link to the right place.

## How control and privacy work

- Prices, services and wording live in the database, never in code. Only owners can change them (enforced by Supabase row-level security, not just the UI).
- Every change to services, packages, client types, settings and quote status is written to `activity_log`.
- When the builder copies a service into a quote, the price is copied too, so editing the rate card never changes a quote you already sent.
- The client page only reads through the `get_public_quote` database function, which leaves out your costs, margins and internal notes. Clients can't read any table directly.
- Quote numbers (`BO-2026-001`) and expiry dates are set automatically.

## Database

The schema, security rules and starting data are in `supabase/migrations/`, in the order they were applied. `src/lib/supabase/database.types.ts` holds the generated TypeScript types; regenerate them after schema changes:

```bash
npx supabase gen types typescript --project-id qqnjnfyiqxwanrsiivep > src/lib/supabase/database.types.ts
```
