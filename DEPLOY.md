# GiftBot Deployment Guide

## Prerequisites

- **Vercel Account** (for Frontend/Backend)
- **Stripe Account** (for Payments)
- **OpenAI Account** (for AI Gift Notes)
- **PostgreSQL Database** (Neon, Railway, or Supabase recommended)

## Environment Variables

Configure the following in your Vercel project settings:

```env
DATABASE_URL="postgresql://user:password@host:port/database?sslmode=require"
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
OPENAI_API_KEY="sk-..."
NEXT_PUBLIC_BASE_URL="https://your-project.vercel.app"
```

## Database Setup

1.  Connect to your database.
2.  Run migrations:
    ```bash
    npx prisma migrate deploy
    ```
    (Note: In Vercel, you can add this to the Build Command or run locally pointing to prod DB)

## Stripe Setup

1.  **Connect Onboarding**: Enable "Connect" in your Stripe Dashboard.
2.  **Webhooks**: Add a webhook endpoint pointing to `https://your-project.vercel.app/api/stripe/webhook` listening for `checkout.session.completed`.

## Deploying to Vercel

1.  Push code to GitHub.
2.  Import project in Vercel.
3.  Add Environment Variables.
4.  Deploy.

## Amazon Parsing Note

The current implementation uses a basic scraper. For production reliability, consider using a dedicated scraping API (like BrightData or similar) if Amazon blocks the requests.
