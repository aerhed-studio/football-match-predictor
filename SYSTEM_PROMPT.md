# SYSTEM_PROMPT.md — KickOdds Coding Instructions

You are building **KickOdds**, an AI-powered football betting signal platform. Read every section before writing a single line of code. This document is your complete reference.

---

## 1. Stack — Exact Versions

| Concern | Technology | Notes |
|---|---|---|
| Framework | Next.js 15 (App Router) | Use `src/app/` directory. Server Components by default. |
| Language | TypeScript 5.x | Strict mode on. No `any` unless absolutely unavoidable. |
| Styling | Tailwind CSS v3 + shadcn/ui | Use `cn()` from `src/lib/utils.ts` for conditional classes. |
| Database | PostgreSQL via Supabase | Use pooled connection string for runtime, direct for migrations. |
| ORM | Prisma 5.x | Use `src/lib/prisma.ts` singleton. Never `new PrismaClient()` inline. |
| Auth | NextAuth.js v4 | Config lives in `src/lib/auth.ts`, handler in `src/app/api/auth/[...nextauth]/route.ts`. |
| Payments | Stripe Node SDK | Client singleton in `src/lib/stripe.ts`. |
| Email | Resend + React Email | Templates are React components in `src/lib/email/templates/`. |
| Background Jobs | Inngest SDK | Client in `src/inngest/client.ts`, functions in `src/inngest/functions/`. |
| HTTP (external) | Native `fetch` | Use fetch for API-Football. No axios. Set `cache: 'no-store'` on all external calls. |
| Formatting | Prettier + ESLint | Follow Next.js default ESLint config. |

---

## 2. Environment Variables

**Never hardcode secrets.** Read all secrets from `process.env`. The full list is in `.env.example`. The key ones used across the codebase:

```
DATABASE_URL           → prisma.ts (pooled)
DIRECT_URL             → prisma.ts (direct, migrations only)
NEXTAUTH_SECRET        → lib/auth.ts
NEXTAUTH_URL           → lib/auth.ts
STRIPE_SECRET_KEY      → lib/stripe.ts
STRIPE_WEBHOOK_SECRET  → api/stripe/webhook/route.ts
STRIPE_PRO_MONTHLY_PRICE_ID → pricing page + checkout
STRIPE_PRO_ANNUAL_PRICE_ID  → pricing page + checkout
RESEND_API_KEY         → lib/email/resend.ts
RESEND_FROM_EMAIL      → lib/email/send.ts
API_FOOTBALL_KEY       → lib/api-football/client.ts
INNGEST_EVENT_KEY      → inngest/client.ts
INNGEST_SIGNING_KEY    → api/inngest/route.ts
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY → client components
NEXT_PUBLIC_APP_URL    → client-side redirect URLs
```

---

## 3. Coding Conventions

### TypeScript
- All exported functions must have explicit return types.
- Use `interface` for object shapes, `type` for unions/intersections.
- Never use `React.FC` — use plain function components with typed props.
- Use `async/await` everywhere. No `.then()` chains.

### Components
- All components in `src/components/` are Server Components **unless** they need browser APIs, hooks, or event handlers — in which case add `'use client'` as the very first line.
- Co-locate component-specific logic in the same file. Do not create a separate `hooks/` file unless it is reused across 3+ components.
- Props interfaces are defined at the top of the file, above the component.
- Destructure all props in the function signature.

### API Routes (App Router)
- All route files export named functions: `GET`, `POST`, `PUT`, `DELETE`.
- Always return `NextResponse.json(data, { status: N })`.
- Wrap handler bodies in `try/catch`. Return `{ error: 'message' }` with appropriate status on failure.
- Auth-check pattern for protected routes:
  ```ts
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  ```
- Admin-check pattern:
  ```ts
  if (session.user.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  ```

### Database (Prisma)
- Import prisma only from `src/lib/prisma.ts`. Never create a new PrismaClient elsewhere.
- All DB access functions live in `src/lib/db/*.ts`. API routes and components call these functions — they never call prisma directly.
- Use `upsert` for fixtures/teams/odds/team_stats (external data can re-arrive).
- Use `findFirst` with ordering for getting "latest" records.
- Wrap multi-step DB operations in `prisma.$transaction([])`.

### Naming
- Files: `kebab-case.ts`
- Components: `PascalCase.tsx`
- Functions: `camelCase`
- DB query functions: verb + noun (e.g. `getTopSignals`, `upsertFixture`, `updateUserTier`)
- Inngest function IDs: `kebab-case` strings (e.g. `"refresh-fixtures"`)
- Environment variable access: always via a named constant at the top of the file, e.g. `const API_KEY = process.env.API_FOOTBALL_KEY!`

---

## 4. Build Order — Follow This Exactly

### Step 1: Project Bootstrap
```bash
npx create-next-app@latest kickodds --typescript --tailwind --app --src-dir --import-alias "@/*"
cd kickodds
npx shadcn@latest init
npx shadcn@latest add button card badge dialog input label select table tabs tooltip
npm install prisma @prisma/client
npm install next-auth
npm install stripe @stripe/stripe-js
npm install resend @react-email/components
npm install inngest
npm install --save-dev @types/node
```

### Step 2: Prisma Schema
Write `prisma/schema.prisma` first. Run `npx prisma db push` to sync. The schema defines all 7 tables: `users`, `leagues`, `teams`, `fixtures`, `team_stats`, `odds`, `signals`. Field types must match the spec exactly (enums, nullable fields, foreign keys).

### Step 3: Core Library Files (no UI yet)
Build in this order — each depends on the previous:
1. `src/lib/prisma.ts`
2. `src/lib/utils.ts`
3. `src/lib/auth.ts`
4. `src/lib/stripe.ts`
5. `src/lib/api-football/client.ts`
6. `src/lib/api-football/fixtures.ts`, `odds.ts`, `team-stats.ts`, `h2h.ts`
7. `src/lib/db/fixtures.ts`, `teams.ts`, `odds.ts`, `team-stats.ts`, `signals.ts`, `users.ts`
8. `src/lib/algorithm/` — all 6 files

### Step 4: API Routes
Build in this order:
1. `src/app/api/auth/[...nextauth]/route.ts`
2. `src/app/api/inngest/route.ts`
3. `src/app/api/fixtures/route.ts`
4. `src/app/api/fixtures/[id]/route.ts`
5. `src/app/api/fixtures/refresh/route.ts`
6. `src/app/api/signals/top/route.ts`
7. `src/app/api/stripe/webhook/route.ts`
8. `src/app/api/stripe/checkout/route.ts`
9. `src/app/api/stripe/portal/route.ts`

### Step 5: Inngest Functions
1. `src/inngest/client.ts`
2. `src/inngest/functions/refresh-fixtures.ts`
3. `src/inngest/functions/generate-signals.ts`
4. `src/inngest/functions/record-outcomes.ts`
5. `src/inngest/functions/daily-digest.ts`
6. `src/inngest/functions/weekly-summary.ts`

### Step 6: Middleware
Write `middleware.ts` to protect `/account/*`, `/history`, `/admin/*`.

### Step 7: Layout + Providers
1. `src/components/layout/Providers.tsx`
2. `src/components/layout/Navbar.tsx`
3. `src/components/layout/Footer.tsx`
4. `src/app/layout.tsx`

### Step 8: Pages (bottom-up, shared components first)
Build shared components before the pages that use them:
1. `src/components/signals/ConfidenceBar.tsx`
2. `src/components/signals/SignalCard.tsx`
3. `src/components/signals/SignalList.tsx`
4. `src/components/fixtures/FixtureCard.tsx`
5. `src/components/fixtures/LeagueFilter.tsx`
6. `src/components/fixtures/DateFilter.tsx`
7. `src/components/fixtures/FixtureList.tsx`
8. `src/components/dashboard/ProTeaser.tsx`
9. `src/components/dashboard/DashboardFilters.tsx`
10. `src/components/dashboard/TopPicksGrid.tsx`
11. `src/components/match-detail/MatchHeader.tsx`
12. `src/components/match-detail/TeamFormTable.tsx`
13. `src/components/match-detail/H2HTable.tsx`
14. `src/components/match-detail/StatsComparison.tsx`
15. `src/components/auth/LoginForm.tsx`
16. `src/components/auth/SignupForm.tsx`
17. `src/components/pricing/PricingTable.tsx`
18. `src/components/pricing/CheckoutButton.tsx`
19. `src/components/admin/SystemHealth.tsx`
20. `src/components/admin/UserStats.tsx`
21. `src/components/admin/RefreshButton.tsx`

Then pages:
22. `src/app/page.tsx`
23. `src/app/matches/page.tsx`
24. `src/app/matches/[id]/page.tsx`
25. `src/app/login/page.tsx`
26. `src/app/signup/page.tsx`
27. `src/app/pricing/page.tsx`
28. `src/app/account/page.tsx`
29. `src/app/account/billing/page.tsx`
30. `src/app/history/page.tsx`
31. `src/app/admin/page.tsx`
32. `src/app/admin/refresh/page.tsx`

### Step 9: Email Templates
1. `src/lib/email/resend.ts`
2. `src/lib/email/templates/welcome.tsx`
3. `src/lib/email/templates/daily-digest.tsx`
4. `src/lib/email/templates/weekly-summary.tsx`
5. `src/lib/email/send.ts`

---

## 5. File-by-File Instructions

### `prisma/schema.prisma`
- Define datasource with `provider = "postgresql"`, use `env("DATABASE_URL")` and `env("DIRECT_URL")` for `directUrl`.
- Define generator with `provider = "prisma-client-js"`.
- All enums must be defined before the models that reference them.
- Enum names: `UserRole`, `UserTier`, `SubscriptionStatus`, `FixtureStatus`, `MatchResult`, `OddsMarket`, `SignalOutcome`.
- Use `@default(now())` for `created_at`, `@updatedAt` for `updated_at`.
- Use `@map("snake_case")` and `@@map("snake_case")` to map Prisma PascalCase to snake_case DB columns and table names.
- Foreign key fields: use `Int` for integer FKs, `String @db.Uuid` for UUID FKs.

### `src/lib/prisma.ts`
```ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```
This prevents creating multiple Prisma connections during Next.js hot reload.

### `src/lib/auth.ts`
- Export `authOptions: NextAuthOptions`.
- Use `CredentialsProvider` with `authorize()` that queries `prisma.user.findUnique` and compares bcrypt hash.
- Use `callbacks.session` to attach `user.id`, `user.role`, `user.tier` to the session object.
- Use `callbacks.jwt` to persist `role` and `tier` in the JWT token.
- Set `session.strategy = 'jwt'`.
- Import bcrypt from `bcryptjs` (not `bcrypt` — native module issues on Vercel).

### `src/lib/stripe.ts`
```ts
import Stripe from 'stripe'
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
})
```

### `src/lib/api-football/client.ts`
```ts
const BASE_URL = 'https://api-football-v1.p.rapidapi.com/v3'
const API_KEY = process.env.API_FOOTBALL_KEY!

export async function apiFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  const res = await fetch(url.toString(), {
    headers: {
      'X-RapidAPI-Key': API_KEY,
      'X-RapidAPI-Host': 'api-football-v1.p.rapidapi.com',
    },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`API-Football error: ${res.status}`)
  const data = await res.json()
  return data.response as T
}
```

### `src/lib/api-football/fixtures.ts`
- Export `fetchUpcomingFixtures(leagueId: number, season: number): Promise<ApiFixture[]>`
- Call `/fixtures` with params `league`, `season`, `from` (today), `to` (today + 7 days in YYYY-MM-DD format).
- Return raw API response array (typed with `ApiFixture` from `src/types/api-football.ts`).

### `src/lib/api-football/odds.ts`
- Export `fetchOdds(fixtureId: number): Promise<ApiOdds[]>`
- Call `/odds` with param `fixture`.
- Filter bookmakers to include only "Bet365" or the first available bookmaker.
- Extract markets: 1X2, BTTS, Over/Under 2.5.

### `src/lib/api-football/team-stats.ts`
- Export `fetchTeamStats(teamId: number, leagueId: number, season: number): Promise<ApiTeamStats>`
- Call `/teams/statistics` with params `team`, `league`, `season`.

### `src/lib/api-football/h2h.ts`
- Export `fetchH2H(team1Id: number, team2Id: number): Promise<ApiFixture[]>`
- Call `/fixtures/headtohead` with params `h2h` = `"${team1Id}-${team2Id}"`, `last` = `"5"`.

### `src/lib/db/fixtures.ts`
```ts
// Key functions:
export async function upsertFixture(data: UpsertFixtureInput): Promise<Fixture>
export async function getUpcomingFixtures(leagueId?: number): Promise<FixtureWithTeams[]>
export async function getFixtureById(id: number): Promise<FixtureDetail | null>
export async function getFinishedFixturesWithOpenSignals(): Promise<Fixture[]>
```
- `getUpcomingFixtures`: query where `kickoff_at >= now()` AND `kickoff_at <= now() + 7 days` AND `status = 'scheduled'`. Include `homeTeam`, `awayTeam`, `league` relations.
- `getFixtureById`: include all relations — `homeTeam`, `awayTeam`, `league`, `signals`, `odds`, `teamStats`.

### `src/lib/db/signals.ts`
```ts
export async function upsertSignal(data: UpsertSignalInput): Promise<Signal>
export async function getTopSignals(limit: number, minConfidence: number): Promise<SignalWithFixture[]>
export async function getSignalsForFixture(fixtureId: number): Promise<Signal[]>
export async function updateSignalOutcome(signalId: string, outcome: SignalOutcome): Promise<void>
```
- `getTopSignals`: order by `confidence_score DESC`. Join with `fixture` (include `homeTeam`, `awayTeam`). Filter `fixture.kickoff_at >= now()`.

### `src/lib/algorithm/index.ts`
```ts
export async function generateSignalsForFixture(fixtureId: number): Promise<void>
```
Steps:
1. Load fixture from DB including `homeTeam`, `awayTeam`, `odds`, `teamStats` (last 10 for each team).
2. Load H2H from DB (last 5 fixtures where both teams appeared).
3. For each market (`1X2_home`, `1X2_away`, `1X2_draw`, `BTTS_yes`, `over_2_5`, `under_2_5`):
   a. `computeFormScore(homeResults)`, `computeFormScore(awayResults)`
   b. `computeH2HBias(h2hResults, market)`
   c. `computeStatAlignment(teamStats, market)`
   d. `computeModelProbability(form, h2h, stats)` → weighted 40/30/30
   e. Find matching decimal odds from `odds` table
   f. `computeEV(modelProbability, decimalOdds)`
   g. Only `upsertSignal` if `modelProbability >= 0.55` AND `EV > 0`
4. Store `input_snapshot` as JSON: all raw inputs used, for auditability.

### `src/lib/algorithm/form-score.ts`
```ts
// Input: array of last N match results for a team
// Each result: { result: 'W' | 'D' | 'L' }
// Output: 0–1 normalised score
export function computeFormScore(results: Array<{ result: 'W' | 'D' | 'L' }>): number {
  const points = results.reduce((sum, r) => {
    if (r.result === 'W') return sum + 3
    if (r.result === 'D') return sum + 1
    return sum
  }, 0)
  const maxPoints = results.length * 3
  return maxPoints === 0 ? 0 : points / maxPoints
}
```

### `src/lib/algorithm/h2h-bias.ts`
```ts
// Input: last 5 H2H fixtures, the team IDs, and the market/selection being assessed
// Output: 0–1 proportion of H2H meetings where this outcome occurred
export function computeH2HBias(
  h2hFixtures: H2HFixture[],
  homeTeamId: number,
  market: OddsMarket,
  selection: string
): number
```
- For `1X2`: check which team won each H2H game.
- For `BTTS`: check if both teams scored in each H2H game.
- For `over_2_5`: check if total goals > 2.5 in each H2H game.
- Return proportion (count / total).

### `src/lib/algorithm/statistical-alignment.ts`
```ts
// Input: aggregated team stats for home + away team, market
// Output: 0–1 score indicating how much raw stats support this outcome
export function computeStatAlignment(
  homeStats: TeamStatSummary,
  awayStats: TeamStatSummary,
  market: OddsMarket,
  selection: string
): number
```
- `TeamStatSummary`: `{ avgGoalsScored, avgGoalsConceded, bttsRate, avgXgFor, avgXgAgainst }`
- For `over_2_5`: check if `homeStats.avgGoalsScored + awayStats.avgGoalsScored > 2.5`.
- For `BTTS_yes`: use `(homeStats.bttsRate + awayStats.bttsRate) / 2`.
- For `1X2_home`: use `(homeStats.avgGoalsScored - awayStats.avgGoalsScored)` normalised to 0–1.
- Handle null xG gracefully — fall back to goals if xG unavailable.

### `src/lib/algorithm/model-probability.ts`
```ts
export function computeModelProbability(
  formScore: number,    // 0–1
  h2hBias: number,      // 0–1
  statAlignment: number // 0–1
): number {
  return (formScore * 0.4) + (h2hBias * 0.3) + (statAlignment * 0.3)
}
```

### `src/lib/algorithm/expected-value.ts`
```ts
export function computeEV(modelProbability: number, decimalOdds: number): number {
  return (modelProbability * decimalOdds) - 1
}
```

### `src/app/api/stripe/webhook/route.ts`
- **Critical**: raw body must be used for Stripe signature verification. Set `export const config = { api: { bodyParser: false } }` — but in App Router use `req.text()` for the raw body.
- Verify with `stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!)`.
- Handle events:
  - `customer.subscription.created` / `customer.subscription.updated`: if `status === 'active'`, set `tier = 'pro'`, `subscription_status = 'active'`.
  - `customer.subscription.deleted`: set `tier = 'free'`, `subscription_status = 'canceled'`.
  - `invoice.payment_failed`: set `subscription_status = 'past_due'`, send email via Resend.
- Always return `{ received: true }` with status 200, even on errors — otherwise Stripe retries.

```ts
export async function POST(req: Request) {
  const rawBody = await req.text()
  const signature = req.headers.get('stripe-signature')!
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }
  // handle event.type switch
  return NextResponse.json({ received: true })
}
```

### `middleware.ts`
```ts
import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl
    const token = req.nextauth.token

    if (pathname.startsWith('/admin') && token?.role !== 'admin') {
      return NextResponse.redirect(new URL('/', req.url))
    }
    if (pathname.startsWith('/history') && token?.tier !== 'pro') {
      return NextResponse.redirect(new URL('/pricing', req.url))
    }
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: ['/account/:path*', '/history', '/admin/:path*'],
}
```

### `src/types/next-auth.d.ts`
```ts
import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: 'user' | 'admin'
      tier: 'free' | 'pro'
    } & DefaultSession['user']
  }
  interface JWT {
    id: string
    role: 'user' | 'admin'
    tier: 'free' | 'pro'
  }
}
```

### `src/app/api/fixtures/route.ts`
- `GET`: return `getUpcomingFixtures()` with signals attached. Accept optional query param `leagueId`.
- Free users: strip signal data from response (only return count of signals, not details).
- Pro users: return full signal data.
- Check session tier: `const session = await getServerSession(authOptions)`.

### `src/app/api/signals/top/route.ts`
- `GET`: accept query params `limit` (default 10), `minConfidence` (default 55).
- Call `getTopSignals(limit, minConfidence)`.
- If user is on free tier: cap result at 3 and add `{ truncated: true }` to response.

### `src/components/signals/SignalCard.tsx`
Props:
```ts
interface SignalCardProps {
  market: string
  selection: string
  confidenceScore: number  // 0–100
  expectedValue: number
  decimalOdds: number
  homeTeam: string
  awayTeam: string
  kickoffAt: Date
  isLocked?: boolean       // free tier blurs this card
}
```
- Render: match name, market label, selection, confidence bar, EV badge.
- EV badge: green background if `expectedValue > 0`, grey if `<= 0`.
- If `isLocked`: render blurred overlay with "Pro" lock icon and upgrade CTA.

### `src/components/signals/ConfidenceBar.tsx`
Props: `{ score: number }` (0–100).
- `< 60`: amber/yellow bar
- `60–74`: blue bar
- `>= 75`: green bar
- Use inline `style={{ width: `${score}%` }}` on the inner div, not dynamic Tailwind classes (Tailwind purges dynamic class names).

### `src/components/match-detail/TeamFormTable.tsx`
Props: `{ results: TeamFormResult[], teamName: string }`
```ts
interface TeamFormResult {
  opponent: string
  isHome: boolean
  goalsScored: number
  goalsConceded: number
  result: 'W' | 'D' | 'L'
  date: Date
}
```
- Render as a `<table>` using shadcn/ui `Table` component.
- Result column: colour-coded badge (W=green, D=grey, L=red).

### `src/components/match-detail/StatsComparison.tsx`
Props: `{ home: TeamStatSummary, away: TeamStatSummary }`
- Render side-by-side comparison bars for: avg goals scored, avg goals conceded, BTTS rate, xG for, xG against.
- Each stat row: left value + left bar + label (centered) + right bar + right value.
- Use proportional bar widths based on the higher value.

### `src/app/page.tsx` (Dashboard)
- Server Component.
- Fetch top signals: `const { data } = await fetch('/api/signals/top?limit=10&minConfidence=55')` — but use the `getTopSignals` DB function directly (no internal fetch from Server Components).
- Get session: `const session = await getServerSession(authOptions)`.
- Pass `isProUser: session?.user.tier === 'pro'` to `<TopPicksGrid>`.
- `<TopPicksGrid>` marks signals beyond index 2 as `isLocked` for free users.

### `src/app/matches/[id]/page.tsx` (Match Detail)
- Server Component.
- If user is free tier: redirect to `/pricing` with message. Pro-gate this entire page.
- Load fixture via `getFixtureById(Number(params.id))`.
- Load team form via `getTeamFormHistory(homeTeamId, 10)` and `getTeamFormHistory(awayTeamId, 10)`.
- Load H2H from DB.
- Render `<MatchHeader>`, `<TeamFormTable>` (home + away), `<H2HTable>`, `<StatsComparison>`, `<SignalList>`.

### `src/inngest/functions/refresh-fixtures.ts`
```ts
export const refreshFixtures = inngest.createFunction(
  { id: 'refresh-fixtures', name: 'Refresh Fixtures & Odds' },
  { cron: '0 */6 * * *' },  // every 6 hours
  async ({ step }) => {
    const leagues = await step.run('fetch-active-leagues', () => prisma.league.findMany({ where: { is_active: true } }))

    for (const league of leagues) {
      await step.run(`fetch-fixtures-${league.id}`, async () => {
        const fixtures = await fetchUpcomingFixtures(league.api_id, league.season)
        for (const f of fixtures) {
          await upsertFixture(mapApiFixtureToDB(f, league.id))
          const odds = await fetchOdds(f.fixture.id)
          await upsertOdds(mapApiOddsToDB(odds, f.fixture.id))
        }
      })
    }

    await step.sendEvent('trigger-signal-generation', {
      name: 'fixtures/refreshed',
      data: {},
    })
  }
)
```
- Use `step.run()` for each league to enable Inngest's step retry logic.
- Emit `fixtures/refreshed` event to trigger signal generation.

### `src/inngest/functions/generate-signals.ts`
```ts
export const generateSignals = inngest.createFunction(
  { id: 'generate-signals' },
  { event: 'fixtures/refreshed' },
  async ({ step }) => {
    const fixtures = await step.run('load-upcoming', () => getUpcomingFixtures())
    for (const fixture of fixtures) {
      await step.run(`signals-${fixture.id}`, () => generateSignalsForFixture(fixture.id))
    }
  }
)
```

### `src/inngest/functions/record-outcomes.ts`
```ts
export const recordOutcomes = inngest.createFunction(
  { id: 'record-outcomes' },
  { cron: '0 * * * *' }, // every hour
  async ({ step }) => {
    const fixtures = await step.run('load-finished', () => getFinishedFixturesWithOpenSignals())
    for (const fixture of fixtures) {
      await step.run(`outcome-${fixture.id}`, () => resolveSignalOutcomes(fixture))
    }
  }
)
```
- `resolveSignalOutcomes`: for each signal on a finished fixture, determine win/loss/void based on actual `home_goals`/`away_goals`.
- BTTS win condition: `home_goals > 0 && away_goals > 0`.
- Over 2.5 win condition: `home_goals + away_goals > 2.5`.
- Asian Handicap -1 home win condition: `home_goals - away_goals > 1`.

---

## 6. Prisma Schema Details

```prisma
// All enums first
enum UserRole { user admin }
enum UserTier { free pro }
enum SubscriptionStatus { active canceled past_due none }
enum FixtureStatus { scheduled live finished cancelled }
enum MatchResult { W D L }
enum OddsMarket { m1X2 BTTS over_2_5 under_2_5 asian_handicap_home asian_handicap_away }
enum SignalOutcome { win loss void }

model User {
  id                    String             @id @default(uuid()) @db.Uuid
  email                 String             @unique @db.VarChar(255)
  password_hash         String?            @db.VarChar(255)
  name                  String?            @db.VarChar(100)
  role                  UserRole           @default(user)
  tier                  UserTier           @default(free)
  stripe_customer_id    String?            @db.VarChar(100)
  stripe_subscription_id String?           @db.VarChar(100)
  subscription_status   SubscriptionStatus @default(none)
  email_digest_enabled  Boolean            @default(true)
  created_at            DateTime           @default(now())
  updated_at            DateTime           @updatedAt
  @@map("users")
}
```
Follow same pattern for all other models. Use `@map("column_name")` for any field that differs between Prisma convention and DB convention.

---

## 7. Common Mistakes to Avoid

### Next.js App Router
- **Do NOT** use `getServerSideProps` or `getStaticProps` — these are Pages Router patterns. Use async Server Components instead.
- **Do NOT** call `fetch('/api/...')` from Server Components — call the DB/service functions directly.
- **Do NOT** use `useRouter` for programmatic navigation in Server Components — it is a client hook. Use `redirect()` from `next/navigation` in Server Components.
- **Do NOT** put `'use client'` on layout files unless absolutely necessary — it turns the entire subtree into client components.
- When you need client-side interactivity in a mostly-server page, extract only the interactive part into a small client component.

### Prisma
- **Do NOT** call `prisma.$disconnect()` in serverless functions — the singleton handles connection lifecycle.
- **Do NOT** use `prisma.model.findMany()` in API routes directly — use the `src/lib/db/*.ts` functions.
- **Do NOT** forget to include relations — unloaded relations return `undefined`, not `null`.

### Stripe Webhooks
- **Do NOT** parse the webhook body as JSON — Stripe needs the raw string for signature verification.
- **Do NOT** return a non-200 status on business logic errors — Stripe will retry. Only return 400 for bad signatures.

### Auth
- **Do NOT** trust `session.user.tier` for server-side paywall logic — query the DB to verify tier. The JWT can be stale.
- Session token refresh: add the tier refresh in `callbacks.jwt` by querying the DB on each session extension.

### Tailwind
- **Do NOT** construct Tailwind class names dynamically with string interpolation (e.g. `text-${color}-500`) — these get purged. Use complete class names or a `cn()` map.
- Use `cn()` (from `clsx` + `tailwind-merge`) for all conditional class logic.

### TypeScript
- **Do NOT** use `as any` to silence errors — fix the type properly.
- **Do NOT** use non-null assertions (`!`) unless you are certain the value cannot be null/undefined. Add a runtime check first.

### Algorithm
- Protect against division by zero in `computeFormScore` when `results.length === 0`.
- Handle fixtures with fewer than 5 H2H meetings — normalise bias based on available data.
- Handle null `xg_for`/`xg_against` — fall back to goals-based calculation silently.

### Inngest
- Do NOT perform long loops outside of `step.run()` — work must be inside steps for retry logic.
- Inngest steps are idempotent — design DB upserts accordingly.

---

## 8. UI Design Conventions

- Primary colour: `slate-900` background (dark theme).
- Accent colour: `emerald-500` for positive EV, confidence ≥ 75%.
- Warning colour: `amber-500` for confidence 60–74%.
- Muted colour: `slate-400` for locked/disabled states.
- Cards: `bg-slate-800 rounded-xl border border-slate-700` with `p-4` padding.
- Buttons: use shadcn `Button` with variant `default` (primary), `outline`, or `ghost`.
- All monetary values: display in GBP (£), 2 decimal places.
- All odds: display to 2 decimal places (e.g. 2.10).
- Confidence scores: display as integer percentage (e.g. 73%).
- EV: display as percentage (e.g. +12.3% or -4.5%), positive in emerald, negative in red.
- Dates: display in UK format — "Sat 15 Mar, 15:00" using `Intl.DateTimeFormat`.
- League badges: use `<Image>` from `next/image` with `src="/league-logos/premier-league.svg"`.

---

## 9. API Response Shapes

### `GET /api/signals/top`
```json
{
  "signals": [
    {
      "id": "uuid",
      "market": "BTTS",
      "selection": "yes",
      "confidenceScore": 73.4,
      "expectedValue": 0.124,
      "decimalOdds": 1.85,
      "fixture": {
        "id": 123,
        "kickoffAt": "2024-03-15T15:00:00Z",
        "homeTeam": { "name": "Arsenal", "logoUrl": "..." },
        "awayTeam": { "name": "Chelsea", "logoUrl": "..." },
        "league": { "name": "Premier League", "country": "England" }
      }
    }
  ],
  "total": 10,
  "truncated": false
}
```

### `GET /api/fixtures/[id]`
```json
{
  "fixture": {
    "id": 123,
    "kickoffAt": "...",
    "venue": "Emirates Stadium",
    "homeTeam": { ... },
    "awayTeam": { ... },
    "league": { ... },
    "signals": [ ... ],
    "homeForm": [ { "result": "W", "goalsScored": 2, "goalsConceded": 0, "opponent": "Man City", "date": "..." } ],
    "awayForm": [ ... ],
    "h2h": [ ... ],
    "stats": {
      "home": { "avgGoalsScored": 1.8, "avgGoalsConceded": 0.9, "bttsRate": 0.6, "avgXgFor": 1.9, "avgXgAgainst": 1.1 },
      "away": { ... }
    }
  }
}
```

---

## 10. Testing Approach

Write integration tests for the algorithm only (no UI tests in MVP):
- `src/__tests__/algorithm/form-score.test.ts`: test with 0 results, all wins, all losses, mixed.
- `src/__tests__/algorithm/h2h-bias.test.ts`: test each market type with known H2H data.
- `src/__tests__/algorithm/expected-value.test.ts`: verify EV formula.
- `src/__tests__/algorithm/model-probability.test.ts`: verify weighted average.

Use Jest with `ts-jest`. No mocking of Prisma needed for algorithm unit tests — pass raw data arrays as inputs.

---

## 11. Deployment Checklist

Before deploying to Vercel:
1. Run `npx prisma generate` — ensures Prisma client is generated.
2. Run `npx prisma db push` — applies schema to production DB.
3. Set all environment variables in Vercel dashboard (see env list in SPEC.md).
4. Configure Stripe webhook endpoint: `https://yourdomain.com/api/stripe/webhook`, events: `customer.subscription.*`, `invoice.payment_failed`.
5. Configure Inngest production app URL: `https://yourdomain.com/api/inngest`.
6. Verify `NEXTAUTH_URL` is set to production URL — sessions break if this is wrong.
7. Add production domain to Supabase connection string allowlist.

Vercel build settings:
- Build command: `npx prisma generate && npm run build`
- Output directory: `.next`
- Install command: `npm install`
