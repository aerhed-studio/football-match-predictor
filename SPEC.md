# SPEC.md — Football Match Predictor

## Product Name
**KickOdds** — AI-powered football betting signal platform that surfaces the highest-probability bets across upcoming matches.

---

## One-Line Description
A data-driven web app that analyses historical football statistics, form, and odds data to rank the most likely bets to win in upcoming fixtures.

---

## Target User & Core Problem

**Target User**: Recreational football bettors aged 21–45 who place bets on major European leagues (Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Champions League).

**Core Problem**: Bettors lack the time and statistical expertise to compare form tables, head-to-head records, expected goals (xG), and market odds efficiently. They make gut-feel bets and lose consistently. KickOdds removes the guesswork by presenting algorithmically ranked bet signals with transparent confidence scores.

---

## MVP Feature List

### 1. Upcoming Fixtures Feed
- Display all matches in the next 7 days across supported leagues
- Show kickoff time, venue, home/away teams, current odds from API
- Filterable by league and date

### 2. Bet Signal Engine
- For each match, compute a ranked list of bet types:
  - Match result (1X2)
  - Both Teams To Score (BTTS)
  - Over/Under 2.5 goals
  - Asian Handicap (home/away -1, +1)
- Each signal has: predicted outcome, confidence score (0–100%), expected value (EV) vs bookmaker odds
- Algorithm inputs: last 10 match form, head-to-head (last 5), home/away record, goals scored/conceded average, xG if available, current odds implied probability

### 3. Match Detail Page
- Full breakdown of algorithm inputs for a specific match
- Team form table (last 10 games: result, goals scored, goals conceded)
- Head-to-head history (last 5 meetings)
- Statistical comparison table (avg goals, xG, clean sheets, BTTS rate)
- All bet signals ranked by confidence score
- EV indicator (positive EV highlighted in green)

### 4. Top Picks Dashboard
- Homepage: top 10 highest-confidence signals across all upcoming matches
- Filter: minimum confidence threshold (e.g. 70%+), league, bet type
- Sortable by: confidence, EV, kickoff time

### 5. User Accounts & Free/Pro Tiers
- Email + password signup/login (JWT auth)
- **Free tier**: top 3 picks per day, match detail locked behind paywall
- **Pro tier**: unlimited picks, match detail, historical accuracy stats, email digest

### 6. Historical Accuracy Tracker
- After each match completes, record whether each signal was correct
- Display per-bet-type accuracy percentages (e.g. BTTS correct 68% of time)
- Display per-league accuracy
- Pro users can see full signal history with outcomes

### 7. Email Digest (Pro)
- Daily email at 9am with that day's top 5 picks
- Weekly summary email with last week's accuracy

### 8. Admin Panel
- Manually trigger odds/fixture refresh
- View system health: last API fetch timestamp, error log
- View user counts, subscription counts, MRR

---

## Recommended Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend | Next.js 15 (App Router) | SSR for SEO, fast page loads, API routes built-in |
| Styling | Tailwind CSS + shadcn/ui | Rapid UI development, accessible components |
| Backend/API | Next.js API Routes | Co-located with frontend, reduces infra complexity |
| Database | PostgreSQL (via Supabase) | Relational data (matches, predictions, users), managed hosting |
| ORM | Prisma | Type-safe DB access, easy migrations |
| Auth | NextAuth.js (credentials + email magic link) | Simple session management, extensible |
| Payments | Stripe | Industry standard, webhooks for subscription lifecycle |
| Email | Resend | Developer-friendly, reliable deliverability |
| Odds/Fixtures API | API-Football (RapidAPI) | Covers all major leagues, xG data, H2H, live odds |
| Background Jobs | Inngest | Scheduled cron jobs for odds refresh and email digest |
| Hosting | Vercel | Zero-config Next.js deployment, edge functions |
| DB Hosting | Supabase | Managed Postgres, free tier for dev |

---

## Pages & Routes

### Public Routes
| Route | Page | Description |
|---|---|---|
| `/` | Top Picks Dashboard | Top 10 picks today, filter controls, teaser CTA for Pro |
| `/matches` | Upcoming Fixtures | All fixtures next 7 days, filterable by league/date |
| `/matches/[id]` | Match Detail | Full stat breakdown + all signals for one match |
| `/login` | Login | Email + password login form |
| `/signup` | Signup | Email + password registration form |
| `/pricing` | Pricing | Free vs Pro comparison, Stripe checkout CTA |

### Authenticated Routes
| Route | Page | Description |
|---|---|---|
| `/account` | Account Settings | Email, password change, subscription status |
| `/account/billing` | Billing | Stripe customer portal embed |
| `/history` | Signal History | All past signals with outcomes (Pro only) |

### Admin Routes (role-gated)
| Route | Page | Description |
|---|---|---|
| `/admin` | Admin Dashboard | System health, user stats, MRR |
| `/admin/refresh` | Manual Refresh | Trigger fixture/odds fetch |

### API Routes
| Route | Method | Description |
|---|---|---|
| `/api/fixtures` | GET | Return upcoming fixtures with signals |
| `/api/fixtures/[id]` | GET | Return single match full detail |
| `/api/fixtures/refresh` | POST | Admin: trigger data refresh |
| `/api/signals/top` | GET | Top N signals across all upcoming matches |
| `/api/auth/[...nextauth]` | GET/POST | NextAuth handler |
| `/api/stripe/webhook` | POST | Stripe subscription lifecycle events |
| `/api/stripe/checkout` | POST | Create Stripe checkout session |
| `/api/stripe/portal` | POST | Create Stripe billing portal session |

---

## Database Schema

### `users`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| email | varchar(255) UNIQUE | |
| password_hash | varchar(255) | nullable (magic link users) |
| name | varchar(100) | |
| role | enum('user','admin') | default 'user' |
| tier | enum('free','pro') | default 'free' |
| stripe_customer_id | varchar(100) | nullable |
| stripe_subscription_id | varchar(100) | nullable |
| subscription_status | enum('active','canceled','past_due','none') | default 'none' |
| email_digest_enabled | boolean | default true |
| created_at | timestamptz | |
| updated_at | timestamptz | |

### `leagues`
| Column | Type | Notes |
|---|---|---|
| id | integer PK | |
| name | varchar(100) | e.g. "Premier League" |
| country | varchar(100) | |
| api_id | integer | API-Football league ID |
| season | integer | e.g. 2024 |
| is_active | boolean | default true |

### `teams`
| Column | Type | Notes |
|---|---|---|
| id | integer PK | |
| name | varchar(100) | |
| short_name | varchar(10) | |
| logo_url | text | |
| api_id | integer | API-Football team ID |

### `fixtures`
| Column | Type | Notes |
|---|---|---|
| id | integer PK | |
| api_id | integer UNIQUE | API-Football fixture ID |
| league_id | integer FK leagues | |
| home_team_id | integer FK teams | |
| away_team_id | integer FK teams | |
| kickoff_at | timestamptz | |
| venue | varchar(200) | |
| status | enum('scheduled','live','finished','cancelled') | |
| home_goals | integer | nullable, set after match |
| away_goals | integer | nullable, set after match |
| fetched_at | timestamptz | last data refresh |

### `team_stats`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| team_id | integer FK teams | |
| fixture_id | integer FK fixtures | the match this stat snapshot belongs to |
| is_home | boolean | |
| goals_scored | integer | |
| goals_conceded | integer | |
| xg_for | decimal(4,2) | nullable |
| xg_against | decimal(4,2) | nullable |
| shots_on_target | integer | |
| possession_pct | decimal(5,2) | |
| result | enum('W','D','L') | nullable, set after match |

### `odds`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| fixture_id | integer FK fixtures | |
| bookmaker | varchar(50) | e.g. "Bet365" |
| market | enum('1X2','BTTS','over_2_5','under_2_5','asian_handicap_home','asian_handicap_away') | |
| selection | varchar(50) | e.g. "home", "yes", "over", "-1" |
| decimal_odds | decimal(8,3) | |
| implied_probability | decimal(5,4) | 1/decimal_odds |
| fetched_at | timestamptz | |

### `signals`
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| fixture_id | integer FK fixtures | |
| market | enum (same as odds.market) | |
| selection | varchar(50) | |
| confidence_score | decimal(5,2) | 0.00–100.00 |
| expected_value | decimal(6,4) | (confidence * decimal_odds) - 1 |
| algorithm_version | varchar(20) | e.g. "v1.0" |
| input_snapshot | jsonb | algorithm inputs at time of generation |
| outcome | enum('win','loss','void') | nullable, set after match |
| generated_at | timestamptz | |

### `signal_history_views`
(read-only view, not a table — joins signals + fixtures + outcomes for Pro history page)

---

## Algorithm Design (v1.0)

### Inputs per team
- Last 10 match results + goals (home or away split)
- Home/away specific form (last 5 home games for home team, last 5 away for away)
- Head-to-head last 5 meetings: results, goals scored
- Average goals scored/conceded over last 10
- BTTS rate over last 10
- xG for/against over last 10 (if available)
- Current market implied probability from odds

### Scoring method
1. Compute **form score** per team (points from last 10: W=3, D=1, L=0), normalise to 0–1
2. Compute **H2H bias**: % of last 5 H2H where predicted outcome occurred
3. Compute **statistical alignment**: does avg goals suggest over/under? does BTTS rate support BTTS?
4. Compute **model probability** = weighted average of form score, H2H bias, statistical alignment
   - Weights: form 40%, H2H 30%, stats 30%
5. Compute **EV** = (model_probability × decimal_odds) - 1
6. Confidence score = model_probability × 100
7. Only surface signals where confidence ≥ 55% AND EV > 0

---

## Monetisation

### Free Tier (no payment)
- Top 3 signals per day (homepage only)
- No match detail page access
- No signal history

### Pro Tier — £9.99/month or £79.99/year
- Unlimited signals
- Full match detail page
- Signal history with outcomes
- Daily email digest
- Weekly accuracy report

### Stripe Integration
- Subscription via Stripe Checkout
- Webhook handles: `customer.subscription.created`, `customer.subscription.deleted`, `invoice.payment_failed`
- On `subscription.created` → set user.tier = 'pro', user.subscription_status = 'active'
- On `subscription.deleted` → set user.tier = 'free', user.subscription_status = 'canceled'
- On `payment_failed` → set user.subscription_status = 'past_due', send email

---

## Third-Party Services

| Service | Purpose | Free Tier? |
|---|---|---|
| API-Football (RapidAPI) | Fixtures, results, odds, xG, H2H data | 100 req/day free |
| Stripe | Subscription payments, billing portal | No monthly fee |
| Resend | Transactional + digest emails | 3,000 emails/month free |
| Supabase | Managed PostgreSQL | 500MB free |
| Vercel | Hosting + deployments | Generous free tier |
| Inngest | Background jobs (cron for data refresh, email) | Free tier available |

---

## Build Order

### Phase 1 — Foundation
1. Initialise Next.js 15 project with TypeScript, Tailwind, shadcn/ui
2. Set up Supabase project + Prisma schema + run migrations
3. Implement NextAuth with credentials provider + email magic link
4. Build signup/login/account pages
5. Set up environment variables and Vercel project

### Phase 2 — Data Layer
6. Register API-Football account, confirm endpoints for fixtures, odds, H2H, team stats
7. Write data fetch service: `fetchUpcomingFixtures()`, `fetchOdds()`, `fetchTeamStats()`, `fetchH2H()`
8. Write DB seed functions to populate `leagues`, `teams`, `fixtures`, `odds`, `team_stats`
9. Set up Inngest cron job: refresh fixtures + odds every 6 hours

### Phase 3 — Algorithm
10. Implement signal generation function (v1.0 algorithm as specified above)
11. Write `generateSignalsForFixture(fixtureId)` — reads from DB, writes signals to `signals` table
12. Write batch runner: generate signals for all upcoming fixtures after each data refresh
13. Write outcome recorder: after match finishes, update `signals.outcome` based on actual result

### Phase 4 — Frontend
14. Build Top Picks Dashboard (`/`) — fetch top signals, render signal cards with confidence bar
15. Build Upcoming Fixtures page (`/matches`) — fixture list with filter controls
16. Build Match Detail page (`/matches/[id]`) — stats comparison, form tables, all signals
17. Build Pricing page (`/pricing`) — feature table, Stripe checkout CTA
18. Build Signal History page (`/history`) — Pro-gated, paginated signal history with outcomes
19. Build Admin panel (`/admin`) — system stats, manual refresh button

### Phase 5 — Payments
20. Integrate Stripe Checkout: create session, redirect, return page
21. Implement Stripe webhook handler: update user tier on subscription events
22. Integrate Stripe billing portal for self-serve subscription management
23. Add Pro paywall guards to gated pages/components

### Phase 6 — Email
24. Set up Resend with verified domain
25. Build welcome email template
26. Build daily digest email template (top 5 picks)
27. Build weekly accuracy summary email template
28. Wire Inngest scheduled jobs to send emails (9am daily, Monday weekly)

### Phase 7 — QA & Launch
29. Write integration tests for algorithm (known fixture inputs → expected signal output)
30. Manual QA: full signup → upgrade → view picks → cancel flow
31. Set up error monitoring (Sentry free tier)
32. Configure Vercel production environment variables
33. Deploy to production, monitor first 48 hours

---

## Deployment

**Deployment type**: fullstack

**Build command**: `npm run build`

**Output directory**: `.next`

**Environment variables**:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Supabase PostgreSQL connection string (pooled) |
| `DIRECT_URL` | Supabase direct connection string (for Prisma migrations) |
| `NEXTAUTH_SECRET` | Random 32-char secret for JWT signing |
| `NEXTAUTH_URL` | Full public URL of the app (e.g. https://kickodds.com) |
| `STRIPE_SECRET_KEY` | Stripe secret key (sk_live_...) |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (pk_live_...) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (whsec_...) |
| `STRIPE_PRO_MONTHLY_PRICE_ID` | Stripe Price ID for £9.99/month plan |
| `STRIPE_PRO_ANNUAL_PRICE_ID` | Stripe Price ID for £79.99/year plan |
| `RESEND_API_KEY` | Resend API key for sending emails |
| `RESEND_FROM_EMAIL` | Verified sender address (e.g. picks@kickodds.com) |
| `API_FOOTBALL_KEY` | RapidAPI key for API-Football |
| `INNGEST_EVENT_KEY` | Inngest event key for triggering background jobs |
| `INNGEST_SIGNING_KEY` | Inngest webhook signing key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Client-side Stripe key |
| `NEXT_PUBLIC_APP_URL` | Public URL (used in client-side redirects) |
