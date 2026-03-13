# KickOdds - AI-Powered Football Betting Signals

KickOdds is a data-driven web app that analyzes historical football statistics, form, and odds data to rank the most likely bets to win in upcoming fixtures.

## Features

- **Upcoming Fixtures Feed**: Display all matches in the next 7 days across supported leagues
- **Bet Signal Engine**: Compute ranked list of bet types with confidence scores and expected values
- **Match Detail Page**: Full breakdown of algorithm inputs for specific matches
- **Top Picks Dashboard**: Homepage showing top 10 highest-confidence signals
- **User Accounts & Free/Pro Tiers**: Email + password signup/login with tier-based access
- **Historical Accuracy Tracker**: Record and display signal outcomes
- **Email Digest (Pro)**: Daily and weekly email summaries

## Tech Stack

- **Frontend**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend/API**: Next.js API Routes
- **Database**: PostgreSQL (via Supabase)
- **ORM**: Prisma
- **Auth**: NextAuth.js
- **Payments**: Stripe
- **Email**: Resend
- **Odds/Fixtures API**: API-Football (RapidAPI)
- **Background Jobs**: Inngest

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables in `.env.local` using `.env.example` as reference
4. Run the development server: `npm run dev`

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
├── components/             # Reusable UI components
├── lib/                    # Core logic and utilities
├── inngest/                # Background job functions
└── public/                 # Static assets
```

## Database Schema

The application uses a PostgreSQL database with the following tables:
- `users`: User accounts and subscription status
- `leagues`: Supported football leagues
- `teams`: Team information
- `fixtures`: Upcoming matches
- `team_stats`: Historical team statistics
- `odds`: Market odds from bookmakers
- `signals`: Generated betting signals with confidence scores

## API Routes

- `/api/fixtures` - Get upcoming fixtures
- `/api/signals/top` - Get top betting signals
- `/api/auth/[...nextauth]` - Authentication handlers
- `/api/stripe/webhook` - Stripe subscription lifecycle events

## Deployment

The application is designed to be deployed on Vercel with Supabase for database hosting.

## License

MIT