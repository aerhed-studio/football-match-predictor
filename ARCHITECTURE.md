# ARCHITECTURE.md — KickOdds

## Project Structure

```
kickodds/
├── .env.local                          # All environment variables (never commit)
├── .env.example                        # Documented env var template
├── .gitignore
├── next.config.ts                      # Next.js config: image domains, env exposure
├── tailwind.config.ts                  # Tailwind config with custom colours
├── tsconfig.json
├── package.json
├── middleware.ts                       # Auth guards for /account, /history, /admin routes
│
├── prisma/
│   ├── schema.prisma                   # Full DB schema (all 7 tables)
│   └── migrations/                     # Auto-generated Prisma migrations
│       └── ...
│
├── src/
│   ├── app/                            # Next.js App Router
│   │   ├── layout.tsx                  # Root layout: fonts, Providers wrapper
│   │   ├── page.tsx                    # / — Top Picks Dashboard
│   │   ├── globals.css                 # Tailwind base imports
│   │   │
│   │   ├── matches/
│   │   │   ├── page.tsx                # /matches — Upcoming Fixtures list
│   │   │   └── [id]/
│   │   │       └── page.tsx            # /matches/[id] — Match Detail
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx                # /login — Login form
│   │   │
│   │   ├── signup/
│   │   │   └── page.tsx                # /signup — Signup form
│   │   │
│   │   ├── pricing/
│   │   │   └── page.tsx                # /pricing — Free vs Pro comparison + Stripe CTA
│   │   │
│   │   ├── account/
│   │   │   ├── page.tsx                # /account — Settings (email, password, tier)
│   │   │   └── billing/
│   │   │       └── page.tsx            # /account/billing — Stripe portal embed
│   │   │
│   │   ├── history/
│   │   │   └── page.tsx                # /history — Pro-gated signal history
│   │   │
│   │   ├── admin/
│   │   │   ├── page.tsx                # /admin — System health, user stats, MRR
│   │   │   └── refresh/
│   │   │       └── page.tsx            # /admin/refresh — Manual data refresh trigger
│   │   │
│   │   └── api/
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts        # NextAuth handler (GET + POST)
│   │       │
│   │       ├── fixtures/
│   │       │   ├── route.ts            # GET /api/fixtures — upcoming fixtures + signals
│   │       │   ├── [id]/
│   │       │   │   └── route.ts        # GET /api/fixtures/[id] — full match detail
│   │       │   └── refresh/
│   │       │       └── route.ts        # POST /api/fixtures/refresh — admin trigger
│   │       │
│   │       ├── signals/
│   │       │   └── top/
│   │       │       └── route.ts        # GET /api/signals/top — top N signals
│   │       │
│   │       ├── stripe/
│   │       │   ├── webhook/
│   │       │   │   └── route.ts        # POST /api/stripe/webhook — subscription events
│   │       │   ├── checkout/
│   │       │   │   └── route.ts        # POST /api/stripe/checkout — create session
│   │       │   └── portal/
│   │       │       └── route.ts        # POST /api/stripe/portal — billing portal session
│   │       │
│   │       └── inngest/
│   │           └── route.ts            # POST /api/inngest — Inngest event handler
│   │
│   ├── components/
│   │   ├── ui/                         # shadcn/ui primitives (auto-generated, do not edit)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── select.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   └── tooltip.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Navbar.tsx              # Top nav: logo, links, auth state, Pro badge
│   │   │   ├── Footer.tsx              # Minimal footer with legal links
│   │   │   └── Providers.tsx           # SessionProvider + any global context wrappers
│   │   │
│   │   ├── signals/
│   │   │   ├── SignalCard.tsx          # Single bet signal card (market, confidence bar, EV)
│   │   │   ├── SignalList.tsx          # Ordered list of SignalCards with sorting
│   │   │   └── ConfidenceBar.tsx       # Visual confidence % progress bar (colour-coded)
│   │   │
│   │   ├── fixtures/
│   │   │   ├── FixtureCard.tsx         # Match row/card: teams, kickoff, league badge
│   │   │   ├── FixtureList.tsx         # Filterable list of FixtureCards
│   │   │   ├── LeagueFilter.tsx        # League selector dropdown/toggle buttons
│   │   │   └── DateFilter.tsx          # Date range picker for fixture filtering
│   │   │
│   │   ├── match-detail/
│   │   │   ├── TeamFormTable.tsx       # Last 10 results table (W/D/L, goals)
│   │   │   ├── H2HTable.tsx            # Last 5 H2H meetings table
│   │   │   ├── StatsComparison.tsx     # Side-by-side stat bars (xG, avg goals, BTTS%)
│   │   │   └── MatchHeader.tsx         # Teams, kickoff, venue, odds overview
│   │   │
│   │   ├── dashboard/
│   │   │   ├── TopPicksGrid.tsx        # Grid of top 10 signal cards
│   │   │   ├── DashboardFilters.tsx    # Confidence threshold, league, bet type filters
│   │   │   └── ProTeaser.tsx           # CTA shown to free users after 3 picks
│   │   │
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx           # Email + password form with NextAuth signIn
│   │   │   └── SignupForm.tsx          # Registration form with validation
│   │   │
│   │   ├── pricing/
│   │   │   ├── PricingTable.tsx        # Free vs Pro feature comparison table
│   │   │   └── CheckoutButton.tsx      # Stripe Checkout redirect button
│   │   │
│   │   └── admin/
│   │       ├── SystemHealth.tsx        # Last fetch time, error log display
│   │       ├── UserStats.tsx           # User count, Pro count, MRR display
│   │       └── RefreshButton.tsx       # Button that POSTs to /api/fixtures/refresh
│   │
│   ├── lib/
│   │   ├── prisma.ts                   # Prisma client singleton (prevents hot-reload issues)
│   │   ├── auth.ts                     # NextAuth config: providers, callbacks, session shape
│   │   ├── stripe.ts                   # Stripe client singleton
│   │   │
│   │   ├── api-football/
│   │   │   ├── client.ts               # Axios/fetch wrapper with RapidAPI headers
│   │   │   ├── fixtures.ts             # fetchUpcomingFixtures(leagueId, season)
│   │   │   ├── odds.ts                 # fetchOdds(fixtureId)
│   │   │   ├── team-stats.ts           # fetchTeamStats(teamId, leagueId, season)
│   │   │   └── h2h.ts                  # fetchH2H(team1Id, team2Id)
│   │   │
│   │   ├── db/
│   │   │   ├── fixtures.ts             # upsertFixture(), getUpcomingFixtures(), getFixtureById()
│   │   │   ├── teams.ts                # upsertTeam(), getTeamById()
│   │   │   ├── odds.ts                 # upsertOdds(), getOddsForFixture()
│   │   │   ├── team-stats.ts           # upsertTeamStats(), getTeamFormHistory()
│   │   │   ├── signals.ts              # upsertSignal(), getTopSignals(), getSignalsForFixture()
│   │   │   └── users.ts                # getUserById(), updateUserTier(), getUserByStripeId()
│   │   │
│   │   ├── algorithm/
│   │   │   ├── index.ts                # generateSignalsForFixture(fixtureId): entry point
│   │   │   ├── form-score.ts           # computeFormScore(results[]): 0–1 normalised
│   │   │   ├── h2h-bias.ts             # computeH2HBias(h2hResults[], market): 0–1
│   │   │   ├── statistical-alignment.ts # computeStatAlignment(teamStats[], market): 0–1
│   │   │   ├── model-probability.ts    # computeModelProbability(form, h2h, stats): weighted avg
│   │   │   ├── expected-value.ts       # computeEV(probability, decimalOdds): number
│   │   │   └── batch-runner.ts         # generateSignalsForAllUpcoming(): iterates all fixtures
│   │   │
│   │   ├── email/
│   │   │   ├── resend.ts               # Resend client singleton
│   │   │   ├── templates/
│   │   │   │   ├── welcome.tsx         # React Email welcome template
│   │   │   │   ├── daily-digest.tsx    # React Email daily picks template
│   │   │   │   └── weekly-summary.tsx  # React Email weekly accuracy template
│   │   │   └── send.ts                 # sendWelcome(), sendDailyDigest(), sendWeeklySummary()
│   │   │
│   │   └── utils.ts                    # cn() classname helper, formatOdds(), formatConfidence()
│   │
│   ├── inngest/
│   │   ├── client.ts                   # Inngest client with event key
│   │   └── functions/
│   │       ├── refresh-fixtures.ts     # Cron: every 6h — fetch + upsert fixtures/odds/stats
│   │       ├── generate-signals.ts     # Triggered after refresh — run batch signal generation
│   │       ├── record-outcomes.ts      # Cron: every 1h — check finished matches, record outcomes
│   │       ├── daily-digest.ts         # Cron: 9am daily — send digest emails to Pro users
│   │       └── weekly-summary.ts       # Cron: Monday 9am — send weekly accuracy emails
│   │
│   └── types/
│       ├── next-auth.d.ts              # Augment Session type with user.tier, user.role
│       ├── fixtures.ts                 # FixtureWithSignals, MatchDetail types
│       ├── signals.ts                  # Signal, SignalCard, TopPick types
│       └── api-football.ts             # Raw API-Football response types
│
└── public/
    ├── logo.svg
    └── league-logos/                   # Static league badge images
        ├── premier-league.svg
        ├── la-liga.svg
        ├── bundesliga.svg
        ├── serie-a.svg
        ├── ligue-1.svg
        └── champions-league.svg
```

---

## Data Flow Diagram

```
API-Football (RapidAPI)
        │
        ▼
lib/api-football/*.ts         ← fetch raw data
        │
        ▼
lib/db/*.ts (Prisma)          ← upsert into PostgreSQL (Supabase)
        │
        ▼
lib/algorithm/index.ts        ← read from DB, compute signals, write signals
        │
        ▼
PostgreSQL: signals table
        │
        ├─► GET /api/signals/top     → / (Dashboard)
        ├─► GET /api/fixtures        → /matches
        └─► GET /api/fixtures/[id]   → /matches/[id]
```

## Background Job Flow (Inngest)

```
Every 6 hours:
  refresh-fixtures.ts
    → fetchUpcomingFixtures() for each active league
    → fetchOdds() for each fixture
    → fetchTeamStats() for each team
    → upsert all into DB
    → emit event: "fixtures/refreshed"

On "fixtures/refreshed":
  generate-signals.ts
    → generateSignalsForAllUpcoming()
    → writes signals to DB

Every 1 hour:
  record-outcomes.ts
    → query finished fixtures with unresolved signals
    → mark signals outcome: win/loss/void

9am daily:
  daily-digest.ts
    → fetch top 5 signals for today
    → send email to all Pro users with email_digest_enabled = true

Monday 9am:
  weekly-summary.ts
    → compute last 7d accuracy per bet type
    → send summary email to Pro users
```

## Auth & Access Control

```
middleware.ts intercepts:
  /account/*    → redirect to /login if no session
  /history      → redirect to /login if no session; 403 if tier !== 'pro'
  /admin/*      → redirect to /login if no session; 403 if role !== 'admin'

API routes:
  /api/signals/top       → free: max 3 results; pro: unlimited
  /api/fixtures/[id]     → free: 401 for full detail; pro: full response
  /api/fixtures/refresh  → admin only (check session.user.role)
  /api/stripe/*          → authenticated (except webhook — verify Stripe signature)
```

## Key Dependency Graph

```
app/page.tsx
  └─ components/dashboard/TopPicksGrid.tsx
       └─ components/signals/SignalCard.tsx
            └─ components/signals/ConfidenceBar.tsx

app/matches/[id]/page.tsx
  ├─ components/match-detail/MatchHeader.tsx
  ├─ components/match-detail/TeamFormTable.tsx
  ├─ components/match-detail/H2HTable.tsx
  ├─ components/match-detail/StatsComparison.tsx
  └─ components/signals/SignalList.tsx
       └─ components/signals/SignalCard.tsx

lib/algorithm/index.ts
  ├─ lib/algorithm/form-score.ts
  ├─ lib/algorithm/h2h-bias.ts
  ├─ lib/algorithm/statistical-alignment.ts
  ├─ lib/algorithm/model-probability.ts
  └─ lib/algorithm/expected-value.ts

inngest/functions/refresh-fixtures.ts
  ├─ lib/api-football/fixtures.ts
  ├─ lib/api-football/odds.ts
  ├─ lib/api-football/team-stats.ts
  └─ lib/db/*.ts
```
