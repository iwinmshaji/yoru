# YORU 夜

Mobile-first manga reading platform. Next.js 15 (App Router, JavaScript), Tailwind CSS, MongoDB Atlas, Cloudinary image storage.

## How it fits together

- Readers need no account. Favorites, reading history, last-read page and reader preferences live in the browser's localStorage.
- The admin signs in at `/admin/login`. The link is not shown on the public site. Credentials are checked on the server against a bcrypt hash in MongoDB, the session is a signed httpOnly cookie, and `/admin/*` plus `/api/admin/*` are guarded by middleware and again inside every route.
- Chapter images go from the admin's browser straight to Cloudinary using short-lived signed uploads. The server only stores the resulting URLs and metadata in MongoDB. This keeps uploads working on Netlify, whose functions reject large request bodies.
- ZIP files are extracted in the browser, sorted naturally by filename (1, 2, 10 not 1, 10, 2), then uploaded page by page.

## Folder structure

```
src/
  app/
    (site)/        public pages: home, library, manga/[slug], favorites, history
    (reader)/      full-screen reader, no site navigation
    admin/         login + (panel) dashboard pages
    api/           public and admin API routes
    random/        redirects to a random manga
  components/
    ui/ site/ manga/ reader/ admin/
  lib/
    models/        Mongoose schemas and indexes
    queries/       read-only data access
    services/      create/update/delete logic with asset cleanup
    auth/          JWT session helpers
    storage/       Cloudinary signing, deletion, listing
    client/        browser-only helpers (localStorage hooks, uploader)
    api.js         route wrapper: DB connect, auth, rate limit, errors
    validators.js  zod schemas
scripts/           setup.mjs (indexes + admin account), backup.mjs
tests/             unit tests for text helpers
```

## Local setup

1. Install Node 20 or newer, then `npm install`.
2. Create a free MongoDB Atlas cluster. Add a database user, allow your IP under Network Access (use `0.0.0.0/0` for Netlify), and copy the connection string.
3. Create a free Cloudinary account and copy the cloud name, API key and API secret from the dashboard.
4. Copy `.env.example` to `.env.local` and fill it in. `SESSION_SECRET` must be 32+ random characters, for example `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
5. Run `npm run setup`. It creates the indexes and the admin account from `ADMIN_USERNAME` / `ADMIN_PASSWORD` (12+ characters). Running it again resets that account's password.
6. `npm run dev`, open http://localhost:3000. Admin is at http://localhost:3000/admin/login.

You can remove `ADMIN_PASSWORD` from `.env.local` after setup. Change it later under Website Settings.

## Adding content

1. Add Manga: cover (required), banner (optional), title, author, genres, status.
2. Manage Manga, pick the series, Add chapter (or use Upload Chapters).
3. Enter the chapter number and title, drop the images or a ZIP. Reorder with drag-and-drop or the arrow buttons, replace or remove single pages, check the Preview tab.
4. Save draft or Publish. Drafts are invisible to readers. As admin you can open a draft in the reader from the chapter list.

A manga appears on the public site once it has at least one published chapter. Limits: JPG, PNG, WebP, 10 MB per image (Cloudinary's free plan limit), 500 pages per chapter, 400 MB per ZIP.

## Deploy to Netlify

1. Push the project to GitHub (`.env.local` is git-ignored).
2. Netlify: Add new site, Import from Git, pick the repo. `netlify.toml` already sets the build command and the Next.js plugin.
3. Site configuration, Environment variables: add every variable from `.env.example` except `ADMIN_PASSWORD`.
4. Deploy. Run `npm run setup` once from your own machine against the same Atlas database to create the admin account.

Render also works: a Web Service with build command `npm install && npm run build`, start command `npm start`, and the same environment variables.

## Security notes

- Admin login is rate limited (8 attempts per 15 minutes per IP), response is identical for unknown user and wrong password, and bcrypt runs either way.
- State-changing admin requests from another origin are rejected.
- Saved image URLs must point at your Cloudinary account under the `yoru/` folder.
- Secrets are only read on the server. The browser receives the Cloudinary cloud name, API key and a one-use signature.
- Rate limiting is stored in MongoDB, so it works across serverless instances.
- Sessions last 12 hours. Changing the password does not end an already issued session; rotate `SESSION_SECRET` to sign everyone out.

## Backups and maintenance

- `npm run backup` writes `mangas`, `chapters` and `settings` to `backups/<timestamp>/*.json` in MongoDB Extended JSON. Restore with `mongoimport --jsonArray`. Run it weekly, or before bulk deletes.
- Atlas Cloud Backup is available on paid tiers. The free tier relies on the script above.
- Images live in Cloudinary. Back them up from its dashboard or Admin API if you need an off-site copy.
- Media Library lists every upload and flags images no manga or chapter uses. Failed or abandoned uploads end up there; delete them to free space.
- Logs are one JSON line per event on stdout (Netlify function logs).
- `npm test` runs the unit tests.

Only upload and publish manga you have permission to distribute.
