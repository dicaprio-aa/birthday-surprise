# Birthday surprise

This project has two entry points in one Vercel deployment:

- `/wish` is the public guest form. It submits to `POST /api/wishes`.
- `/` is served by a Vercel Function only after Supabase confirms the recipient's email session.

The Vercel build publishes only `public/`. The source surprise at `private/surprise.html` and the original personal media remain outside that output. The private page requests personal media through authenticated API routes; those routes return Supabase Storage signed URLs that expire after 15 minutes. The surprise itself is never returned to a signed-out or non-recipient visitor.

## Supabase setup

1. Apply `supabase/migrations/20261129000000_create_wishes_and_private_media_bucket.sql` in the Supabase SQL Editor or with the Supabase CLI. It creates the wishes table with no anonymous/authenticated table access and a private `birthday-private-media` bucket.
2. In Authentication, enable the Email provider and email OTP. Use an email template that displays the numeric `{{ .Token }}` code. Create/invite the recipient user and use the exact email configured below. Disable public account sign-ups if they are not needed.
3. Upload the personal media to the private bucket, preserving these object paths:
   - `memory-0.jpg` through `memory-9.jpg`
   - `our/WhatsApp Image 2026-11-25 at 10.02.02 PM.jpeg`
   - `our/WhatsApp Image 2026-11-25 at 10.02.03 PM.jpeg`
   - `our/WhatsApp Image 2026-11-25 at 10.02.57 PM.jpeg`
   - `our/WhatsApp Image 2026-11-25 at 10.04.01 PM.jpeg`
   - `our/WhatsApp Video 2026-11-25 at 10.02.00 PM.mp4`
   - `our/WhatsApp Video 2026-11-25 at 10.02.01 PM.mp4`

The public thank-you sticker is copied from the original `stickers/dance.webm` during build and is not part of the private bucket.

## Environment and local run

Copy `.env.example` to `.env.local` for local Vercel development, and set:

- `SUPABASE_URL`: the Supabase project URL.
- `SUPABASE_ANON_KEY`: the project's anon/publishable key.
- `SUPABASE_SERVICE_ROLE_KEY`: the server-only service role key. Never expose it in browser code or commit it.
- `BIRTHDAY_RECIPIENT_EMAIL`: the one verified email allowed to view the surprise and wishes.

Set the same four values in Vercel Project Settings → Environment Variables for each environment you use. The site uses root-relative URLs, so it needs no hard-coded deployment hostname. Set Supabase Auth's Site URL to the actual Vercel hostname if your project email settings require it.

Run `npm install`, `npm run build`, and `npm test`. For an end-to-end local run, use `npx vercel dev` with the local environment values. Apply the migration and upload the private media before testing wish saving, OTP sign-in, recipient-only access, the private wish list, and media playback.
