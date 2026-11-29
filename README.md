# Birthday surprise

The root route is served by `api/private-page.js`. It returns the birthday surprise only after Supabase confirms a verified session for the configured recipient. Signed-out visitors receive the email-code login page instead.

The Vercel build publishes only `public/`. Keep the surprise source in `private/surprise.html`; its personal photos and videos are served through authenticated API routes and short-lived Supabase Storage signed URLs. The final-slide dance sticker is copied to the public output during the build.

## Supabase setup

1. Enable the Email provider and email OTP. Use an email template that displays the numeric `{{ .Token }}` code, and create the recipient account. Disable public account sign-ups if they are not needed.
2. Create a private Storage bucket named `birthday-private-media` and upload the personal media using these object paths:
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
- `BIRTHDAY_RECIPIENT_EMAIL`: the verified email allowed to view the surprise.

Set the same four values in Vercel Project Settings → Environment Variables for each environment you use. The site uses root-relative URLs, so it needs no hard-coded deployment hostname. Set Supabase Auth's Site URL to the actual Vercel hostname if your project email settings require it.

Run `npm install`, `npm run build`, and `npm test`. For an end-to-end local run, use `npx vercel dev` with the local environment values. Upload the private media before testing OTP sign-in, recipient-only access, and media playback.
