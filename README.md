# Bloom

A minimal, private cycle and mood tracker. Next.js 15 + Supabase.

## Features

- Email/password login (Supabase Auth), protected routes
- Onboarding: last period date, average cycle & period length
- Dashboard: circular cycle ring, current phase, days to next period, one-tap daily log
- Daily log: flow, mood (5-point), symptoms, notes
- Calendar: month view with logged/predicted period, fertile window, ovulation
- Insights: real averages from your history, cycle length list, 30-day mood trend
- Settings: edit profile/averages, log out, delete all data

## Setup

1. **Create a Supabase project** at supabase.com (or via the Supabase MCP connector).
2. Run `supabase/schema.sql` in the Supabase SQL editor. This creates `profiles`,
   `periods`, `daily_logs` tables with row-level security so each user only
   ever sees their own data, plus a trigger that creates a profile row on signup.
3. In Supabase Auth settings, you can leave "Confirm email" on or off — both
   are handled (`app/auth/callback/route.ts` handles the confirmation redirect).
4. Copy `.env.local.example` to `.env.local` and fill in your project URL and anon key
   (Supabase dashboard → Project Settings → API).
5. Install and run:

   ```bash
   npm install
   npm run dev
   ```

## Deploy

Push to GitHub, then import the repo in Vercel and add the two env vars from
`.env.local` in the Vercel project settings. No other config needed.

## Notes

- All data access is scoped by Supabase row-level security — one user can
  never read another's rows, even via a direct API call.
- The app is intentionally scoped to tracking only: no social features,
  notifications, or paywalls.
