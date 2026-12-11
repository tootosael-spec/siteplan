# Dzrt Time — Simple Store — Sharurah

Standalone Next.js 14 app inside the shared `siteplan` repository.

## Stack
- Next.js 14 App Router
- TypeScript + React
- Tailwind CSS
- Supabase (orders and per-shop stock)

## Product
Dzrt Time - Mint 6mg. Cash: 16 SAR. Mada: 16.15 SAR.

## Shops
- Baqala Noor Al-Hizam — Sharurah
- Rukn Al-Keef — Sharurah

## Important implementation rules
- Payment is collected in-store only. Never collect card details online.
- Pickup codes must be unique and generated server-side.
- Reservations expire after 24 hours and release stock atomically.
- Mada auto-confirmation requires a verified Al Rajhi transaction feed/API; never infer payment from a customer claim.
- Never store a full national ID unless a verified legal requirement exists. Age verification must be implemented through a compliant method.
- Shop staff do not need an account or dashboard.

## Local development
Install dependencies in this directory and run the Next.js app. Configure Supabase credentials only in server-side environment variables.
