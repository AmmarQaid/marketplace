# Marketplace

A Facebook Marketplace–style web app where anyone can post items for sale, browse and search them by category, and message the seller. No login is needed.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (PostgreSQL + Storage) · Vercel

## Features

| Feature | Where |
|---|---|
| Browse all listings in a responsive grid (newest first) | `/` |
| Category filters: Electronics, Vehicles, Furniture, Clothing & Accessories, Gaming, Sporting Goods | sidebar (desktop) / chips (mobile) |
| Keyword search (title, description, category); results update as you type | header search bar |
| Create a listing: photo upload (drag & drop) with preview, title, price, category, location, email, description; live preview card | `/create` |
| Listing detail page: large photo, price, description, category, location, date, seller info | `/item/[id]` |
| Message Seller: the buyer's email and message are saved in the Supabase `messages` table | detail page |

The same rules check the form twice: in the browser for instant feedback, and on the server (Server Actions) for real protection. The database also has `CHECK` constraints.

## How it works

```
Browser ──(photo)──────────────▶ Supabase Storage  (bucket: listing-images)
Browser ──(form, Server Action)─▶ Next.js server ──▶ Supabase Postgres (listings, messages)
Pages (Server Components) ─────▶ read listings from Supabase on every request
```

- `src/app/page.tsx`: home page (grid, category filter, search via `?category=` and `?q=`)
- `src/app/item/[id]/page.tsx`: listing detail page
- `src/app/create/page.tsx` + `src/components/CreateListingForm.tsx`: create listing
- `src/app/actions.ts`: Server Actions `createListing` and `sendMessage`
- `src/lib/`: Supabase client, data queries, validation, categories, formatting
- `supabase/schema.sql`: tables, Row Level Security policies and storage bucket
- `scripts/seed.mjs`: adds 19 demo listings (photos + data) to Supabase

## Security (Row Level Security)

The schema starts from the one supplied with the assignment, with these changes:

- **Listings:** anyone can read and create. Nobody can edit or delete them through the public API (there is no login to prove ownership).
- **Messages:** anyone can send one, but **nobody can read them publicly**, so buyer emails stay private. A message's `seller_email` must match the listing's real seller (the server looks it up; it is never taken from the browser).
- **Storage:** public bucket that only accepts JPEG/PNG/WebP/GIF up to 5 MB.
- Only the public *publishable* key is used. The secret/service-role key is never in the code.

## Run it locally

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local` and fill in the values from **Project Settings → API Keys**:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
4. Install and start:
   ```bash
   npm install
   npm run dev
   ```
5. Open http://localhost:3000
6. Optional demo data: put one photo per product in `seed-images/` (names are listed in `scripts/seed.mjs`), then run `node --env-file=.env.local scripts/seed.mjs`.

## Deploy to Vercel

1. Import this GitHub repo in Vercel.
2. Add the same two environment variables (Production + Preview).
3. Deploy. Use the `*.vercel.app` production domain as the public URL.

## Photo credits

The demo listing photos come from [Unsplash](https://unsplash.com) and are used under the [Unsplash License](https://unsplash.com/license). 
