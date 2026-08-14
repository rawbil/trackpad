# Trackpad

Trackpad is a full-stack menstrual health tracking system with a Next.js frontend and an Express + MongoDB backend. It helps a signed-in user record cycle starts, log daily menstrual health signals, review predictions, inspect historical trends, and generate a clinician-friendly summary.

## Stack

- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS, Clerk, React Query, Recharts
- Backend: Express 5, TypeScript, MongoDB, Mongoose, Clerk, date-fns

## Implemented Features

### Frontend

- Marketing landing page at `/`
- Public about page at `/about`
- Clerk authentication pages for sign in and sign up
- Protected dashboard at `/today`
- Protected monthly calendar at `/calendar`
- Protected insights page at `/insights`
- Protected settings page at `/period-settings`
- Protected doctor report page at `/report`
- Responsive navigation with desktop header and mobile bottom nav
- Warm, purpose-built menstrual health UI theme

### Dashboard Experience

- Onboarding/setup form for:
  - display name
  - timezone
  - average cycle length
  - average period length
  - regular vs irregular cycle pattern
  - whether to track symptoms
  - whether to track temperature
  - whether to track cervical mucus
  - latest period start date
- Current cycle summary
- Phase label for the active cycle
- Current cycle day
- Next-period countdown
- Prediction confidence display
- Predicted ovulation date
- Predicted fertile window
- Recent daily logs feed
- History highlight cards for average lengths and variance

### Daily Tracking

- Daily log form with:
  - date
  - flow level
  - multi-select symptoms
  - multi-select mood
  - notes
  - temperature when enabled
  - cervical mucus when enabled
- Existing daily log values are shown back on the dashboard
- Daily logs refresh dashboard and insights data after save

### Calendar

- Month-by-month cycle calendar
- Status highlighting for:
  - period days
  - follicular days
  - ovulation day
  - luteal days
  - predicted next-period start
- Logged day summaries inside calendar cells

### Insights

- Cycle trend chart
- Period length trend chart
- Monthly logging adherence chart
- Symptom frequency chart
- Mood frequency chart
- Summary metrics for completed cycles, average lengths, and tracked logs

### Doctor Report

- Clinician-friendly summary page
- Patient identity block
- Active cycle overview
- Recent cycle summaries
- Recent logs and metrics
- Print/export-friendly browser action

## Backend Features

### User/Profile API

- Auto-resolves the signed-in Clerk user into a Mongo user record
- Stores menstrual tracking preferences
- Stores onboarding state
- Stores cycle averages and tracking toggles

### Cycle API

- Create a new cycle from the latest period start date
- Automatically closes the previous active cycle when a new one starts
- Computes cycle stage
- Computes predicted ovulation date
- Computes fertile window
- Computes predicted next cycle start and end
- Returns dashboard payload for the frontend
- Returns cycle history
- Returns insight-ready analytics payloads
- Returns report-ready summary payloads

### Prediction Logic

- Manual prediction fallback for first-time or sparse history
- Weighted cycle-length prediction using recent completed cycles
- Confidence scoring that rises with history and stability
- Fertility-signal confidence bonus based on watery or egg-white cervical mucus logs

### Daily Log API

- Upserts one daily log per user per day
- Associates logs to the relevant cycle
- Keeps cycle stage and fertile state current after logging

### Clerk + Webhooks

- Clerk middleware for protected API routes
- Clerk webhook handling for created, updated, and deleted users

## Main API Routes

### User

- `GET /api/user/me`
- `PUT /api/user/profile`

### Cycle

- `GET /api/cycle/dashboard`
- `GET /api/cycle/history`
- `GET /api/cycle/insights`
- `GET /api/cycle/report`
- `POST /api/cycle`
- `PUT /api/cycle/logs`

### Webhook

- `POST /api/webhook/clerk`

## Local Setup

### Backend

1. Go to `backend`
2. Install dependencies with `npm install`
3. Ensure `.env` has:
   - `PORT`
   - `ORIGIN`
   - `MONGODB_URI`
   - `CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `CLERK_WEBHOOK_SECRET`
4. Start the server with `npm run dev`

### Frontend

1. Go to `frontend`
2. Install dependencies with `npm install`
3. Ensure `.env` has:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `NEXT_PUBLIC_CLERK_SIGN_IN_URL`
   - `NEXT_PUBLIC_CLERK_SIGN_UP_URL`
   - `NEXT_PUBLIC_API_URL`
4. Start the app with `npm run dev`

## Verification Completed

- Backend TypeScript check: `npx tsc --noEmit`
- Frontend lint: `npm run lint`
- Frontend TypeScript check: `npx tsc --noEmit`

## Notes

- The Next.js webpack production path compiles successfully through asset compilation in this sandbox, but the full `next build` worker path is limited by the current environment.
- This project is intended for menstrual health awareness and record keeping, not medical diagnosis.
