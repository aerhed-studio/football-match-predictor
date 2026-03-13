# Code Review — KickOdds

## 1. Bugs (runtime errors)

### B1 — `prisma/schema.prisma`: Ambiguous `Team` relations — `prisma generate` fails
The `Team` model has a single `fixtures Fixture[]` field but `Fixture` references `Team` twice with two named relations (`"HomeTeams"` and `"AwayTeams"`). Prisma requires both sides of each named relation to be declared. Without this, `prisma generate` exits with an error and the entire app fails to build.

**Fix:** Replace the single `fixtures Fixture[]` in `Team` with two named back-relation fields.

### B2 — `prisma/schema.prisma`: Missing `@@unique` constraints — upserts crash at runtime
Three models use composite-key upserts in the DB layer, but the required `@@unique` constraints are absent from the schema:
- `TeamStat` — needs `@@unique([team_id, fixture_id, is_home])`
- `Signal` — needs `@@unique([fixture_id, market, selection])`
- `Odds` — needs `@@unique([fixture_id, bookmaker, market, selection])`

Without these, Prisma cannot generate the composite-key accessor (e.g. `fixture_id_market_selection`) and every call to `upsertSignal`, `upsertOdds`, or `upsertTeamStat` throws at runtime.

### B3 — `src/app/api/stripe/webhook/route.ts`: Wrong field used to look up user
The webhook passes `subscription.customer` (a Stripe customer ID string like `cus_xxx`) to `updateUserTier` and `updateUserSubscriptionStatus`. Both of those functions query `where: { id: userId }`, which is the internal CUID primary key — not `stripe_customer_id`. No user is ever found and tier/status updates silently fail for every subscription event.

**Fix:** Add DB functions that query by `stripe_customer_id` and use them in the webhook.

### B4 — `src/app/api/fixtures/route.ts` line 20: `f.signals` is `undefined`
`getUpcomingFixtures()` does not include `signals` in its Prisma `include` block, so `f.signals` is `undefined`. The free-tier branch calls `f.signals.length`, which throws a `TypeError: Cannot read properties of undefined`.

**Fix:** Add `signals: true` to the `include` clause in `getUpcomingFixtures`.

### B5 — `src/lib/db/odds.ts`: `implied_probability` is required in schema but absent from upsert input
The Prisma `Odds` model has `implied_probability Float` (non-nullable). `UpsertOddsInput` and `upsertOdds` don't include this field, so every attempt to create a new odds record throws a Prisma validation error.

**Fix:** Add `implied_probability: number` to `UpsertOddsInput` and pass it through.

### B6 — `src/app/layout.tsx`: Imports `./globals.css` which does not exist
No CSS file exists anywhere in the project. This import causes the Next.js build to fail immediately.

**Fix:** Create `src/app/globals.css` with the standard Tailwind directives.

### B7 — `src/components/ui/label.tsx`: `typeof label` references an undefined variable
```typescript
React.ElementRef<typeof label>
React.ComponentPropsWithoutRef<typeof label>
```
`label` is not defined anywhere in scope. TypeScript cannot resolve the type and the file fails to compile.

**Fix:** Replace `typeof label` with the string literal `"label"`.

---

## 2. Missing Connections (broken imports)

### MC1 — `src/inngest/functions/refresh-fixtures.ts`: `fetchOdds` imported from wrong module
```typescript
import { fetchUpcomingFixtures, fetchOdds } from '@/lib/api-football/fixtures'
```
`fetchOdds` is exported from `@/lib/api-football/odds`, not `fixtures`. TypeScript compilation fails.

### MC2 — `src/inngest/functions/refresh-fixtures.ts`: `mapApiFixtureToDB` / `mapApiOddsToDB` don't exist
```typescript
import { mapApiFixtureToDB, mapApiOddsToDB } from '@/lib/utils'
```
`src/lib/utils.ts` only exports `cn`. These two functions were never implemented. TypeScript compilation fails.

### MC3 — `src/app/api/inngest/route.ts`: Non-existent `inngest.handle()` API; functions never registered
The route calls `inngest.handle(...)` which does not exist on the Inngest client. The correct pattern for Next.js App Router is `serve()` from `inngest/next`. Additionally, none of the five Inngest functions are passed to a serve handler anywhere, so Inngest has no knowledge of them and they will never be invoked.

---

## 3. Security Issues

### S1 — `src/app/api/stripe/checkout/route.ts`: No authentication check
Any unauthenticated visitor can POST to this endpoint with an arbitrary `priceId`, `successUrl`, and `cancelUrl`. There is no session check.

**Fix:** Require a valid session; return 401 if absent.

### S2 — `src/app/api/stripe/portal/route.ts`: No authentication + arbitrary `customerId` accepted
Any caller can supply any `customerId` from the request body and open a billing portal for an arbitrary Stripe customer. There is no session check and the `customerId` is not validated against the logged-in user.

**Fix:** Require a valid session; derive `customerId` from the session's user record rather than trusting the request body.

---

## 4. Missing Pieces

| Feature | Status |
|---|---|
| User registration API (`/api/auth/register`) | Missing — signup page just calls `setTimeout` and redirects |
| `src/app/matches/[id]/page.tsx` (match detail page) | File does not exist |
| Admin dashboard — live data from DB | Hardcoded static strings ("124 users", "£1,240 MRR") |
| History page — actual signal records | Placeholder text only |
| Inngest functions are all stubs | All five functions return a message string; no real work happens |

---

## 5. Dependency Version Issues

| Package | Installed | Issue | Action |
|---|---|---|---|
| `clsx` | not installed | Imported in `src/lib/utils.ts` | Add `clsx@^2.1.1` |
| `tailwind-merge` | not installed | Imported in `src/lib/utils.ts` | Add `tailwind-merge@^2.5.4` |
| `next` | `^15.2.3` | OK | — |
| `react` / `react-dom` | `^19.0.0` | OK | — |
| `next-auth` | `^4.24.7` | No RC/alpha issues | — |

No RC, alpha, beta, or canary versions detected in `package.json`.

---

## 6. Configuration Issues

### C1 — `next.config.js`: `experimental.serverActions` removed in Next.js 15
Server Actions became stable in Next.js 14. Passing `experimental: { serverActions: true }` in Next.js 15 throws:
```
Error: Server Actions are no longer experimental. Remove "experimental.serverActions" from your next.config.js.
```

### C2 — `next.config.js`: `swcMinify` removed in Next.js 15
`swcMinify` was the default since Next.js 13 and was removed from the config API in Next.js 15. It causes a build warning treated as an error in strict mode.

---

## Verdict: NEEDS_FIXES

### Numbered Fix Tasks

1. **`prisma/schema.prisma`** — Replace `fixtures Fixture[]` in `Team` with two named back-relations: `homeFixtures Fixture[] @relation("HomeTeams")` and `awayFixtures Fixture[] @relation("AwayTeams")`.

2. **`prisma/schema.prisma`** — Add `@@unique([team_id, fixture_id, is_home])` to `TeamStat`; `@@unique([fixture_id, market, selection])` to `Signal`; `@@unique([fixture_id, bookmaker, market, selection])` to `Odds`.

3. **`src/lib/db/users.ts`** — Add `updateUserTierByStripeCustomerId(stripeCustomerId, tier)` and `updateUserSubscriptionStatusByStripeCustomerId(stripeCustomerId, status)` that query `where: { stripe_customer_id: ... }`.

4. **`src/app/api/stripe/webhook/route.ts`** — Replace calls to `updateUserTier` / `updateUserSubscriptionStatus` with the new `ByStripeCustomerId` variants from fix #3.

5. **`src/lib/db/fixtures.ts`** — Add `signals: true` to the `include` block in `getUpcomingFixtures`, and add `signals: any[]` to the return type.

6. **`src/lib/db/odds.ts`** — Add `implied_probability: number` to `UpsertOddsInput` and to the Prisma upsert `update`/`create` data.

7. **`src/app/globals.css`** — Create the file with Tailwind `@tailwind base/components/utilities` directives.

8. **`src/components/ui/label.tsx`** — Replace both occurrences of `typeof label` with `"label"`.

9. **`package.json`** — Add `"clsx": "^2.1.1"` and `"tailwind-merge": "^2.5.4"` to `dependencies`.

10. **`src/inngest/functions/refresh-fixtures.ts`** — Fix import: move `fetchOdds` to import from `@/lib/api-football/odds`; remove nonexistent `mapApiFixtureToDB` / `mapApiOddsToDB` imports from `@/lib/utils`.

11. **`src/app/api/inngest/route.ts`** — Rewrite to use `serve()` from `inngest/next` and register all five Inngest functions.

12. **`src/app/api/stripe/checkout/route.ts`** — Add `getServerSession` check; return 401 if no session.

13. **`src/app/api/stripe/portal/route.ts`** — Add `getServerSession` check; derive `customerId` from `session.user.id` via a DB lookup rather than trusting the request body.

14. **`next.config.js`** — Remove `swcMinify: true` and `experimental: { serverActions: true }`.
