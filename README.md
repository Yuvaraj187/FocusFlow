# FocusFlow

Next.js 15 + Convex + Clerk + Gemini app for AI PDF notes, with optional Solana-wallet encryption and a teacher dashboard.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in every value.
3. In the Convex dashboard, add `GOOGLE_API_KEY` and `CLERK_JWT_ISSUER_DOMAIN` (Settings -> Environment Variables).
4. In the Clerk dashboard, create a JWT template named `convex`.
5. Run `npx convex dev` in one terminal and `npm run dev` in another.
6. Open http://localhost:3000

## Docs
- `PROJECT_OVERVIEW.md`, `architecture_guide.md`
