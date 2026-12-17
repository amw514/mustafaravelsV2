# Mustafa Travels & Tours — website v3

Next.js 16 (App Router) · Convex (database) · next-intl (5 languages) · Tailwind 4.
The original single-page site is kept in `legacy/index.html` for reference.

## Run locally

```bash
npm install
cp .env.example .env.local        # then fill ADMIN_PASSWORD and ADMIN_SECRET
npx convex dev                    # first run: choose local or log in; keep it running
npx convex env set ADMIN_SECRET <same value as .env.local>
npm run dev                       # http://localhost:3000
```

Then open http://localhost:3000/admin, sign in, and press **Import original packages**.

## What's where

| Path | What |
| --- | --- |
| `src/app/[locale]/` | Public site: home, `/packages/[slug]` |
| `src/app/admin/` | Admin portal: inquiries (leads), packages (room prices, departures), offers, destinations, contact & settings, photo uploads |
| `src/components/trip-request-form.tsx` | Quote form: sends a formatted request to WhatsApp or email and saves it as a lead |
| `convex/` | Schema, public queries, inquiry submission, admin functions |
| `messages/*.json` | UI text in en, es, ca, ur, ar |
| Admin → Contact & settings | WhatsApp number that receives requests, email, phones, offices, hours |

## Languages

- UI text: `messages/<locale>.json` (English, Spanish, Catalan, Urdu, Arabic; Urdu and Arabic render right-to-left).
- Package text: stored per language in Convex. In the admin editor, **Translate** fills the missing languages with AI
  (Vercel AI Gateway; needs `AI_GATEWAY_API_KEY` locally). Any language left empty falls back to English.

## Admin security

`/admin` is gated by a password (`ADMIN_PASSWORD`). Admin Convex functions require `ADMIN_SECRET`, which only the
Next.js server knows, so they can't be called from the browser.
